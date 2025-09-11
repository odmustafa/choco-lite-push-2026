import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Award badge to user
export const awardBadge = mutation({
    args: {
        userId: v.id("users"),
        showId: v.id("shows"),
        badgeType: v.union(
            v.literal("attendee"),
            v.literal("artist"),
            v.literal("vendor"),
            v.literal("crew"),
            v.literal("staff")
        ),
        isVisible: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        // Check if badge already exists
        const existingBadge = await ctx.db
            .query("userBadges")
            .withIndex("by_user_show", (q) =>
                q.eq("userId", args.userId).eq("showId", args.showId)
            )
            .filter((q) => q.eq(q.field("badgeType"), args.badgeType))
            .unique();

        if (existingBadge) {
            throw new Error("User already has this badge for this show");
        }

        return await ctx.db.insert("userBadges", {
            userId: args.userId,
            showId: args.showId,
            badgeType: args.badgeType,
            earnedAt: Date.now(),
            isVisible: args.isVisible ?? true,
        });
    },
});

// Get badges for a user
export const getUserBadges = query({
    args: {
        userId: v.id("users"),
        visibleOnly: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        let badges = await ctx.db
            .query("userBadges")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        if (args.visibleOnly) {
            badges = badges.filter(badge => badge.isVisible);
        }

        return badges;
    },
});

// Get badges for a user with show details
export const getUserBadgesWithShows = query({
    args: {
        userId: v.id("users"),
        visibleOnly: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        let badges = await ctx.db
            .query("userBadges")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        if (args.visibleOnly) {
            badges = badges.filter(badge => badge.isVisible);
        }

        // Get show details for each badge
        const badgesWithShows = await Promise.all(
            badges.map(async (badge) => {
                const show = await ctx.db.get(badge.showId);
                return {
                    ...badge,
                    show,
                };
            })
        );

        return badgesWithShows;
    },
});

// Get all badges for a show
export const getShowBadges = query({
    args: { showId: v.id("shows") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("userBadges")
            .withIndex("by_show", (q) => q.eq("showId", args.showId))
            .collect();
    },
});

// Update badge visibility
export const updateBadgeVisibility = mutation({
    args: {
        badgeId: v.id("userBadges"),
        isVisible: v.boolean(),
    },
    handler: async (ctx, args) => {
        return await ctx.db.patch(args.badgeId, {
            isVisible: args.isVisible,
        });
    },
});

// Remove badge
export const removeBadge = mutation({
    args: { badgeId: v.id("userBadges") },
    handler: async (ctx, args) => {
        return await ctx.db.delete(args.badgeId);
    },
});

// Get badge counts by type
export const getBadgeCountsByType = query({
    args: {},
    handler: async (ctx) => {
        const badges = await ctx.db.query("userBadges").collect();

        const counts = badges.reduce((acc, badge) => {
            acc[badge.badgeType] = (acc[badge.badgeType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return counts;
    },
});