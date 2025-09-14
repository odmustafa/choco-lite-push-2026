import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a witty message (admin tooling could call this later)
export const createMessage = mutation({
  args: {
    errorType: v.string(),
    message: v.string(),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // Minimal: allow any signed-in user to add initially; tighten later if needed
    const now = Date.now();
    return await ctx.db.insert("wittyMessages", {
      errorType: args.errorType,
      message: args.message,
      isActive: args.isActive ?? true,
      createdAt: now,
      createdBy: (await ctx.db
        .query("users")
        .withIndex("by_clerk_id", q => q.eq("clerkId", identity.subject))
        .unique())!._id,
    });
  },
});

// Get all active messages for a type
export const getMessagesByType = query({
  args: { errorType: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("wittyMessages")
      .withIndex("by_type", q => q.eq("errorType", args.errorType))
      .collect();
    return rows.filter(r => r.isActive);
  },
});

// Get a random active message for a type
export const getRandomMessageByType = query({
  args: { errorType: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("wittyMessages")
      .withIndex("by_type", q => q.eq("errorType", args.errorType))
      .collect();
    const active = rows.filter(r => r.isActive);
    if (active.length === 0) return null;
    const idx = Math.floor(Math.random() * active.length);
    return active[idx];
  },
});

