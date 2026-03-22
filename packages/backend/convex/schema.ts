import {
	CATEGORY_TYPES,
	NOTIFICATION_TYPES,
	ROLE_TYPES,
	STATUS_TYPES,
} from "@urban-fix/config";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
	users: defineTable({
		clerkId: v.string(),
		email: v.string(),
		givenName: v.string(),
		lastName: v.optional(v.string()),
		role: v.union(...ROLE_TYPES.map((role) => v.literal(role))),
		pictureProfileUrl: v.optional(v.string()),
	}).index("by_clerkId", ["clerkId"]),

	locations: defineTable({
		latitude: v.number(),
		longitude: v.number(),
		address: v.optional(v.string()),
		photo_url: v.optional(v.string()),
	})
		.index("by_latitude", ["latitude"])
		.index("by_longitude", ["longitude"]),

	reports: defineTable({
		user_id: v.id("users"),
		location_id: v.id("locations"),
		title: v.string(),
		description: v.optional(v.string()),
		category: v.union(...CATEGORY_TYPES.map((category) => v.literal(category))),
		status: v.union(...STATUS_TYPES.map((status) => v.literal(status))),
		upvote_count: v.number(),
		updated_at: v.number(),
	})
		.index("by_location_id", ["location_id"])
		.index("by_status", ["status"])
		.index("by_updated_at", ["updated_at"]),

	comment: defineTable({
		report_id: v.id("reports"),
		user_id: v.id("users"),
		content: v.string(),
	}),

	notifications: defineTable({
		report_id: v.id("reports"),
		user_id: v.id("users"),
		type: v.union(...NOTIFICATION_TYPES.map((type) => v.literal(type))),
		title: v.string(),
		message: v.string(),
		opened_at: v.optional(v.number()),
	}),

	user_upvotes: defineTable({
		user_id: v.id("users"),
		report_id: v.id("reports"),
	}).index("by_user_and_report", ["user_id", "report_id"]),

	comments: defineTable({
		reportId: v.optional(v.id("reports")),
		parentId: v.optional(v.id("comments")),
		text: v.string(),
		createdAt: v.number(),
		userId: v.optional(v.id("users")),
	}).index("by_reportId", ["reportId"]),
});
