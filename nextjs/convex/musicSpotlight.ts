import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getCurrent = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("siteMusicSpotlight").first();
    if (!doc) return null;
    return {
      name: doc.name,
      city: doc.city,
      state: doc.state,
      blurb: doc.blurb,
      youtubeEmbedUrl: doc.youtubeEmbedUrl,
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
    youtubeUrl: v.string(), // could be any youtube link; we convert to embed
    profileUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const toEmbed = (url: string) => {
      try {
        const u = new URL(url);
        if (u.hostname.includes("youtu.be")) {
          const id = u.pathname.slice(1);
          return `https://www.youtube.com/embed/${id}`;
        }
        if (u.hostname.includes("youtube.com")) {
          const id = u.searchParams.get("v");
          if (id) return `https://www.youtube.com/embed/${id}`;
          if (u.pathname.startsWith("/embed/")) return url;
        }
      } catch {}
      throw new Error("Invalid YouTube URL");
    };

    const embed = toEmbed(args.youtubeUrl);
    const name = args.name.trim().slice(0, 100);
    const city = args.city.trim().slice(0, 60);
    const state = args.state.trim().slice(0, 40);
    const blurb = args.blurb.trim().slice(0, 600);
    const profileUrl = args.profileUrl.trim();
    if (!profileUrl.startsWith('/')) throw new Error('profileUrl must be site-relative');

    const existing = await ctx.db.query("siteMusicSpotlight").first();
    const patch = { name, city, state, blurb, youtubeEmbedUrl: embed, profileUrl, updatedAt: Date.now() } as const;
    if (existing) {
      await ctx.db.patch(existing._id, patch);
      return existing._id;
    } else {
      return await ctx.db.insert("siteMusicSpotlight", patch as unknown as { name: string; city: string; state: string; blurb: string; youtubeEmbedUrl: string; profileUrl: string; updatedAt: number });
    }
  },
});

