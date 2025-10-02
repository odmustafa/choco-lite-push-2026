import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getCurrent = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("siteSpotlight").first();
    if (!doc) return null;
    return {
      name: doc.name,
      city: doc.city,
      state: doc.state,
      blurb: doc.blurb,
      headshotUrl: doc.headshotUrl,
      galleryUrls: doc.galleryUrls,
      profileUrl: doc.profileUrl,
      updatedAt: doc.updatedAt,
    };
  },
});

export const upsertCurrent = mutation({
  args: {
    name: v.string(),
    city: v.string(),
    state: v.string(),
    blurb: v.string(),
    headshotUrl: v.string(),
    galleryUrls: v.array(v.string()),
    profileUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("siteSpotlight").first();
    const patch = { ...args, updatedAt: Date.now() } as const;
    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    } else {
      return await ctx.db.insert("siteSpotlight", patch as any);
    }
  },
});

