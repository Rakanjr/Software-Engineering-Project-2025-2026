import { CATEGORY_TYPES, ERRORS } from "@urban-fix/config";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { report } from "process";

//converts an angle from degrees to radians since latitude and longitude are given in degrees
function toRadians(value: number) {
	return (value * Math.PI) / 180;
}

//Haversine formula https://stackoverflow.com/questions/27928/calculate-distance-between-two-latitude-longitude-points-haversine-formula
function haversineMeters(
	lat1: number,
	lng1: number,
	lat2: number,
	lng2: number,
) {
	const R = 6371000; //earths radius in m
	const dLat = toRadians(lat2 - lat1);
	const dLng = toRadians(lng2 - lng1);

	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(toRadians(lat1)) *
			Math.cos(toRadians(lat2)) *
			Math.sin(dLng / 2) *
			Math.sin(dLng / 2);

	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return R * c;
}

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
		userLat: v.number(), //
		userLng: v.number(), //where the user is
		radiusMeters: v.number(), // how far out to search
	},
	handler: async (ctx, args) => {
		const reports = await ctx.db.query("reports").collect(); //query convex for reports and collect them

		const reportsWithLocations = await Promise.all(
			reports.map(async (report) => {
				const location = await ctx.db.get(report.location_id);

				if (!location) return null;

				const distanceMeters = haversineMeters(
					args.userLat,
					args.userLng,
					location.latitude,
					location.longitude,
				);

				if (distanceMeters > args.radiusMeters) return null; //to be in scope of the user

				return {
					//used the object necceassary
					_id: report._id,
					title: report.title,
					description: report.description,
					category: report.category,
					status: report.status,
					upvote_count: report.upvote_count,
					updated_at: report.updated_at,
					location_id: report.location_id,
					latitude: location.latitude,
					longitude: location.longitude,
					address: location.address,
					photo_url: location.photo_url,
					distanceMeters,
				};
			}),
		);

		return reportsWithLocations
			.filter((item) => item !== null)
			.sort((a, b) => a.distanceMeters - b.distanceMeters); //sorts the closest reports first then the farther ones
	},
});
