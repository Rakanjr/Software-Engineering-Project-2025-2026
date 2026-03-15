import { ERRORS } from "@urban-fix/config";
import { ConvexError } from "convex/values";
import { Webhook } from "svix";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

type ClerkWebhookEvent = {
	type: "user.created" | "user.updated" | "user.deleted";
	data: {
		id: string;
		image_url?: string;
		first_name: string;
		last_name?: string;
		email_addresses?: { id: string; email_address: string }[];
		primary_email_address_id?: string;
	};
};

export const clerkWebhook = httpAction(async (ctx, request) => {
	console.log("Webhook received");

	const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
	if (!webhookSecret) throw new Error("Missing CLERK_WEBHOOK_SECRET");

	const svixId = request.headers.get("svix-id");
	const svixTimestamp = request.headers.get("svix-timestamp");
	const svixSignature = request.headers.get("svix-signature");

	if (!svixId || !svixTimestamp || !svixSignature) {
		return new Response("Missing svix headers", { status: 400 });
	}

	const body = await request.text();

	const wh = new Webhook(webhookSecret);
	let event: ClerkWebhookEvent;

	try {
		event = wh.verify(body, {
			"svix-id": svixId,
			"svix-timestamp": svixTimestamp,
			"svix-signature": svixSignature,
		}) as ClerkWebhookEvent;
	} catch {
		return new Response("Invalid signature", { status: 400 });
	}

	const {
		id,
		image_url,
		first_name,
		last_name,
		email_addresses,
		primary_email_address_id,
	} = event.data;

	if (event.type === "user.deleted") {
		await ctx.runMutation(internal.users.deleteClerkUser, {
			clerkId: id,
		});
		return new Response(null, { status: 200 });
	}

	// user.updated and user.created is left

	// Extract email from email_addresses using primary_email_address_id
	const primaryEmail = email_addresses?.find(
		(e) => e.id === primary_email_address_id,
	)?.email_address;

	if (!primaryEmail) {
		throw new ConvexError({ code: ERRORS.MISSING_USER_DATA });
	}

	console.log("Processing user.created event for:", id);
	await ctx.runMutation(internal.users.upsertUser, {
		clerkId: id,
		email: primaryEmail,
		firstName: first_name,
		lastName: last_name,
		imageUrl: image_url,
	});

	return new Response(null, { status: 200 });
});
