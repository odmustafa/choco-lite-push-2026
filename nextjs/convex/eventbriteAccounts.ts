/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { api } from "./_generated/api";

async function requireUser(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");
  const clerkId = identity.subject as string;
  const user = await ctx.runQuery(api.users.getUserByClerkId, { clerkId });
  if (!user) throw new Error("User not found");
  return user;
}

export const getMyEventbriteLink = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { linked: false } as const;
    const clerkId = identity.subject as string;
    const user = await ctx.db.query("users").withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId)).unique();
    if (!user) return { linked: false } as const;
    const row = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", user._id)).unique();
    if (!row) return { linked: false } as const;
    return {
      linked: true as const,
      lastSyncAt: row.lastSyncAt ?? null,
      ordersCount: row.ordersCount ?? null,
    } as const;
  }
});

export const saveMyEventbriteTokens = mutation({
  args: {
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    scope: v.optional(v.string()),
    eventbriteUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await requireUser(ctx);
    const now = Date.now();
    const existing = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", me._id)).unique();
    if (existing) {
      await ctx.db.patch(existing._id, {
        accessToken: args.accessToken,
        refreshToken: args.refreshToken,
        expiresAt: args.expiresAt,
        scope: args.scope,
        eventbriteUserId: args.eventbriteUserId,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("eventbriteAccounts", {
        userId: me._id,
        accessToken: args.accessToken,
        refreshToken: args.refreshToken,
        expiresAt: args.expiresAt,
        scope: args.scope,
        eventbriteUserId: args.eventbriteUserId,
        connectedAt: now,
        updatedAt: now,
      });
    }
    return { ok: true } as const;
  }
});

export const syncMyOrders = action({
  args: {},
  handler: async (ctx) => {
    const me = await requireUser(ctx);
    const link = await ctx.runQuery(api.eventbriteAccountsInternal.getLinkForUser, { userId: me._id });
    if (!link) throw new Error("Not connected to Eventbrite");

    const accessToken = link.accessToken as string;
    let page = 1;
    let total = 0;
    let matchedShows = 0;

    while (true) {
      const res = await fetch(`https://www.eventbriteapi.com/v3/users/me/orders/?expand=event&page_size=50&page=${page}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Eventbrite API error (${res.status}): ${text}`);
      }
      const body = await res.json() as any;
      const orders = (body.orders ?? []) as any[];
      total += orders.length;

      for (const o of orders) {
        const eventId = o.event_id as string | undefined;
        const status = (o.status ?? '').toLowerCase();
        if (!eventId) continue;
        if (status && status !== 'placed' && status !== 'attending') continue;
        const show = await ctx.runQuery(api.shows.getShowByEventbriteId, { eventbriteEventId: eventId });
        if (show) {
          matchedShows += 1;
          await ctx.runMutation(api.users.addAttendedShow, { userId: me._id, showId: show._id });
        }
      }

      if (!body.pagination?.has_more_items) break;
      page += 1;
    }

    // Elevate to attendee if appropriate
    const level = (r: string) => (r === 'admin' ? 5 : (r === 'crew' || r === 'staff') ? 4 : (r === 'artist' || r === 'vendor') ? 3 : (r === 'attendee') ? 2 : 1);
    let elevated = false;
    if (matchedShows > 0 && level(me.role) < 2) {
      await ctx.runMutation(api.users.updateUserRole, { userId: me._id, newRole: 'attendee' });
      elevated = true;
    }

    // Update link stats
    await ctx.runMutation(api.eventbriteAccountsInternal.updateLinkStats, {
      userId: me._id,
      lastSyncAt: Date.now(),
      ordersCount: total,
    });

    return { ok: true as const, totalOrders: total, matchedShows, elevated };
  }
});

// Internal helpers to avoid client exposure to sensitive columns
export const getLinkForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", args.userId)).unique();
  }
});

export const updateLinkStats = mutation({
  args: { userId: v.id("users"), lastSyncAt: v.number(), ordersCount: v.number() },
  handler: async (ctx, args) => {
    const row = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", args.userId)).unique();
    if (!row) return;
    await ctx.db.patch(row._id, { lastSyncAt: args.lastSyncAt, ordersCount: args.ordersCount, updatedAt: Date.now() });
  }
});

// Re-export internal namespaced for runQuery/runMutation usage convenience
export const eventbriteAccountsInternal = {
  getLinkForUser,
  updateLinkStats,
};

