import { ERRORS, MIN_ZOOM_LEVEL } from "@urban-fix/config";
import type { GenericMutationCtx } from "convex/server";
import { convexTest, type TestConvex } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { DataModel, Id } from "../_generated/dataModel";
import schema from "../schema";

const modules = import.meta.glob("../**/!(*.*.*)*.*s");

type TestContext = TestConvex<typeof schema>;

async function createTestUser(
	t: TestContext,
	clerkId: string,
	email: string,
	givenName: string,
	role: "manager" | "user" = "user",
): Promise<Id<"users">> {
	return await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
		return await ctx.db.insert("users", {
			clerkId,
			email,
			givenName,
			role,
		});
	});
}

async function createTestLocation(
	t: TestContext,
	latitude: number,
	longitude: number,
	address?: string,
): Promise<Id<"locations">> {
	return await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
		return await ctx.db.insert("locations", {
			latitude,
			longitude,
			address,
		});
	});
}

async function createTestReport(
	t: TestContext,
	userId: Id<"users">,
	locationId: Id<"locations">,
	title: string,
	category: "Road/Path Hazard" | "Infrastructure" | "Sanitation" | "Other",
	status: "Reported" | "In Progress" | "Resolved" = "Reported",
	description?: string,
): Promise<Id<"reports">> {
	return await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
		return await ctx.db.insert("reports", {
			user_id: userId,
			location_id: locationId,
			title,
			description,
			category,
			status,
			upvote_count: 0,
			updated_at: Date.now(),
		});
	});
}

describe("reports", () => {
	let t: TestContext;

	beforeEach(() => {
		t = convexTest({ schema, modules });
	});

	describe("createReport", () => {
		it("should create a report successfully", async () => {
			const clerkId = "test-clerk-id-1";
			const userId = await createTestUser(
				t,
				clerkId,
				"test@example.com",
				"Test User",
			);

			const reportId = await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.createReport, {
					latitude: 52.453,
					longitude: -1.928,
					address: "Test Address",
					title: "Test Report",
					description: "Test Description",
					category: "Road/Path Hazard",
				});

			expect(reportId).toBeDefined();

			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report).toBeDefined();
			expect(report?.title).toBe("Test Report");
			expect(report?.category).toBe("Road/Path Hazard");
			expect(report?.status).toBe("Reported");
			expect(report?.upvote_count).toBe(0);
			expect(report?.user_id).toBe(userId);

			// Verify location was created
			const location = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(report!.location_id);
				},
			);
			expect(location).toBeDefined();
			expect(location?.latitude).toBe(52.453);
			expect(location?.longitude).toBe(-1.928);
			expect(location?.address).toBe("Test Address");

			// Verify notification was created
			const notifications = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("notifications")
						.filter((q) => q.eq(q.field("user_id"), userId))
						.collect();
				},
			);
			expect(notifications.length).toBeGreaterThan(0);
		});

		it("should throw error when user is not authenticated", async () => {
			await expect(
				t.mutation(api.reports.createReport, {
					latitude: 52.453,
					longitude: -1.928,
					title: "Test Report",
					category: "Road/Path Hazard",
				}),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should throw error when user is not found", async () => {
			await expect(
				t
					.withIdentity({ subject: "non-existent-clerk-id" })
					.mutation(api.reports.createReport, {
						latitude: 52.453,
						longitude: -1.928,
						title: "Test Report",
						category: "Road/Path Hazard",
					}),
			).rejects.toThrow(ERRORS.USER_NOT_FOUND);
		});

		it("should create report without optional fields", async () => {
			const clerkId = "test-clerk-id-2";
			await createTestUser(t, clerkId, "test2@example.com", "Test User 2");

			const reportId = await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.createReport, {
					latitude: 52.453,
					longitude: -1.928,
					title: "Minimal Report",
					category: "Infrastructure",
				});

			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report).toBeDefined();
			expect(report?.description).toBeUndefined();
		});
	});

	describe("getNearbyReports", () => {
		it("should return nearby reports sorted by distance", async () => {
			const clerkId = "test-clerk-id-3";
			const userId = await createTestUser(
				t,
				clerkId,
				"test3@example.com",
				"Test User 3",
			);

			// Create locations at different distances from UOB (52.453, -1.928)
			const location1 = await createTestLocation(t, 52.454, -1.929); // ~140m away
			const location2 = await createTestLocation(t, 52.455, -1.93); // ~280m away
			const location3 = await createTestLocation(t, 52.5, -2.0); // ~6km away

			await createTestReport(
				t,
				userId,
				location1,
				"Close Report",
				"Road/Path Hazard",
			);
			await createTestReport(
				t,
				userId,
				location2,
				"Medium Report",
				"Infrastructure",
			);
			await createTestReport(t, userId, location3, "Far Report", "Sanitation");

			const reports = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getNearbyReports, {
					userLat: 52.453,
					userLng: -1.928,
					zoom: 15,
				});

			expect(reports.length).toBe(2); // Only 2 within reasonable radius
			expect(reports[0].title).toBe("Close Report");
			expect(reports[1].title).toBe("Medium Report");
			expect(reports[0].distanceMeters).toBeLessThan(reports[1].distanceMeters);
		});

		it("should throw error when zoom level is too low", async () => {
			const clerkId = "test-clerk-id-4";
			await createTestUser(t, clerkId, "test4@example.com", "Test User 4");

			await expect(
				t
					.withIdentity({ subject: clerkId })
					.query(api.reports.getNearbyReports, {
						userLat: 52.453,
						userLng: -1.928,
						zoom: MIN_ZOOM_LEVEL - 1,
					}),
			).rejects.toThrow();
		});

		it("should throw error when user is not authenticated", async () => {
			await expect(
				t.query(api.reports.getNearbyReports, {
					userLat: 52.453,
					userLng: -1.928,
					zoom: 15,
				}),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should indicate if report is owned by current user", async () => {
			const clerkId1 = "test-clerk-id-5";
			const clerkId2 = "test-clerk-id-6";
			const userId1 = await createTestUser(
				t,
				clerkId1,
				"test5@example.com",
				"Test User 5",
			);
			const userId2 = await createTestUser(
				t,
				clerkId2,
				"test6@example.com",
				"Test User 6",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			await createTestReport(
				t,
				userId1,
				location,
				"User 1 Report",
				"Road/Path Hazard",
			);
			await createTestReport(
				t,
				userId2,
				location,
				"User 2 Report",
				"Infrastructure",
			);

			const reports = await t
				.withIdentity({ subject: clerkId1 })
				.query(api.reports.getNearbyReports, {
					userLat: 52.453,
					userLng: -1.928,
					zoom: 15,
				});

			expect(reports.length).toBe(2);
			const user1Report = reports.find((r) => r.title === "User 1 Report");
			const user2Report = reports.find((r) => r.title === "User 2 Report");
			expect(user1Report?.isOwnedByCurrentUser).toBe(true);
			expect(user2Report?.isOwnedByCurrentUser).toBe(false);
		});
	});

	describe("getPaginatedReportsForListView", () => {
		it("should return paginated reports", async () => {
			const clerkId = "test-clerk-id-7";
			const userId = await createTestUser(
				t,
				clerkId,
				"test7@example.com",
				"Test User 7",
			);

			// Create multiple reports
			for (let i = 0; i < 25; i++) {
				const location = await createTestLocation(
					t,
					52.453 + i * 0.001,
					-1.928 + i * 0.001,
				);
				await createTestReport(
					t,
					userId,
					location,
					`Report ${i}`,
					"Road/Path Hazard",
				);
			}

			const result = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getPaginatedReportsForListView, {
					userLat: 52.453,
					userLng: -1.928,
				});

			expect(result.page.length).toBe(20); // PAGE_SIZE
			expect(result.nextCursor).toBe(20);
		});

		it("should filter by status", async () => {
			const clerkId = "test-clerk-id-8";
			const userId = await createTestUser(
				t,
				clerkId,
				"test8@example.com",
				"Test User 8",
			);

			const location1 = await createTestLocation(t, 52.454, -1.929);
			const location2 = await createTestLocation(t, 52.455, -1.93);

			await createTestReport(
				t,
				userId,
				location1,
				"Reported Report",
				"Road/Path Hazard",
				"Reported",
			);
			await createTestReport(
				t,
				userId,
				location2,
				"Resolved Report",
				"Infrastructure",
				"Resolved",
			);

			const result = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getPaginatedReportsForListView, {
					userLat: 52.453,
					userLng: -1.928,
					status: "Resolved",
				});

			expect(result.page.length).toBe(1);
			expect(result.page[0].title).toBe("Resolved Report");
		});

		it("should filter by category", async () => {
			const clerkId = "test-clerk-id-9";
			const userId = await createTestUser(
				t,
				clerkId,
				"test9@example.com",
				"Test User 9",
			);

			const location1 = await createTestLocation(t, 52.454, -1.929);
			const location2 = await createTestLocation(t, 52.455, -1.93);

			await createTestReport(
				t,
				userId,
				location1,
				"Road Report",
				"Road/Path Hazard",
			);
			await createTestReport(
				t,
				userId,
				location2,
				"Sanitation Report",
				"Sanitation",
			);

			const result = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getPaginatedReportsForListView, {
					userLat: 52.453,
					userLng: -1.928,
					category: "Sanitation",
				});

			expect(result.page.length).toBe(1);
			expect(result.page[0].title).toBe("Sanitation Report");
		});

		it("should search by query string", async () => {
			const clerkId = "test-clerk-id-10";
			const userId = await createTestUser(
				t,
				clerkId,
				"test10@example.com",
				"Test User 10",
			);

			const location1 = await createTestLocation(
				t,
				52.454,
				-1.929,
				"Main Street",
			);
			const location2 = await createTestLocation(
				t,
				52.455,
				-1.93,
				"Park Avenue",
			);

			await createTestReport(
				t,
				userId,
				location1,
				"Pothole on Main Street",
				"Road/Path Hazard",
				"Reported",
				"Big pothole here",
			);
			await createTestReport(
				t,
				userId,
				location2,
				"Clean Park Avenue",
				"Sanitation",
			);

			const result = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getPaginatedReportsForListView, {
					userLat: 52.453,
					userLng: -1.928,
					searchQuery: "pothole",
				});

			expect(result.page.length).toBe(1);
			expect(result.page[0].title).toBe("Pothole on Main Street");
		});

		it("should throw error when user is not authenticated", async () => {
			await expect(
				t.query(api.reports.getPaginatedReportsForListView, {}),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should throw error when user is not found", async () => {
			await expect(
				t
					.withIdentity({ subject: "non-existent-clerk-id" })
					.query(api.reports.getPaginatedReportsForListView, {}),
			).rejects.toThrow(ERRORS.USER_NOT_FOUND);
		});
	});

	describe("toggleUpvote", () => {
		it("should upvote a report", async () => {
			const clerkId = "test-clerk-id-11";
			const userId = await createTestUser(
				t,
				clerkId,
				"test11@example.com",
				"Test User 11",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.toggleUpvote, { reportId });

			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report?.upvote_count).toBe(1);

			const upvotes = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("user_upvotes")
						.withIndex("by_user_and_report", (q) =>
							q.eq("user_id", userId).eq("report_id", reportId),
						)
						.collect();
				},
			);
			expect(upvotes.length).toBe(1);
		});

		it("should remove upvote when toggled again", async () => {
			const clerkId = "test-clerk-id-12";
			const userId = await createTestUser(
				t,
				clerkId,
				"test12@example.com",
				"Test User 12",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			const identity = t.withIdentity({ subject: clerkId });

			// First upvote
			await identity.mutation(api.reports.toggleUpvote, { reportId });
			// Second upvote (should remove)
			await identity.mutation(api.reports.toggleUpvote, { reportId });

			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report?.upvote_count).toBe(0);

			const upvotes = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("user_upvotes")
						.withIndex("by_user_and_report", (q) =>
							q.eq("user_id", userId).eq("report_id", reportId),
						)
						.collect();
				},
			);
			expect(upvotes.length).toBe(0);
		});

		it("should create notification when upvoting another user's report", async () => {
			const clerkId1 = "test-clerk-id-13";
			const clerkId2 = "test-clerk-id-14";
			const userId1 = await createTestUser(
				t,
				clerkId1,
				"test13@example.com",
				"Test User 13",
			);
			await createTestUser(t, clerkId2, "test14@example.com", "Test User 14");

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId1,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await t
				.withIdentity({ subject: clerkId2 })
				.mutation(api.reports.toggleUpvote, { reportId });

			const notifications = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("notifications")
						.filter((q) => q.eq(q.field("user_id"), userId1))
						.collect();
				},
			);

			const upvoteNotification = notifications.find(
				(n) => n.type === "NEW_UPVOTE",
			);
			expect(upvoteNotification).toBeDefined();
			expect(upvoteNotification?.title).toBe("New Upvote on Your Report");
		});

		it("should not create notification when upvoting own report", async () => {
			const clerkId = "test-clerk-id-15";
			const userId = await createTestUser(
				t,
				clerkId,
				"test15@example.com",
				"Test User 15",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.toggleUpvote, { reportId });

			const notifications = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("notifications")
						.filter((q) => q.eq(q.field("user_id"), userId))
						.collect();
				},
			);

			const upvoteNotification = notifications.find(
				(n) => n.type === "NEW_UPVOTE",
			);
			expect(upvoteNotification).toBeUndefined();
		});

		it("should throw error when user is not authenticated", async () => {
			const clerkId = "test-clerk-id-16";
			const userId = await createTestUser(
				t,
				clerkId,
				"test16@example.com",
				"Test User 16",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await expect(
				t.mutation(api.reports.toggleUpvote, { reportId }),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should throw error when report is not found", async () => {
			const clerkId = "test-clerk-id-17";
			await createTestUser(t, clerkId, "test17@example.com", "Test User 17");

			// Create a valid report first to get a valid ID format, then delete it
			const userId = await createTestUser(
				t,
				"temp-clerk-id",
				"temp@example.com",
				"Temp User",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Temp Report",
				"Road/Path Hazard",
			);

			// Delete the report so it no longer exists
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.db.delete(reportId);
			});

			await expect(
				t
					.withIdentity({ subject: clerkId })
					.mutation(api.reports.toggleUpvote, { reportId }),
			).rejects.toThrow(ERRORS.REPORT_NOT_FOUND);
		});
	});

	describe("getManagerStats", () => {
		it("should return correct stats for all reports", async () => {
			const clerkId = "test-clerk-id-18";
			const userId = await createTestUser(
				t,
				clerkId,
				"test18@example.com",
				"Test User 18",
				"manager",
			);

			const location = await createTestLocation(t, 52.454, -1.929);

			// Create reports with different statuses
			await createTestReport(
				t,
				userId,
				location,
				"Report 1",
				"Road/Path Hazard",
				"Reported",
			);
			await createTestReport(
				t,
				userId,
				location,
				"Report 2",
				"Infrastructure",
				"In Progress",
			);
			await createTestReport(
				t,
				userId,
				location,
				"Report 3",
				"Infrastructure",
				"Resolved",
			);
			await createTestReport(
				t,
				userId,
				location,
				"Report 4",
				"Sanitation",
				"Reported",
			);

			const stats = await t.query(api.reports.getManagerStats, {});

			expect(stats.total).toBe(4);
			expect(stats.reported).toBe(2);
			expect(stats.inProgress).toBe(1);
			expect(stats.resolved).toBe(1);
			expect(stats.accessibility).toBe(2); // Infrastructure category (2 reports)
		});

		it("should return zero stats when no reports exist", async () => {
			const stats = await t.query(api.reports.getManagerStats, {});

			expect(stats.total).toBe(0);
			expect(stats.reported).toBe(0);
			expect(stats.inProgress).toBe(0);
			expect(stats.resolved).toBe(0);
			expect(stats.accessibility).toBe(0);
		});
	});

	describe("getReportById", () => {
		it("should return report by id with all details", async () => {
			const clerkId = "test-clerk-id-19";
			const userId = await createTestUser(
				t,
				clerkId,
				"test19@example.com",
				"Test User 19",
			);

			const location = await createTestLocation(
				t,
				52.454,
				-1.929,
				"Test Address",
			);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
				"Reported",
				"Test Description",
			);

			const report = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getReportById, { reportId });

			expect(report).toBeDefined();
			expect(report?.title).toBe("Test Report");
			expect(report?.description).toBe("Test Description");
			expect(report?.category).toBe("Road/Path Hazard");
			expect(report?.status).toBe("Reported");
			expect(report?.latitude).toBe(52.454);
			expect(report?.longitude).toBe(-1.929);
			expect(report?.address).toBe("Test Address");
			expect(report?.reporterName).toBe("Test User 19");
			expect(report?.isOwnedByCurrentUser).toBe(true);
			expect(report?.hasUpvoted).toBe(false);
		});

		it("should return null when report is not found", async () => {
			const clerkId = "test-clerk-id-20";
			await createTestUser(t, clerkId, "test20@example.com", "Test User 20");

			// Create a valid report first to get a valid ID format, then delete it
			const userId = await createTestUser(
				t,
				"temp-clerk-id-2",
				"temp2@example.com",
				"Temp User 2",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Temp Report",
				"Road/Path Hazard",
			);

			// Delete the report so it no longer exists
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.db.delete(reportId);
			});

			const report = await t
				.withIdentity({ subject: clerkId })
				.query(api.reports.getReportById, { reportId });

			expect(report).toBeNull();
		});

		it("should throw error when user is not authenticated", async () => {
			const clerkId = "test-clerk-id-21";
			const userId = await createTestUser(
				t,
				clerkId,
				"test21@example.com",
				"Test User 21",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await expect(
				t.query(api.reports.getReportById, { reportId }),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should throw error when user is not found", async () => {
			const clerkId = "test-clerk-id-22";
			const userId = await createTestUser(
				t,
				clerkId,
				"test22@example.com",
				"Test User 22",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await expect(
				t
					.withIdentity({ subject: "non-existent-clerk-id" })
					.query(api.reports.getReportById, { reportId }),
			).rejects.toThrow(ERRORS.USER_NOT_FOUND);
		});
	});

	describe("deleteReport", () => {
		it("should delete own report and related data", async () => {
			const clerkId = "test-clerk-id-23";
			const userId = await createTestUser(
				t,
				clerkId,
				"test23@example.com",
				"Test User 23",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			// Add upvote
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.insert("user_upvotes", {
					user_id: userId,
					report_id: reportId,
				});
			});

			// Add notification
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.insert("notifications", {
					report_id: reportId,
					user_id: userId,
					type: "STATUS_UPDATE",
					title: "Test",
					message: "Test",
				});
			});

			// Add comment
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.insert("comments", {
					reportId: reportId,
					text: "Test comment",
					createdAt: Date.now(),
				});
			});

			const result = await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.deleteReport, { reportId });

			expect(result.success).toBe(true);

			// Verify report is deleted
			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report).toBeNull();

			// Verify location is deleted (no other reports at this location)
			const locationData = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(location);
				},
			);
			expect(locationData).toBeNull();

			// Verify related data is deleted
			const upvotes = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("user_upvotes")
						.withIndex("by_user_and_report", (q) =>
							q.eq("user_id", userId).eq("report_id", reportId),
						)
						.collect();
				},
			);
			expect(upvotes.length).toBe(0);

			const notifications = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("notifications")
						.filter((q) => q.eq(q.field("report_id"), reportId))
						.collect();
				},
			);
			expect(notifications.length).toBe(0);

			const comments = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db
						.query("comments")
						.withIndex("by_reportId", (q) => q.eq("reportId", reportId))
						.collect();
				},
			);
			expect(comments.length).toBe(0);
		});

		it("should not delete location if other reports exist", async () => {
			const clerkId = "test-clerk-id-24";
			const userId = await createTestUser(
				t,
				clerkId,
				"test24@example.com",
				"Test User 24",
			);

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId1 = await createTestReport(
				t,
				userId,
				location,
				"Report 1",
				"Road/Path Hazard",
			);
			const reportId2 = await createTestReport(
				t,
				userId,
				location,
				"Report 2",
				"Infrastructure",
			);

			await t
				.withIdentity({ subject: clerkId })
				.mutation(api.reports.deleteReport, { reportId: reportId1 });

			// Verify location still exists
			const locationData = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(location);
				},
			);
			expect(locationData).toBeDefined();

			// Verify other report still exists
			const report2 = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(reportId2);
				},
			);
			expect(report2).toBeDefined();
		});

		it("should throw error when trying to delete another user's report", async () => {
			const clerkId1 = "test-clerk-id-25";
			const clerkId2 = "test-clerk-id-26";
			const userId1 = await createTestUser(
				t,
				clerkId1,
				"test25@example.com",
				"Test User 25",
			);
			await createTestUser(t, clerkId2, "test26@example.com", "Test User 26");

			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId1,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await expect(
				t
					.withIdentity({ subject: clerkId2 })
					.mutation(api.reports.deleteReport, { reportId }),
			).rejects.toThrow("You can only delete your own reports.");
		});

		it("should throw error when user is not authenticated", async () => {
			const clerkId = "test-clerk-id-27";
			const userId = await createTestUser(
				t,
				clerkId,
				"test27@example.com",
				"Test User 27",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Test Report",
				"Road/Path Hazard",
			);

			await expect(
				t.mutation(api.reports.deleteReport, { reportId }),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should throw error when report is not found", async () => {
			const clerkId = "test-clerk-id-28";
			await createTestUser(t, clerkId, "test28@example.com", "Test User 28");

			// Create a valid report first to get a valid ID format, then delete it
			const userId = await createTestUser(
				t,
				"temp-clerk-id-3",
				"temp3@example.com",
				"Temp User 3",
			);
			const location = await createTestLocation(t, 52.454, -1.929);
			const reportId = await createTestReport(
				t,
				userId,
				location,
				"Temp Report",
				"Road/Path Hazard",
			);

			// Delete the report so it no longer exists
			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.db.delete(reportId);
			});

			await expect(
				t
					.withIdentity({ subject: clerkId })
					.mutation(api.reports.deleteReport, { reportId }),
			).rejects.toThrow(ERRORS.REPORT_NOT_FOUND);
		});
	});
});
