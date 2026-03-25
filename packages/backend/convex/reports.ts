import {
	BATCH_SIZE,
	CATEGORY_TYPES,
	ERRORS,
	MAX_SEARCH_RADIUS_METERS,
	METERS_PER_DEGREE,
	MIN_DISTANCE_REPORT_DETECTION_METERS,
	MIN_ZOOM_LEVEL,
	PAGE_SIZE,
	type ReportDetailsType,
	STATUS_TYPES,
	type status_type,
} from "@urban-fix/config";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { haversineMeters, toRadians } from "./helpers";

export const createReport = mutation({
	args: {
		latitude: v.number(),
		longitude: v.number(),
		address: v.optional(v.string()),
		photo_storage_id: v.optional(v.id("_storage")),
		title: v.string(),
		description: v.optional(v.string()),
		category: v.union(...CATEGORY_TYPES.map((c) => v.literal(c))),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();
		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		let photo_url: string | undefined;
		if (args.photo_storage_id) {
			photo_url =
				(await ctx.storage.getUrl(args.photo_storage_id)) ?? undefined;
		}

		const locationId = await ctx.db.insert("locations", {
			latitude: args.latitude,
			longitude: args.longitude,
			address: args.address,
			photo_url,
		});

		const reportId = await ctx.db.insert("reports", {
			user_id: user._id,
			location_id: locationId,
			title: args.title,
			description: args.description,
			category: args.category,
			status: "Reported",
			upvote_count: 0,
			updated_at: Date.now(),
		});

		await ctx.db.insert("notifications", {
			report_id: reportId,
			user_id: user._id,
			type: "STATUS_UPDATE",
			title: "New report created",
			message: args.title,
		});

		return reportId;
	},
});

export const getNearbyReports = query({
	args: {
		userLat: v.number(),
		userLng: v.number(),
		zoom: v.number(),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const currentUser = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (args.zoom < MIN_ZOOM_LEVEL) {
			throw new ConvexError({ code: ERRORS.INVALID_ARGUMENT });
		}

		let radiusMeters = 40000 / 2 ** (args.zoom - 10);
		radiusMeters = Math.max(MIN_DISTANCE_REPORT_DETECTION_METERS, radiusMeters);

		const latOffset = radiusMeters / METERS_PER_DEGREE;
		const latMin = args.userLat - latOffset;
		const latMax = args.userLat + latOffset;

		const lngOffset =
			radiusMeters / (METERS_PER_DEGREE * Math.cos(toRadians(args.userLat)));
		const lngMin = args.userLng - lngOffset;
		const lngMax = args.userLng + lngOffset;

		const roughLocations = await ctx.db
			.query("locations")
			.withIndex("by_latitude", (q) =>
				q.gte("latitude", latMin).lte("latitude", latMax),
			)
			.collect();

		const validLocations = [];
		for (const location of roughLocations) {
			if (location.longitude < lngMin || location.longitude > lngMax) continue;

			const distanceMeters = haversineMeters(
				args.userLat,
				args.userLng,
				location.latitude,
				location.longitude,
			);

			if (distanceMeters <= radiusMeters) {
				validLocations.push({ ...location, distanceMeters });
			}
		}

		const reportsWithLocations: Omit<ReportDetailsType, "hasUpvoted">[] = [];

		await Promise.all(
			validLocations.map(async (loc) => {
				const localReports = await ctx.db
					.query("reports")
					.withIndex("by_location_id", (q) => q.eq("location_id", loc._id))
					.collect();

				for (const report of localReports) {
					const reporter = await ctx.db.get(report.user_id);
					reportsWithLocations.push({
						...report,
						latitude: loc.latitude,
						longitude: loc.longitude,
						address: loc.address,
						photo_url: loc.photo_url,
						distanceMeters: loc.distanceMeters,
						reporterName: reporter?.givenName,
						isOwnedByCurrentUser: currentUser
							? report.user_id === currentUser._id
							: false,
					});
				}
			}),
		);

		const reportsWithUpvotes: ReportDetailsType[] = await Promise.all(
			reportsWithLocations.map(async (report) => {
				let hasUpvoted = false;

				if (currentUser) {
					const existingUpvote = await ctx.db
						.query("user_upvotes")
						.withIndex("by_user_and_report", (q) =>
							q.eq("user_id", currentUser._id).eq("report_id", report._id),
						)
						.first();

					hasUpvoted = !!existingUpvote;
				}

				return {
					...report,
					hasUpvoted,
				};
			}),
		);

		return reportsWithUpvotes.sort(
			(a, b) => a.distanceMeters - b.distanceMeters,
		);
	},
});

export const getPaginatedReportsForListView = query({
	args: {
		userLat: v.optional(v.number()),
		userLng: v.optional(v.number()),
		cursor: v.optional(v.number()),
		status: v.optional(v.union(...STATUS_TYPES.map((s) => v.literal(s)))),
		category: v.optional(v.union(...CATEGORY_TYPES.map((c) => v.literal(c)))),
		searchQuery: v.optional(v.string()),
		sortOrder: v.optional(v.union(v.literal("latest"), v.literal("oldest"))),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const currentUser = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();
		if (!currentUser) throw new Error(ERRORS.USER_NOT_FOUND);

		const UOB_LAT = 52.453;
		const UOB_LNG = -1.928;

		const lat = args.userLat ?? UOB_LAT;
		const lng = args.userLng ?? UOB_LNG;

		const currentOffset = args.cursor ?? 0;
		const targetLimit = currentOffset + PAGE_SIZE;

		const latOffset = MAX_SEARCH_RADIUS_METERS / METERS_PER_DEGREE;
		const latMin = lat - latOffset;
		const latMax = lat + latOffset;

		const lngOffset =
			MAX_SEARCH_RADIUS_METERS /
			(METERS_PER_DEGREE * Math.cos(lat * (Math.PI / 180)));
		const lngMin = lng - lngOffset;
		const lngMax = lng + lngOffset;

		const roughLocations = await ctx.db
			.query("locations")
			.withIndex("by_latitude", (q) =>
				q.gte("latitude", latMin).lte("latitude", latMax),
			)
			.collect();

		const validLocations = [];
		for (const location of roughLocations) {
			if (location.longitude < lngMin || location.longitude > lngMax) continue;

			const distanceMeters = haversineMeters(
				lat,
				lng,
				location.latitude,
				location.longitude,
			);

			if (distanceMeters <= MAX_SEARCH_RADIUS_METERS) {
				validLocations.push({ ...location, distanceMeters });
			}
		}

		validLocations.sort((a, b) => a.distanceMeters - b.distanceMeters);

		const reportsWithLocations: Omit<ReportDetailsType, "hasUpvoted">[] = [];

		for (let i = 0; i < validLocations.length; i += BATCH_SIZE) {
			if (reportsWithLocations.length >= targetLimit) break;

			const batch = validLocations.slice(i, i + BATCH_SIZE);

			const batchResults = await Promise.all(
				batch.map(async (loc) => {
					const localReports = await ctx.db
						.query("reports")
						.withIndex("by_location_id", (q) => q.eq("location_id", loc._id))
						.collect();

					const filteredLocalReports = [];
					for (const report of localReports) {
						if (args.status && report.status !== args.status) continue;
						if (args.category && report.category !== args.category) continue;

						if (args.searchQuery) {
							const queryStr = args.searchQuery.toLowerCase();
							const combinedText =
								`${report.title} ${report.description || ""} ${loc.address || ""}`.toLowerCase();
							if (!combinedText.includes(queryStr)) continue;
						}

						const reporter = await ctx.db.get(report.user_id);
						filteredLocalReports.push({
							...report,
							latitude: loc.latitude,
							longitude: loc.longitude,
							address: loc.address,
							photo_url: loc.photo_url,
							distanceMeters: loc.distanceMeters,
							reporterName: reporter?.givenName,
							isOwnedByCurrentUser: report.user_id === currentUser._id,
						});
					}
					return filteredLocalReports;
				}),
			);

			for (const locationReports of batchResults) {
				reportsWithLocations.push(...locationReports);
			}
		}

		reportsWithLocations.sort((a, b) => {
			if (args.sortOrder === "oldest") {
				return a._creationTime - b._creationTime;
			}
			return b._creationTime - a._creationTime;
		});

		const page = reportsWithLocations.slice(currentOffset, targetLimit);

		const pageWithUpvotes: ReportDetailsType[] = await Promise.all(
			page.map(async (report) => {
				const existingUpvote = await ctx.db
					.query("user_upvotes")
					.withIndex("by_user_and_report", (q) =>
						q.eq("user_id", currentUser._id).eq("report_id", report._id),
					)
					.first();

				const hasUpvoted = existingUpvote !== null;

				return {
					...report,
					hasUpvoted,
				};
			}),
		);

		const hasMore = reportsWithLocations.length > targetLimit;

		return {
			page: pageWithUpvotes,
			nextCursor: hasMore ? targetLimit : null,
		};
	},
});

export const toggleUpvote = mutation({
	args: {
		reportId: v.id("reports"),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		const report = await ctx.db.get(args.reportId);
		if (!report) throw new Error(ERRORS.REPORT_NOT_FOUND);

		const existingUpvote = await ctx.db
			.query("user_upvotes")
			.withIndex("by_user_and_report", (q) =>
				q.eq("user_id", user._id).eq("report_id", args.reportId),
			)
			.first();

		if (existingUpvote) {
			await ctx.db.delete(existingUpvote._id);
			await ctx.db.patch(args.reportId, {
				upvote_count: report.upvote_count - 1,
			});
			return;
		}

		await ctx.db.insert("user_upvotes", {
			user_id: user._id,
			report_id: args.reportId,
		});
		await ctx.db.patch(args.reportId, {
			upvote_count: report.upvote_count + 1,
		});

		if (user._id !== report.user_id) {
			await ctx.db.insert("notifications", {
				report_id: args.reportId,
				user_id: report.user_id,
				type: "NEW_UPVOTE",
				title: "New Upvote on Your Report",
				message: `${user.givenName} upvoted your report: ${report.title}`,
			});
		}
	},
});

export const updateReportStatus = mutation({
	args: {
		reportId: v.id("reports"),
		status: v.string(),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		// Check if user is a manager
		if (user.role !== "manager") {
			throw new ConvexError({ code: ERRORS.UNAUTHORIZED });
		}

		const report = await ctx.db.get(args.reportId);
		if (!report) throw new Error(ERRORS.REPORT_NOT_FOUND);

		const normalizedStatus = args.status;
		if (!STATUS_TYPES.includes(normalizedStatus as status_type)) {
			throw new ConvexError({ code: ERRORS.INVALID_ARGUMENT });
		}

		await ctx.db.patch(args.reportId, {
			status: normalizedStatus as (typeof STATUS_TYPES)[number],
			updated_at: Date.now(),
		});

		// Create notification for status update
		await ctx.db.insert("notifications", {
			report_id: args.reportId,
			user_id: report.user_id,
			type: "STATUS_UPDATE",
			title: `Report status updated to ${args.status}`,
			message: `Your report "${report.title}" status has been updated to ${args.status}`,
		});

		return args.status;
	},
});

export const getManagerStats = query({
	args: {},
	handler: async (ctx) => {
		const allReports = await ctx.db.query("reports").collect();

		const total = allReports.length;

		const reported = allReports.filter(
			(r) => r.status?.toLowerCase() === "reported" || !r.status,
		).length;
		const inProgress = allReports.filter(
			(r) => r.status?.toLowerCase() === "in progress",
		).length;
		const resolved = allReports.filter(
			(r) => r.status?.toLowerCase() === "resolved",
		).length;

		//change to accessibility when it is implemented
		const accessibility = allReports.filter(
			(r) => r.category === "Infrastructure",
		).length;

		return {
			total,
			reported,
			inProgress,
			resolved,
			accessibility,
		};
	},
});

export const getReportById = query({
	args: {
		reportId: v.optional(v.id("reports")),
	},
	handler: async (ctx, { reportId }) => {
		if (reportId === undefined) {
			return null;
		}

		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const currentUser = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!currentUser) throw new Error(ERRORS.USER_NOT_FOUND);

		const report = await ctx.db.get(reportId);
		if (!report) return null;

		const location = await ctx.db.get(report.location_id);
		if (!location) return null;

		const reporter = await ctx.db.get(report.user_id);

		const existingUpvote = await ctx.db
			.query("user_upvotes")
			.withIndex("by_user_and_report", (q) =>
				q.eq("user_id", currentUser._id).eq("report_id", report._id),
			)
			.first();

		return {
			...report,
			latitude: location.latitude,
			longitude: location.longitude,
			address: location.address,
			photo_url: location.photo_url,
			distanceMeters: 0,
			reporterName: reporter?.givenName,
			hasUpvoted: !!existingUpvote,
			isOwnedByCurrentUser: report.user_id === currentUser._id,
		};
	},
});

export const deleteReport = mutation({
	args: {
		reportId: v.id("reports"),
	},
	handler: async (ctx, { reportId }) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const currentUser = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!currentUser) throw new Error(ERRORS.USER_NOT_FOUND);

		const report = await ctx.db.get(reportId);
		if (!report) throw new Error(ERRORS.REPORT_NOT_FOUND);

		if (report.user_id !== currentUser._id) {
			throw new Error("You can only delete your own reports.");
		}

		const relatedNotifications = await ctx.db.query("notifications").collect();
		for (const notification of relatedNotifications) {
			if (notification.report_id === reportId) {
				await ctx.db.delete(notification._id);
			}
		}

		const relatedUpvotes = await ctx.db.query("user_upvotes").collect();
		for (const upvote of relatedUpvotes) {
			if (upvote.report_id === reportId) {
				await ctx.db.delete(upvote._id);
			}
		}

		const relatedComments = await ctx.db
			.query("comments")
			.withIndex("by_reportId", (q) => q.eq("reportId", reportId))
			.collect();

		for (const comment of relatedComments) {
			await ctx.db.delete(comment._id);
		}

		const locationId = report.location_id;

		await ctx.db.delete(reportId);

		const remainingReportsAtLocation = await ctx.db
			.query("reports")
			.withIndex("by_location_id", (q) => q.eq("location_id", locationId))
			.collect();

		if (remainingReportsAtLocation.length === 0) {
			await ctx.db.delete(locationId);
		}

		return { success: true };
	},
});
