import { ERRORS } from "@urban-fix/config";
import { mutation } from "./_generated/server";

export const generateUploadUrl = mutation({
	args: {},
	handler: async (ctx) => {
		const identity = await ctx.auth.getUserIdentity();
		if (!identity) {
			throw new Error(ERRORS.UNAUTHENTICATED);
		}
		return await ctx.storage.generateUploadUrl();
	},
});
