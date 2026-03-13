import { httpRouter } from "convex/server";
import { clerkWebhook } from "./clerkWebhook";

const http = httpRouter();

http.route({
	path: "/clerkWebhook",
	method: "POST",
	handler: clerkWebhook,
});

export default http;
