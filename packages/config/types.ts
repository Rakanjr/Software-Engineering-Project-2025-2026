import type { Doc } from "../backend/convex/_generated/dataModel";

export * from "./constants";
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

// Icon mapping for categories - to be used with lucide-react icons
export const CATEGORY_ICONS: Record<category_type, string> = {
	"Road/Path Hazard": "TriangleAlert",
	Infrastructure: "Building",
	Sanitation: "Trash2",
	Other: "HelpCircle",
};

// Colour-blind / accessible category icon shapes
export const CATEGORY_SHAPES: Record<category_type, string> = {
  "Road/Path Hazard": "rounded-lg",
  Infrastructure: "rounded-none",
  Sanitation: "rotate-45",
  Other: "rounded-full",
};

export const STATUS_TYPES = ["Reported", "In Progress", "Resolved"] as const;
export type status_type = (typeof STATUS_TYPES)[number];

export const NOTIFICATION_TYPES = [
	"STATUS_UPDATE",
	"NEW_COMMENT",
	"UPVOTE_MILESTONE",
	"NEW_UPVOTE",
	"NEW_REPLY",
] as const;
export type notification_type = (typeof NOTIFICATION_TYPES)[number];

export type ReportDetailsType = Doc<"reports"> &
	Omit<Doc<"locations">, "_id" | "_creationTime"> & {
		distanceMeters: number;
		reporterName?: string;
		hasUpvoted: boolean;
		isOwnedByCurrentUser: boolean;
	};

export type CommentDetials = Doc<"comments"> & {
	text: string;
	createdAt: number;
};
