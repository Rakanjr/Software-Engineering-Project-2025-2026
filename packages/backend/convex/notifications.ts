import { ERRORS } from "@urban-fix/config";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getMyNotifications = query({
	args: {},
	handler: async (ctx) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		const allNotifications = await ctx.db
			.query("notifications")
			.filter((q) => q.eq(q.field("user_id"), user._id))
			.collect();

		const sortedNotifications = allNotifications.sort(
			(a, b) => b._creationTime - a._creationTime,
		);

		const unreadCount = allNotifications.filter(
			(notification) => !notification.opened_at,
		).length;

		return {
			totalCount: unreadCount,
			notifications: sortedNotifications,
		};
	},
});

export const markAsRead = mutation({
	args: {
		notificationId: v.id("notifications"),
	},
	handler: async (ctx, { notificationId }) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		const notification = await ctx.db.get(notificationId);
		if (!notification) throw new Error("Notification not found");

		if (notification.user_id !== user._id) {
			throw new Error("Not allowed to update this notification");
		}

		if (!notification.opened_at) {
			await ctx.db.patch(notificationId, {
				opened_at: Date.now(),
			});
		}
	},
});

export const markAllAsRead = mutation({
	args: {},
	handler: async (ctx) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();

		if (!user) throw new Error(ERRORS.USER_NOT_FOUND);

		const notifications = await ctx.db
			.query("notifications")
			.filter((q) => q.eq(q.field("user_id"), user._id))
			.collect();

		const unreadNotifications = notifications.filter(
			(notification) => !notification.opened_at,
		);

		await Promise.all(
			unreadNotifications.map((notification) =>
				ctx.db.patch(notification._id, {
					opened_at: Date.now(),
				}),
			),
		);
	},
});
