import { ERRORS } from "@urban-fix/config";
import type { GenericMutationCtx } from "convex/server";
import { convexTest, type TestConvex } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { DataModel, Id } from "../_generated/dataModel";
import schema from "../schema";

const modules = import.meta.glob("../**/!(*.*.*)*.*s");

type TestContext = TestConvex<typeof schema>;

// Helper function to create a test user directly in the database
async function createTestUser(
	t: TestContext,
	overrides: Partial<{
		clerkId: string;
		email: string;
		givenName: string;
		lastName: string;
		role: "manager" | "user";
		pictureProfileUrl: string;
	}> = {},
): Promise<{ userId: Id<"users">; userData: object }> {
	const defaultUser = {
		clerkId: "test_clerk_id_123",
		email: "test@example.com",
		givenName: "Test",
		lastName: "User",
		role: "user" as const,
		pictureProfileUrl: "https://example.com/avatar.jpg",
	};

	const userData = { ...defaultUser, ...overrides };
	const userId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
		return await ctx.db.insert("users", userData);
	});

	return { userId, userData };
}

describe("uploadFiles", () => {
	let t: TestContext;

	beforeEach(() => {
		t = convexTest({ schema, modules });
	});

	describe("generateUploadUrl (mutation)", () => {
		it("should throw an error when unauthenticated", async () => {
			await expect(
				t.mutation(api.uploadFiles.generateUploadUrl, {}),
			).rejects.toThrow(ERRORS.UNAUTHENTICATED);
		});

		it("should generate an upload URL when authenticated", async () => {
			// Create a user first
			await createTestUser(t, {
				clerkId: "authenticated_user",
			});

			const uploadUrl = await t
				.withIdentity({ subject: "authenticated_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			expect(uploadUrl).toBeDefined();
			expect(typeof uploadUrl).toBe("string");
			expect(uploadUrl.length).toBeGreaterThan(0);
		});

		it("should generate unique upload URLs for each call", async () => {
			// Create a user first
			await createTestUser(t, {
				clerkId: "authenticated_user",
			});

			const identity = t.withIdentity({ subject: "authenticated_user" });

			const uploadUrl1 = await identity.mutation(
				api.uploadFiles.generateUploadUrl,
				{},
			);
			const uploadUrl2 = await identity.mutation(
				api.uploadFiles.generateUploadUrl,
				{},
			);

			expect(uploadUrl1).toBeDefined();
			expect(uploadUrl2).toBeDefined();
			expect(uploadUrl1).not.toBe(uploadUrl2);
		});

		it("should allow multiple users to generate upload URLs", async () => {
			// Create multiple users
			await createTestUser(t, {
				clerkId: "user_1",
				email: "user1@example.com",
			});
			await createTestUser(t, {
				clerkId: "user_2",
				email: "user2@example.com",
			});

			const uploadUrl1 = await t
				.withIdentity({ subject: "user_1" })
				.mutation(api.uploadFiles.generateUploadUrl, {});
			const uploadUrl2 = await t
				.withIdentity({ subject: "user_2" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			expect(uploadUrl1).toBeDefined();
			expect(uploadUrl2).toBeDefined();
			expect(uploadUrl1).not.toBe(uploadUrl2);
		});

		it("should work for users with different roles", async () => {
			// Create users with different roles
			await createTestUser(t, {
				clerkId: "regular_user",
				role: "user",
			});
			await createTestUser(t, {
				clerkId: "manager_user",
				role: "manager",
			});

			const regularUserUrl = await t
				.withIdentity({ subject: "regular_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});
			const managerUserUrl = await t
				.withIdentity({ subject: "manager_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			expect(regularUserUrl).toBeDefined();
			expect(managerUserUrl).toBeDefined();
			expect(typeof regularUserUrl).toBe("string");
			expect(typeof managerUserUrl).toBe("string");
		});

		it("should handle rapid successive calls", async () => {
			// Create a user first
			await createTestUser(t, {
				clerkId: "rapid_user",
			});

			const identity = t.withIdentity({ subject: "rapid_user" });

			// Generate multiple URLs in quick succession
			const urls = await Promise.all([
				identity.mutation(api.uploadFiles.generateUploadUrl, {}),
				identity.mutation(api.uploadFiles.generateUploadUrl, {}),
				identity.mutation(api.uploadFiles.generateUploadUrl, {}),
			]);

			expect(urls).toHaveLength(3);
			expect(new Set(urls).size).toBe(3); // All URLs should be unique
		});
	});

	describe("upload URL format validation", () => {
		it("should return a valid URL format", async () => {
			// Create a user first
			await createTestUser(t, {
				clerkId: "url_test_user",
			});

			const uploadUrl = await t
				.withIdentity({ subject: "url_test_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			// URL should be a string and look like a valid URL
			expect(uploadUrl).toBeDefined();
			expect(typeof uploadUrl).toBe("string");
			expect(uploadUrl).toMatch(/^https?:\/\//);
		});
	});

	describe("side effects", () => {
		it("should not modify any user data when generating upload URL", async () => {
			// Create a user with specific data
			const { userId } = await createTestUser(t, {
				clerkId: "no_modify_user",
				email: "original@example.com",
				givenName: "Original",
				pictureProfileUrl: "https://example.com/original.jpg",
			});

			// Get user before generating URL
			const userBefore = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(userId);
				},
			);

			// Generate upload URL
			await t
				.withIdentity({ subject: "no_modify_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			// Get user after generating URL
			const userAfter = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(userId);
				},
			);

			// User data should remain unchanged
			expect(userAfter).toEqual(userBefore);
		});

		it("should not create any database records when generating upload URL", async () => {
			// Create a user first
			await createTestUser(t, {
				clerkId: "no_records_user",
			});

			// Count records in all tables before
			const countsBefore = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					const [users, locations, reports, comments, notifications, upvotes] =
						await Promise.all([
							ctx.db.query("users").collect(),
							ctx.db.query("locations").collect(),
							ctx.db.query("reports").collect(),
							ctx.db.query("comments").collect(),
							ctx.db.query("notifications").collect(),
							ctx.db.query("user_upvotes").collect(),
						]);
					return {
						users: users.length,
						locations: locations.length,
						reports: reports.length,
						comments: comments.length,
						notifications: notifications.length,
						upvotes: upvotes.length,
					};
				},
			);

			// Generate upload URL
			await t
				.withIdentity({ subject: "no_records_user" })
				.mutation(api.uploadFiles.generateUploadUrl, {});

			// Count records in all tables after
			const countsAfter = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					const [users, locations, reports, comments, notifications, upvotes] =
						await Promise.all([
							ctx.db.query("users").collect(),
							ctx.db.query("locations").collect(),
							ctx.db.query("reports").collect(),
							ctx.db.query("comments").collect(),
							ctx.db.query("notifications").collect(),
							ctx.db.query("user_upvotes").collect(),
						]);
					return {
						users: users.length,
						locations: locations.length,
						reports: reports.length,
						comments: comments.length,
						notifications: notifications.length,
						upvotes: upvotes.length,
					};
				},
			);

			// No new records should be created
			expect(countsAfter).toEqual(countsBefore);
		});
	});
});
