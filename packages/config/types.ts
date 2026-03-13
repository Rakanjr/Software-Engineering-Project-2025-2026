export * from "./errors";

export const ROLE_TYPES = ["manager", "user"] as const;
export type role_type = (typeof ROLE_TYPES)[number];

export const CATEGORY_TYPES = [
	"Road/Path Hazard",
	"Infrastructure",
	"Sanitation",
	"Other",
] as const;
export type category_type = (typeof CATEGORY_TYPES)[number];

export const STATUS_TYPES = ["Reported", "In Progress", "Resolved"] as const;
export type status_type = (typeof STATUS_TYPES)[number];

export const NOTIFICATION_TYPES = [
	"STATUS_UPDATE",
	"NEW_COMMENT",
	"UPVOTE_MILESTONE",
] as const;
export type notification_type = (typeof NOTIFICATION_TYPES)[number];
