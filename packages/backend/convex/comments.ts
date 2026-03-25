// ! https://docs.convex.dev/tutorial/ - this helped me understand how to build a mutation
// ! https://docs.convex.dev/functions/query-functions - helped me with query

import { ERRORS } from "@urban-fix/config";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// * mutation changes database and allows us to insert data
export const createComments = mutation({
	args: {
		reportId: v.id("reports"),
		parentId: v.optional(v.id("comments")),
		text: v.string(),
		createdAt: v.number(),
	},
	handler: async (ctx, args) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) throw new Error(ERRORS.UNAUTHENTICATED);

		const user = await ctx.db
			.query("users")
			.withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
			.unique();
		if (!user) throw new Error("User not found");

		await ctx.db.insert("comments", {
			reportId: args.reportId,
			parentId: args.parentId,
			text: args.text,
			createdAt: args.createdAt,
			userId: user._id,
		});

		const report = await ctx.db.get(args.reportId);

		if (args.parentId) {
			const parentComment = await ctx.db.get(args.parentId);
			if (
				parentComment &&
				parentComment.userId &&
				parentComment.userId !== user._id
			) {
				await ctx.db.insert("notifications", {
					report_id: args.reportId,
					user_id: parentComment.userId,
					type: "NEW_REPLY",
					title: "New Reply to Your Comment",
					message: `${user.givenName} replied to your comment on: ${report?.title || "a report"}`,
				});
			}
		} else {
			if (report && report.user_id !== user._id) {
				await ctx.db.insert("notifications", {
					report_id: args.reportId,
					user_id: report.user_id,
					type: "NEW_COMMENT",
					title: "New Comment on Your Report",
					message: `${user.givenName} commented on your report: ${report.title}`,
				});
			}
		}
	},
});

export const getByReportId = query({
	args: { reportId: v.id("reports") },
	handler: async (ctx, args) => {
		const comments = await ctx.db
			.query("comments")
			.withIndex("by_reportId", (q) => q.eq("reportId", args.reportId))
			.order("desc")
			.collect();

		return await Promise.all(
			comments.map(async (comment) => {
				let authorName = "Unknown user";
				if (comment.userId) {
					const user = await ctx.db.get(comment.userId);
					if (user) {
						authorName =
							user.givenName + (user.lastName ? ` ${user.lastName}` : "");
					}
				}
				return {
					...comment,
					authorName,
				};
			}),
		);
	},
});

export const deleteComment = mutation({
	args: {
		commentId: v.id("comments"),
	},
	handler: async (ctx, args) => {
		const deleteRecursively = async (commentId: any) => {
			const children = await ctx.db
				.query("comments")
				.filter((q) => q.eq(q.field("parentId"), commentId))
				.collect();

			for (const child of children) {
				await deleteRecursively(child._id);
			}

			await ctx.db.delete(commentId);
		};

		await deleteRecursively(args.commentId);
	},
});
