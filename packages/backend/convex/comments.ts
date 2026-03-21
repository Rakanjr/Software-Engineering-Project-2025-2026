// ! https://docs.convex.dev/tutorial/ - this helped me understand how to build a mutation
// ! https://docs.convex.dev/functions/query-functions - helped me with query
import { mutation,query } from "./_generated/server";
import { v } from "convex/values";

// * mutation changes database and allows us to insert data
export const createComments = mutation({
    args: {
        reportId: v.id("reports"),
        parentId: v.optional(v.id("comments")),
        text: v.string(),
        createdAt: v.number()
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("comments", {
            reportId: args.reportId,
            parentId: args.parentId,
            text: args.text,
            createdAt: args.createdAt
        });
    }
});


export const getByReportId = query({
    args: {reportId: v.id("reports")},
    handler: async (ctx, args) => {
        return await ctx.db
            .query("comments")
            .withIndex("by_reportId", (q) => q.eq("reportId", args.reportId))
            .order("desc")
            .collect();
    }
})

export const deleteComment = mutation({
    args: {
        commentId: v.id("comments")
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
    }
})