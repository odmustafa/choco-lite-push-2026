import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Create a new application notification signup
 */
export const create = mutation({
  args: {
    email: v.string(),
    cityId: v.id("cities"),
    artist: v.boolean(),
    vendor: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if this email/city combination already exists
    const existing = await ctx.db
      .query("applicationNotifications")
      .withIndex("by_email_city", (q) => q.eq("email", args.email).eq("cityId", args.cityId))
      .first();

    if (existing) {
      // Update existing record with new preferences
      await ctx.db.patch(existing._id, {
        artist: args.artist,
        vendor: args.vendor,
        submittedAt: Date.now(),
      });
      return existing._id;
    }

    // Create new notification signup
    const notificationId = await ctx.db.insert("applicationNotifications", {
      email: args.email,
      cityId: args.cityId,
      artist: args.artist,
      vendor: args.vendor,
      submittedAt: Date.now(),
      notified: false,
    });

    return notificationId;
  },
});

/**
 * Get all notification signups for admin dashboard
 */
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const notifications = await ctx.db
      .query("applicationNotifications")
      .withIndex("by_submitted_at")
      .order("desc")
      .collect();

    // Get city information for each notification
    const notificationsWithCities = await Promise.all(
      notifications.map(async (notification) => {
        const city = await ctx.db.get(notification.cityId);
        return {
          ...notification,
          city: city ? `${city.name}, ${city.state}` : "Unknown City",
        };
      })
    );

    return notificationsWithCities;
  },
});

/**
 * Get notification signups by city
 */
export const getByCity = query({
  args: {
    cityId: v.id("cities"),
  },
  handler: async (ctx, args) => {
    const notifications = await ctx.db
      .query("applicationNotifications")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();

    return notifications;
  },
});

/**
 * Mark notifications as sent
 */
export const markAsNotified = mutation({
  args: {
    notificationIds: v.array(v.id("applicationNotifications")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    
    for (const id of args.notificationIds) {
      await ctx.db.patch(id, {
        notified: true,
        notifiedAt: now,
      });
    }
  },
});

/**
 * Delete a notification signup
 */
export const remove = mutation({
  args: {
    id: v.id("applicationNotifications"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

/**
 * Get notification count by city for admin dashboard
 */
export const getCountByCity = query({
  args: {},
  handler: async (ctx) => {
    const notifications = await ctx.db
      .query("applicationNotifications")
      .collect();

    // Group by city and count
    const cityStats = new Map();
    
    for (const notification of notifications) {
      const city = await ctx.db.get(notification.cityId);
      if (city) {
        const cityKey = `${city.name}, ${city.state}`;
        const existing = cityStats.get(cityKey) || { 
          cityId: notification.cityId,
          city: cityKey, 
          total: 0, 
          artist: 0, 
          vendor: 0, 
          notified: 0 
        };
        
        existing.total++;
        if (notification.artist) existing.artist++;
        if (notification.vendor) existing.vendor++;
        if (notification.notified) existing.notified++;
        
        cityStats.set(cityKey, existing);
      }
    }

    return Array.from(cityStats.values());
  },
});
