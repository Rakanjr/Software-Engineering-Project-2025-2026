import {
	CATEGORY_TYPES,
	ERRORS,
	METERS_PER_DEGREE,
	MIN_DISTANCE_REPORT_DETECTION_METERS,
	MIN_ZOOM_LEVEL,
	type ReportWithLocationType,
} from "@urban-fix/config";
import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { haversineMeters, toRadians } from "./helpers";

export const createReport = mutation({
	args: {
		latitude: v.number(),
		longitude: v.number(),
		address: v.optional(v.string()),
		photo_url: v.optional(v.string()),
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

		const locationId = await ctx.db.insert("locations", {
			latitude: args.latitude,
			longitude: args.longitude,
			address: args.address,
			photo_url: args.photo_url,
		});

		return await ctx.db.insert("reports", {
			user_id: user._id,
			location_id: locationId,
			title: args.title,
			description: args.description,
			category: args.category,
			status: "Reported",
			upvote_count: 0,
			updated_at: Date.now(),
		});
	},
});

export const getNearbyReports = query({
	args: {
		userLat: v.number(),
		userLng: v.number(),
		zoom: v.number(),
	},
	handler: async (ctx, args) => {
		if (args.zoom < MIN_ZOOM_LEVEL)
			throw new ConvexError({ code: ERRORS.INVALID_ARGUMENT });

		let radiusMeters = 40000 / 2 ** (args.zoom - 10);

		radiusMeters = Math.max(MIN_DISTANCE_REPORT_DETECTION_METERS, radiusMeters);

		const latOffset = radiusMeters / METERS_PER_DEGREE;
		const latMin = args.userLat - latOffset;
		const latMax = args.userLat + latOffset;

		const lngOffset =
			radiusMeters / (METERS_PER_DEGREE * Math.cos(toRadians(args.userLat)));
		const lngMin = args.userLng - lngOffset;
		const lngMax = args.userLng + lngOffset;

		// query locations within the Latitude Bounding Box (to minimize the amount of reports in the memory)
		const roughLocations = await ctx.db
			.query("locations")
			.withIndex("by_latitude", (q) =>
				q.gte("latitude", latMin).lte("latitude", latMax),
			)
			.collect();

		// filter in-memory by Longitude and exact Haversine distance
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

		const reportsWithLocations: ReportWithLocationType[] = [];

		await Promise.all(
			validLocations.map(async (loc) => {
				const localReports = await ctx.db
					.query("reports")
					.withIndex("by_location_id", (q) => q.eq("location_id", loc._id))
					.collect();

				for (const report of localReports) {
					reportsWithLocations.push({
						...report,
						latitude: loc.latitude,
						longitude: loc.longitude,
						address: loc.address,
						photo_url: loc.photo_url,
						distanceMeters: loc.distanceMeters,
					});
				}
			}),
		);

		return reportsWithLocations.sort(
			(a, b) => a.distanceMeters - b.distanceMeters,
		);
	},
});
