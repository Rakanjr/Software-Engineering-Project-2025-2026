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