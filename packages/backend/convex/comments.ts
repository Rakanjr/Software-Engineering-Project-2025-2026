// ! https://docs.convex.dev/tutorial/ - this helped me understand how to build a mutation
// ! https://docs.convex.dev/functions/query-functions - helped me with query
import { mutation,query } from "./_generated/server";
import { v } from "convex/values";

// * mutation changes database and allows us to insert data
export const createComments = mutation({
    args: {
        text: v.string(),
        createdAt: v.number()
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("comments", {
            text: args.text,
            createdAt: args.createdAt
        });
    }
});

export const getComments = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db
        .query("comments")
        .order("desc")
        .collect();
    }
})