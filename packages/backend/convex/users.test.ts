import { ERRORS } from "@urban-fix/config";
import type { GenericMutationCtx } from "convex/server";
import { convexTest, type TestConvex } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import { internal } from "./_generated/api";
import type { DataModel, Id } from "./_generated/dataModel";
import schema from "./schema";

const modules = import.meta.glob("./**/!(*.*.*)*.*s");

type TestContext = TestConvex<typeof schema>;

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

describe("users", () => {
	let t: TestContext;

	beforeEach(() => {
		t = convexTest({ schema, modules });
	});

	describe("upsertUser (internalMutation)", () => {
		it("should create a new user when clerkId does not exist", async () => {
			const userId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.runMutation(internal.users.upsertUser, {
					clerkId: "new_clerk_id",
					email: "new@example.com",
					firstName: "New",
					lastName: "User",
					imageUrl: "https://example.com/new.jpg",
				});
			});

			expect(userId).toBeDefined();

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(userId);
			});

			expect(user).toMatchObject({
				clerkId: "new_clerk_id",
				email: "new@example.com",
				givenName: "New",
				lastName: "User",
				pictureProfileUrl: "https://example.com/new.jpg",
				role: "user",
			});
		});

		it("should update existing user when clerkId already exists", async () => {
			const { userId: initialId } = await createTestUser(t, {
				clerkId: "existing_clerk_id",
				email: "old@example.com",
				givenName: "Old",
				lastName: "Name",
				pictureProfileUrl: "https://example.com/old.jpg",
			});

			const updatedId = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.runMutation(internal.users.upsertUser, {
						clerkId: "existing_clerk_id",
						email: "updated@example.com",
						firstName: "Updated",
						lastName: "Name",
						imageUrl: "https://example.com/updated.jpg",
					});
				},
			);

			expect(updatedId).toBe(initialId);

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(initialId);
			});

			expect(user).toMatchObject({
				clerkId: "existing_clerk_id",
				email: "updated@example.com",
				givenName: "Updated",
				lastName: "Name",
				pictureProfileUrl: "https://example.com/updated.jpg",
				role: "user",
			});
		});

		it("should handle upsert without optional fields (lastName, imageUrl)", async () => {
			const userId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.runMutation(internal.users.upsertUser, {
					clerkId: "minimal_clerk_id",
					email: "minimal@example.com",
					firstName: "Minimal",
				});
			});

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(userId);
			});

			expect(user).toMatchObject({
				clerkId: "minimal_clerk_id",
				email: "minimal@example.com",
				givenName: "Minimal",
				role: "user",
			});
			expect(user?.lastName).toBeUndefined();
			expect(user?.pictureProfileUrl).toBeUndefined();
		});
	});

	describe("deleteClerkUser (internalMutation)", () => {
		it("should delete user when clerkId exists", async () => {
			const { userId } = await createTestUser(t, {
				clerkId: "delete_me_clerk_id",
			});

			const userBefore = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(userId);
				},
			);
			expect(userBefore).toBeDefined();

			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.runMutation(internal.users.deleteClerkUser, {
					clerkId: "delete_me_clerk_id",
				});
			});

			const userAfter = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.get(userId);
				},
			);
			expect(userAfter).toBeNull();
		});

		it("should not throw error when clerkId does not exist", async () => {
			await expect(
				t.run(async (ctx: GenericMutationCtx<DataModel>) => {
					await ctx.runMutation(internal.users.deleteClerkUser, {
						clerkId: "non_existent_clerk_id",
					});
				}),
			).resolves.not.toThrow();
		});

		it("should only delete the user with matching clerkId", async () => {
			const { userId: user1Id } = await createTestUser(t, {
				clerkId: "user_1_clerk_id",
				email: "user1@example.com",
			});
			const { userId: user2Id } = await createTestUser(t, {
				clerkId: "user_2_clerk_id",
				email: "user2@example.com",
			});

			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.runMutation(internal.users.deleteClerkUser, {
					clerkId: "user_1_clerk_id",
				});
			});

			const user1 = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(user1Id);
			});
			expect(user1).toBeNull();

			const user2 = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(user2Id);
			});
			expect(user2).toBeDefined();
			expect(user2?.email).toBe("user2@example.com");
		});
	});

	describe("createUser (mutation)", () => {
		it("should create a new user when authenticated with valid data", async () => {
			const clerkId = "test-clerk-id-create";
			const email = "create@example.com";
			const givenName = "Create";
			const familyName = "User";
			const pictureUrl = "https://example.com/create.jpg";

			const userId = await t
				.withIdentity({
					subject: clerkId,
					email,
					givenName,
					familyName,
					pictureUrl,
				})
				.mutation(api.users.createUser, {});

			expect(userId).toBeDefined();

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(userId);
			});

			expect(user).toMatchObject({
				clerkId,
				email,
				givenName,
				lastName: familyName,
				pictureProfileUrl: pictureUrl,
				role: "user",
			});
		});

		it("should update existing user instead of creating duplicate", async () => {
			await createTestUser(t, {
				clerkId: "existing_user_clerk_id",
				email: "old@example.com",
				givenName: "Old",
			});

			const userId = await t
				.withIdentity({
					subject: "existing_user_clerk_id",
					email: "updated@example.com",
					givenName: "Updated",
					familyName: "User",
				})
				.mutation(api.users.createUser, {});

			const users = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db
					.query("users")
					.withIndex("by_clerkId", (q) =>
						q.eq("clerkId", "existing_user_clerk_id"),
					)
					.collect();
			});

			expect(users).toHaveLength(1);
			expect(users[0]._id).toBe(userId);
			expect(users[0].email).toBe("updated@example.com");
			expect(users[0].givenName).toBe("Updated");
		});

		it("should throw UNAUTHENTICATED error when not authenticated", async () => {
			await expect(t.mutation(api.users.createUser, {})).rejects.toThrow(
				ERRORS.UNAUTHENTICATED,
			);
		});

		it("should throw MISSING_USER_DATA error when givenName is missing", async () => {
			await expect(
				t
					.withIdentity({
						subject: "test-clerk-id",
						email: "test@example.com",
						givenName: undefined as any,
					})
					.mutation(api.users.createUser, {}),
			).rejects.toThrow(ERRORS.MISSING_USER_DATA);
		});

		it("should throw MISSING_USER_DATA error when email is missing", async () => {
			await expect(
				t
					.withIdentity({
						subject: "test-clerk-id",
						email: undefined as any,
						givenName: "Test",
					})
					.mutation(api.users.createUser, {}),
			).rejects.toThrow(ERRORS.MISSING_USER_DATA);
		});

		it("should handle user creation without optional familyName and pictureUrl", async () => {
			const userId = await t
				.withIdentity({
					subject: "minimal-clerk-id",
					email: "minimal@example.com",
					givenName: "Minimal",
				})
				.mutation(api.users.createUser, {});

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(userId);
			});

			expect(user).toMatchObject({
				clerkId: "minimal-clerk-id",
				email: "minimal@example.com",
				givenName: "Minimal",
				role: "user",
			});
			expect(user?.lastName).toBeUndefined();
			expect(user?.pictureProfileUrl).toBeUndefined();
		});
	});

	describe("getCurrentUser (query)", () => {
		it("should return current user when authenticated", async () => {
			await createTestUser(t, {
				clerkId: "current_user_clerk_id",
				email: "current@example.com",
				givenName: "Current",
				lastName: "User",
			});

			const user = await t
				.withIdentity({ subject: "current_user_clerk_id" })
				.query(api.users.getCurrentUser, {});

			expect(user).toBeDefined();
			expect(user).toMatchObject({
				clerkId: "current_user_clerk_id",
				email: "current@example.com",
				givenName: "Current",
				lastName: "User",
			});
		});

		it("should return null when not authenticated", async () => {
			const user = await t.query(api.users.getCurrentUser, {});

			expect(user).toBeNull();
		});

		it("should return null when authenticated but user not in database", async () => {
			const user = await t
				.withIdentity({ subject: "unknown_clerk_id" })
				.query(api.users.getCurrentUser, {});

			expect(user).toBeNull();
		});

		it("should return correct user based on auth subject", async () => {
			await createTestUser(t, {
				clerkId: "user_a_clerk_id",
				email: "usera@example.com",
				givenName: "User A",
			});
			await createTestUser(t, {
				clerkId: "user_b_clerk_id",
				email: "userb@example.com",
				givenName: "User B",
			});

			const user = await t
				.withIdentity({ subject: "user_a_clerk_id" })
				.query(api.users.getCurrentUser, {});

			expect(user).toBeDefined();
			expect(user?.clerkId).toBe("user_a_clerk_id");
			expect(user?.givenName).toBe("User A");
		});
	});

	describe("side effects and cascading behavior", () => {
		it("should maintain data integrity when user is deleted", async () => {
			const { userId } = await createTestUser(t, {
				clerkId: "cascade_test_clerk_id",
			});

			const locationId = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.insert("locations", {
						latitude: 40.7128,
						longitude: -74.006,
						address: "Test Address",
					});
				},
			);

			const reportId = await t.run(
				async (ctx: GenericMutationCtx<DataModel>) => {
					return await ctx.db.insert("reports", {
						user_id: userId,
						location_id: locationId,
						title: "Test Report",
						description: "Test Description",
						category: "Road/Path Hazard",
						status: "Reported",
						upvote_count: 0,
						updated_at: Date.now(),
					});
				},
			);

			await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				await ctx.runMutation(internal.users.deleteClerkUser, {
					clerkId: "cascade_test_clerk_id",
				});
			});

			const user = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(userId);
			});
			expect(user).toBeNull();

			const report = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
				return await ctx.db.get(reportId);
			});
			expect(report).toBeDefined();
			expect(report?.user_id).toBe(userId);
		});
	});
});
