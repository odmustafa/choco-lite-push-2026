import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { api } from "./_generated/api";

export const getPublicProfileBySlug = query({
  args: { role: v.union(v.literal("artist"), v.literal("vendor")), username: v.string() },
  handler: async (ctx, args) => {
    const prof = await ctx.db
      .query("publicProfiles")
      .withIndex("by_slug", q => q.eq("role", args.role).eq("usernameSlug", args.username))
      .unique();
    if (!prof || !prof.isPublic) return null;

    const user = await ctx.db.get(prof.userId);
    const city = prof.locationCityId ? await ctx.db.get(prof.locationCityId) : null;

    return { profile: prof, user, city } as const;
  },
});

// Fetch a user's public profile (optionally by role) for dashboard/profile UIs
export const getPublicProfileForUser = query({
  args: { userId: v.id("users"), role: v.optional(v.union(v.literal("artist"), v.literal("vendor"))) },
  handler: async (ctx, args) => {
    const byUser = await ctx.db
      .query("publicProfiles")
      .withIndex("by_user", q => q.eq("userId", args.userId))
      .collect();
    const prof = args.role ? byUser.find(p => p.role === args.role) ?? null : (byUser[0] ?? null);
    if (!prof) return null;
    return { profile: prof } as const;
  },
});

export const upsertMyProfile = mutation({
  args: {
    role: v.union(v.literal("artist"), v.literal("vendor")),
    username: v.string(),
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    coverUrl: v.optional(v.string()),
    locationCityId: v.optional(v.id("cities")),
    links: v.optional(v.object({
      website: v.optional(v.string()),
      instagram: v.optional(v.string()),
      facebook: v.optional(v.string()),
      twitter: v.optional(v.string()),
      youtube: v.optional(v.string()),
      tiktok: v.optional(v.string()),
    })),
    gallery: v.optional(v.array(v.string())),
    isPublic: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", q => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const now = Date.now();
    const slug = args.username.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existing = await ctx.db
      .query("publicProfiles")
      .withIndex("by_slug", q => q.eq("role", args.role).eq("usernameSlug", slug))
      .unique();

    const base = {
      userId: user._id,
      role: args.role,
      usernameSlug: slug,
      displayName: args.displayName,
      bio: args.bio,
      avatarUrl: args.avatarUrl,
      coverUrl: args.coverUrl,
      locationCityId: args.locationCityId,
      links: args.links,
      gallery: args.gallery,
      isPublic: args.isPublic ?? true,
      updatedAt: now,
    } as const;

    if (existing) {
      await ctx.db.patch(existing._id, base);
      return existing._id;
    }

    return await ctx.db.insert("publicProfiles", { ...base, createdAt: now });
  }
});
