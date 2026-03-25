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

describe("comments", () => {
  let t: TestContext;

  beforeEach(() => {
    t = convexTest({ schema, modules });
  });

  describe("createComments", () => {
    it("should create a main comment", async () => {
      const userId = await createTestUser(
        t,
        "clerk-1",
        "test1@example.com",
        "Test User 1",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Road/Path Hazard",
      );

      const createdAt = Date.now();
      // ! test failing as it requires an authorised client

      const user = t.withIdentity({
        subject: "clerk-1",
        name: "Test User 1",
        email: "test1@example.com"
      })

      await user.mutation(api.comments.createComments, {
        reportId,
        parentId: undefined,
        text: "This is a main comment",
        createdAt,
      });

      const comments = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db
          .query("comments")
          .withIndex("by_reportId", (q) => q.eq("reportId", reportId))
          .collect();
      });

      expect(comments.length).toBe(1);
      expect(comments[0].reportId).toBe(reportId);
      expect(comments[0].parentId).toBeUndefined();
      expect(comments[0].text).toBe("This is a main comment");
      expect(comments[0].createdAt).toBe(createdAt);
    });

    it("should create a reply comment with parentId", async () => {
      const userId = await createTestUser(
        t,
        "clerk-2",
        "test2@example.com",
        "Test User 2",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Infrastructure",
      );

      const parentId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          text: "Parent comment",
          createdAt: Date.now(),
        });
      });

      // ! same issue as above
      const user = t.withIdentity({
        subject: "clerk-2",
        name: "Test User 2",
        email: "test2@exampl.com"
      });

      await user.mutation(api.comments.createComments, {
        reportId,
        parentId,
        text: "Reply comment",
        createdAt: Date.now(),
      });

      const comments = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db
          .query("comments")
          .withIndex("by_reportId", (q) => q.eq("reportId", reportId))
          .collect();
      });

      expect(comments.length).toBe(2);
      const reply = comments.find((c) => c.text === "Reply comment");
      expect(reply).toBeDefined();
      expect(reply?.parentId).toBe(parentId);
    });
  });

  describe("getByReportId", () => {
    it("should return comments for a given report only", async () => {
      const userId = await createTestUser(
        t,
        "clerk-3",
        "test3@example.com",
        "Test User 3",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);

      const reportId1 = await createTestReport(
        t,
        userId,
        locationId,
        "Report 1",
        "Road/Path Hazard",
      );
      const reportId2 = await createTestReport(
        t,
        userId,
        locationId,
        "Report 2",
        "Sanitation",
      );

      await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        await ctx.db.insert("comments", {
          reportId: reportId1,
          text: "Comment for report 1",
          createdAt: 1000,
        });
        await ctx.db.insert("comments", {
          reportId: reportId2,
          text: "Comment for report 2",
          createdAt: 2000,
        });
      });

      const comments = await t.query(api.comments.getByReportId, {
        reportId: reportId1,
      });

      expect(comments.length).toBe(1);
      expect(comments[0].text).toBe("Comment for report 1");
    });

    it("should return comments in descending order", async () => {
      const userId = await createTestUser(
        t,
        "clerk-4",
        "test4@example.com",
        "Test User 4",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Other",
      );

      await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        await ctx.db.insert("comments", {
          reportId,
          text: "Older comment",
          createdAt: 1000,
        });
        await ctx.db.insert("comments", {
          reportId,
          text: "Newer comment",
          createdAt: 2000,
        });
      });

      const comments = await t.query(api.comments.getByReportId, { reportId });

      expect(comments.length).toBe(2);
      expect(comments[0].text).toBe("Newer comment");
      expect(comments[1].text).toBe("Older comment");
    });

    it("should return empty array when report has no comments", async () => {
      const userId = await createTestUser(
        t,
        "clerk-5",
        "test5@example.com",
        "Test User 5",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Infrastructure",
      );

      const comments = await t.query(api.comments.getByReportId, { reportId });

      expect(comments).toEqual([]);
    });
  });

  describe("deleteComment", () => {
    it("should delete a single comment with no replies", async () => {
      const userId = await createTestUser(
        t,
        "clerk-6",
        "test6@example.com",
        "Test User 6",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Road/Path Hazard",
      );

      const commentId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          text: "Delete me",
          createdAt: Date.now(),
        });
      });

      await t.mutation(api.comments.deleteComment, { commentId });

      const deletedComment = await t.run(
        async (ctx: GenericMutationCtx<DataModel>) => {
          return await ctx.db.get(commentId);
        },
      );

      expect(deletedComment).toBeNull();
    });

    it("should delete a comment and all its replies recursively", async () => {
      const userId = await createTestUser(
        t,
        "clerk-7",
        "test7@example.com",
        "Test User 7",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Infrastructure",
      );

      const parentId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          text: "Parent",
          createdAt: 1000,
        });
      });

      const childId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          parentId,
          text: "Child",
          createdAt: 2000,
        });
      });

      const grandchildId = await t.run(
        async (ctx: GenericMutationCtx<DataModel>) => {
          return await ctx.db.insert("comments", {
            reportId,
            parentId: childId,
            text: "Grandchild",
            createdAt: 3000,
          });
        },
      );

      await t.mutation(api.comments.deleteComment, { commentId: parentId });

      const parent = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.get(parentId);
      });
      const child = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.get(childId);
      });
      const grandchild = await t.run(
        async (ctx: GenericMutationCtx<DataModel>) => {
          return await ctx.db.get(grandchildId);
        },
      );

      expect(parent).toBeNull();
      expect(child).toBeNull();
      expect(grandchild).toBeNull();
    });

    it("should delete only the selected reply and its children, not siblings", async () => {
      const userId = await createTestUser(
        t,
        "clerk-8",
        "test8@example.com",
        "Test User 8",
      );
      const locationId = await createTestLocation(t, 52.453, -1.928);
      const reportId = await createTestReport(
        t,
        userId,
        locationId,
        "Test Report",
        "Sanitation",
      );

      const parentId = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          text: "Parent",
          createdAt: 1000,
        });
      });

      const child1Id = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          parentId,
          text: "Child 1",
          createdAt: 2000,
        });
      });

      const child2Id = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.insert("comments", {
          reportId,
          parentId,
          text: "Child 2",
          createdAt: 3000,
        });
      });

      await t.mutation(api.comments.deleteComment, { commentId: child1Id });

      const parent = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.get(parentId);
      });
      const child1 = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.get(child1Id);
      });
      const child2 = await t.run(async (ctx: GenericMutationCtx<DataModel>) => {
        return await ctx.db.get(child2Id);
      });

      expect(parent).toBeDefined();
      expect(child1).toBeNull();
      expect(child2).toBeDefined();
    });
  });
});