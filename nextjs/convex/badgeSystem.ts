import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";

/**
 * Automatic badge awarding system
 * This module handles the logic for automatically awarding badges based on user actions
 */

// Award attendee badge when user purchases ticket or attends show
export const awardAttendeeBadge = mutation({
  args: {
    userId: v.id("users"),
    showId: v.id("shows"),
  },
  handler: async (ctx, args) => {
    // Check if user already has attendee badge for this show
    const existingBadge = await ctx.db
      .query("userBadges")
      .withIndex("by_user_show", (q) =>
        q.eq("userId", args.userId).eq("showId", args.showId)
      )
      .filter((q) => q.eq(q.field("badgeType"), "attendee"))
      .unique();

    if (!existingBadge) {
      await ctx.db.insert("userBadges", {
        userId: args.userId,
        showId: args.showId,
        badgeType: "attendee",
        earnedAt: Date.now(),
        isVisible: true,
      });

      // Update user role to attendee if they're still just a user
      const user = await ctx.db.get(args.userId);
      if (user && user.role === "user") {
        await ctx.db.patch(args.userId, { role: "attendee" });
      }
    }
  },
});

// Award artist badge when artist application is approved
export const awardArtistBadge = mutation({
  args: {
    userId: v.id("users"),
    showId: v.id("shows"),
  },
  handler: async (ctx, args) => {
    // Check if user already has artist badge for this show
    const existingBadge = await ctx.db
      .query("userBadges")
      .withIndex("by_user_show", (q) =>
        q.eq("userId", args.userId).eq("showId", args.showId)
      )
      .filter((q) => q.eq(q.field("badgeType"), "artist"))
      .unique();

    if (!existingBadge) {
      await ctx.db.insert("userBadges", {
        userId: args.userId,
        showId: args.showId,
        badgeType: "artist",
        earnedAt: Date.now(),
        isVisible: true,
      });

      // Update user role to artist
      await ctx.db.patch(args.userId, { role: "artist" });
    }
  },
});

// Award vendor badge when vendor application is approved
export const awardVendorBadge = mutation({
  args: {
    userId: v.id("users"),
    showId: v.id("shows"),
  },
  handler: async (ctx, args) => {
    // Check if user already has vendor badge for this show
    const existingBadge = await ctx.db
      .query("userBadges")
      .withIndex("by_user_show", (q) =>
        q.eq("userId", args.userId).eq("showId", args.showId)
      )
      .filter((q) => q.eq(q.field("badgeType"), "vendor"))
      .unique();

    if (!existingBadge) {
      await ctx.db.insert("userBadges", {
        userId: args.userId,
        showId: args.showId,
        badgeType: "vendor",
        earnedAt: Date.now(),
        isVisible: true,
      });

      // Update user role to vendor
      await ctx.db.patch(args.userId, { role: "vendor" });
    }
  },
});

// Award crew badge (manually assigned by admin)
export const awardCrewBadge = mutation({
  args: {
    userId: v.id("users"),
    showId: v.id("shows"),
    assignedBy: v.id("users"), // Admin who assigned the badge
  },
  handler: async (ctx, args) => {
    // Verify the assigner is an admin
    const assigner = await ctx.db.get(args.assignedBy);
    if (!assigner || assigner.role !== "admin") {
      throw new Error("Only admins can assign crew badges");
    }

    // Check if user already has crew badge for this show
    const existingBadge = await ctx.db
      .query("userBadges")
      .withIndex("by_user_show", (q) =>
        q.eq("userId", args.userId).eq("showId", args.showId)
      )
      .filter((q) => q.eq(q.field("badgeType"), "crew"))
      .unique();

    if (!existingBadge) {
      await ctx.db.insert("userBadges", {
        userId: args.userId,
        showId: args.showId,
        badgeType: "crew",
        earnedAt: Date.now(),
        isVisible: true,
      });

      // Update user role to crew
      await ctx.db.patch(args.userId, { role: "crew" });
    }
  },
});

// Get badge statistics for admin dashboard
export const getBadgeStatistics = query({
  args: {
    showId: v.optional(v.id("shows")),
  },
  handler: async (ctx, args) => {
    const badges = args.showId
      ? await ctx.db
          .query("userBadges")
          .withIndex("by_show", (q) => q.eq("showId", args.showId!))
          .collect()
      : await ctx.db.query("userBadges").collect();

    const stats = {
      total: badges.length,
      attendee: badges.filter(b => b.badgeType === "attendee").length,
      artist: badges.filter(b => b.badgeType === "artist").length,
      vendor: badges.filter(b => b.badgeType === "vendor").length,
      crew: badges.filter(b => b.badgeType === "crew").length,
      staff: badges.filter(b => b.badgeType === "staff").length,
    };

    return stats;
  },
});

// Get users with specific badge type
export const getUsersWithBadge = query({
  args: {
    badgeType: v.union(
      v.literal("attendee"),
      v.literal("artist"),
      v.literal("vendor"),
      v.literal("crew"),
      v.literal("staff")
    ),
    showId: v.optional(v.id("shows")),
  },
  handler: async (ctx, args) => {
    const badges = args.showId
      ? await ctx.db
          .query("userBadges")
          .withIndex("by_show", (q) => q.eq("showId", args.showId!))
          .filter((q) => q.eq(q.field("badgeType"), args.badgeType))
          .collect()
      : await ctx.db
          .query("userBadges")
          .filter((q) => q.eq(q.field("badgeType"), args.badgeType))
          .collect();

    // Get user details for each badge
    const usersWithBadges = await Promise.all(
      badges.map(async (badge) => {
        const user = await ctx.db.get(badge.userId);
        return {
          badge,
          user,
        };
      })
    );

    return usersWithBadges.filter(item => item.user !== null);
  },
});

// Action to automatically check and award badges based on application status changes
export const checkAndAwardBadges = action({
  args: {
    userId: v.id("users"),
    applicationType: v.union(v.literal("artist"), v.literal("vendor")),
    showId: v.id("shows"),
    newStatus: v.string(),
  },
  handler: async (ctx, args) => {
    if (args.newStatus === "approved") {
      if (args.applicationType === "artist") {
        await ctx.runMutation(api.badgeSystem.awardArtistBadge, {
          userId: args.userId,
          showId: args.showId,
        });
      } else if (args.applicationType === "vendor") {
        await ctx.runMutation(api.badgeSystem.awardVendorBadge, {
          userId: args.userId,
          showId: args.showId,
        });
      }
    }
  },
});

// Get badge leaderboard (users with most badges)
export const getBadgeLeaderboard = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;

    const badges = await ctx.db.query("userBadges").collect();

    // Group badges by user
    const userBadgeCounts = badges.reduce((acc, badge) => {
      const userId = badge.userId;
      if (!acc[userId]) {
        acc[userId] = {
          userId,
          totalBadges: 0,
          attendee: 0,
          artist: 0,
          vendor: 0,
          crew: 0,
          staff: 0,
        };
      }
      acc[userId].totalBadges++;
      acc[userId][badge.badgeType]++;
      return acc;
    }, {} as Record<string, {
      userId: Id<"users">;
      totalBadges: number;
      attendee: number;
      artist: number;
      vendor: number;
      crew: number;
      staff: number;
    }>);

    // Convert to array and sort by total badges
    const leaderboard = Object.values(userBadgeCounts)
      .sort((a, b) => b.totalBadges - a.totalBadges)
      .slice(0, limit);

    // Get user details
    const leaderboardWithUsers = await Promise.all(
      leaderboard.map(async (entry) => {
        const user = await ctx.db.get(entry.userId);
        return {
          ...entry,
          user,
        };
      })
    );

    return leaderboardWithUsers.filter(item => item.user !== null);
  },
});
