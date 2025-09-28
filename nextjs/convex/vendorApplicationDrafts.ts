import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const saveDraft = mutation({
  args: {
    userId: v.id("users"),
    showId: v.optional(v.id("shows")),
    draftData: v.any(),
  },
  handler: async (ctx, { userId, showId, draftData }) => {
    const now = Date.now();
    const existing = await ctx.db
      .query("vendorApplicationDrafts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const match = existing.find((d) => (showId ? d.showId === showId : !d.showId));

    if (match) {
      await ctx.db.patch(match._id, { draftData, updatedAt: now, showId });
      return match._id;
    }

    const id = await ctx.db.insert("vendorApplicationDrafts", {
      userId,
      showId,
      draftData,
      createdAt: now,
      updatedAt: now,
    });
    return id;
  },
});

export const getMyDraft = query({
  args: { userId: v.id("users"), showId: v.optional(v.id("shows")) },
  handler: async (ctx, { userId, showId }) => {
    const drafts = await ctx.db
      .query("vendorApplicationDrafts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    return drafts.find((d) => (showId ? d.showId === showId : !d.showId)) ?? null;
  },
});

export const listMyDrafts = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("vendorApplicationDrafts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const deleteDraft = mutation({
  args: { draftId: v.id("vendorApplicationDrafts") },
  handler: async (ctx, { draftId }) => {
    await ctx.db.delete(draftId);
    return { ok: true } as const;
  },
});

