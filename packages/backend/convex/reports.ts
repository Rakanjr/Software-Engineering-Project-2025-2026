import { CATEGORY_TYPES, ERRORS } from "@urban-fix/config";
import { v } from "convex/values";
import { mutation } from "./_generated/server";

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

		throw new Error(ERRORS.UNAUTHENTICATED);

		// const user = await ctx.db
		// 	.query("users")
		// 	.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
		// 	.unique();

		// if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		// const locationId = await ctx.db.insert("locations", {
		// 	latitude: args.latitude,
		// 	longitude: args.longitude,
		// 	address: args.address,
		// 	photo_url: args.photo_url,
		// });

		// return await ctx.db.insert("reports", {
		// 	user_id: user._id,
		// 	location_id: locationId,
		// 	title: args.title,
		// 	description: args.description,
		// 	category: args.category,
		// 	status: "Reported",
		// 	upvote_count: 0,
		// 	updated_at: Date.now(),
		// });
	},
});
