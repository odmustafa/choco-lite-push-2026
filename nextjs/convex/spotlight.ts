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
    // Basic server-side validation
    const trim = (s: string) => s.trim();
    const safeUrl = (u: string) => u.startsWith('http://') || u.startsWith('https://');
    const name = trim(args.name).slice(0, 100);
    const city = trim(args.city).slice(0, 60);
    const state = trim(args.state).slice(0, 40);
    const blurb = trim(args.blurb).slice(0, 600);
    const headshotUrl = args.headshotUrl;
    const gallery = (args.galleryUrls || []).filter(Boolean).slice(0, 3);
    const profileUrl = trim(args.profileUrl).slice(0, 200);

    if (!safeUrl(headshotUrl)) throw new Error('Invalid headshotUrl');
    if (!gallery.every(safeUrl)) throw new Error('Invalid galleryUrls');
    if (!profileUrl.startsWith('/')) throw new Error('profileUrl must be a site-relative path');

    const existing = await ctx.db.query("siteSpotlight").first();
    const patch = { name, city, state, blurb, headshotUrl, galleryUrls: gallery, profileUrl, updatedAt: Date.now() } as const;
    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    } else {
      return await ctx.db.insert("siteSpotlight", patch as unknown as { name: string; city: string; state: string; blurb: string; headshotUrl: string; galleryUrls: string[]; profileUrl: string; updatedAt: number });
    }
  },
});
