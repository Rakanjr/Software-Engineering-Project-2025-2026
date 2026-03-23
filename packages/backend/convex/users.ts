import { ERRORS, ROLE_TYPES } from "@urban-fix/config";
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, mutation, query } from "./_generated/server";

export const upsertUser = internalMutation({
	args: {
		clerkId: v.string(),
		email: v.string(),
		firstName: v.string(),
		lastName: v.optional(v.string()),
		imageUrl: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
			.unique();

		if (user) {
			await ctx.db.patch(user._id, {
				email: args.email,
				pictureProfileUrl: args.imageUrl,
				givenName: args.firstName,
				lastName: args.lastName,
			});
			return user._id;
		}

		return await ctx.db.insert("users", {
			clerkId: args.clerkId,
			email: args.email,
			givenName: args.firstName,
			lastName: args.lastName,
			pictureProfileUrl: args.imageUrl,
			role: "user",
		});
	},
});

export const deleteClerkUser = internalMutation({
	args: { clerkId: v.string() },
	handler: async (ctx, { clerkId }) => {
		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", clerkId))
			.unique();

		if (user) {
			await ctx.db.delete(user._id);
		}
	},
});

export const createUser = mutation({
	args: {},
	handler: async (ctx): Promise<Id<"users">> => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new ConvexError({ code: ERRORS.UNAUTHENTICATED });

		if (!identity.givenName || !identity.email) {
			throw new ConvexError({ code: ERRORS.MISSING_USER_DATA });
		}

		return await ctx.runMutation(internal.users.upsertUser, {
			clerkId: identity.subject,
			email: identity.email,
			firstName: identity.givenName,
			lastName: identity.familyName ?? undefined,
			imageUrl: identity.pictureUrl ?? undefined,
		});
	},
});

export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) return null;

		return await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();
	},
});

export const updateRole = mutation({
	args: {
		role: v.union(...ROLE_TYPES.map((role) => v.literal(role))),
	},
	handler: async (ctx, { role }) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new ConvexError({ code: ERRORS.UNAUTHENTICATED });

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new ConvexError({ code: ERRORS.USER_NOT_FOUND });

		await ctx.db.patch(user._id, { role });

		return { success: true, role };
	},
});
