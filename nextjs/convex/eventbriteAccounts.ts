/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { action, mutation, query, internalQuery, internalMutation } from "./_generated/server";
import { api, internal } from "./_generated/api";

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
      accountEmail: (row as any).eventbriteEmail ?? null,
      accountName: (row as any).eventbriteName ?? null,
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
    eventbriteEmail: v.optional(v.string()),
    eventbriteName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await requireUser(ctx);
    const now = Date.now();
    const existing = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", me._id)).unique();
    const patch: Record<string, any> = {
      accessToken: args.accessToken,
      refreshToken: args.refreshToken,
      expiresAt: args.expiresAt,
      scope: args.scope,
      eventbriteUserId: args.eventbriteUserId,
      eventbriteEmail: args.eventbriteEmail,
      eventbriteName: args.eventbriteName,
      updatedAt: now,
    };
    if (existing) {
      await ctx.db.patch(existing._id, patch);
    } else {
      await ctx.db.insert("eventbriteAccounts", {
        userId: me._id,
        connectedAt: now,
        ...patch,
      });
    }
    return { ok: true } as const;
  }
});

export const syncMyOrders = action({
  args: {},
  handler: async (ctx) => {
    const me = await requireUser(ctx);
    const link = await ctx.runQuery(internal.eventbriteAccounts.getLinkForUser, { userId: me._id });
    if (!link) throw new Error("Not connected to Eventbrite");

    const accessToken = link.accessToken as string;
    // Fetch configured organizationId to filter only Chocolate and Art Show events
    const orgRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.organizationId" });
    const targetOrgId = (orgRow?.value as string | undefined) || undefined;

    let page = 1;
    let filteredTotal = 0;
    let matchedShows = 0;

    while (true) {
      const res = await fetch(`https://www.eventbriteapi.com/v3/users/me/orders/?expand=event&page=${page}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Eventbrite API error (${res.status}): ${text}`);
      }
      const body = await res.json() as any;
      const orders = (body.orders ?? []) as any[];

      for (const o of orders) {
        const eventId = o.event_id as string | undefined;
        const status = (o.status ?? '').toLowerCase();
        if (!eventId) continue;
        if (status && status !== 'placed' && status !== 'attending') continue;
        const ev = (o.event ?? {}) as any;
        const orgId = (ev.organization_id ?? ev.organization_id_str ?? ev.organization?.id) as string | undefined;
        const isCA = targetOrgId ? orgId === targetOrgId : true; // if not configured, do not filter to avoid false negatives
        if (!isCA) continue;
        filteredTotal += 1;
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

    // Update link stats (ordersCount now reflects CA-only orders)
    await ctx.runMutation(internal.eventbriteAccounts.updateLinkStats, {
      userId: me._id,
      lastSyncAt: Date.now(),
      ordersCount: filteredTotal,
    });

    return { ok: true as const, totalOrders: filteredTotal, matchedShows, elevated };
  }
});

// Internal helpers to avoid client exposure to sensitive columns
export const getLinkForUser = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", args.userId)).unique();
  }
});

export const updateLinkStats = internalMutation({
  args: { userId: v.id("users"), lastSyncAt: v.number(), ordersCount: v.number() },
  handler: async (ctx, args) => {
    const row = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", args.userId)).unique();
    if (!row) return;
    await ctx.db.patch(row._id, { lastSyncAt: args.lastSyncAt, ordersCount: args.ordersCount, updatedAt: Date.now() });
  }
});

// Disconnect: remove the user's Eventbrite link
export const disconnectMyEventbrite = mutation({
  args: {},
  handler: async (ctx) => {
    const me = await requireUser(ctx);
    const existing = await ctx.db.query("eventbriteAccounts").withIndex("by_user", (q) => q.eq("userId", me._id)).unique();
    if (!existing) return { ok: true as const, changed: false };
    await ctx.db.delete(existing._id);
    return { ok: true as const, changed: true };
  }
});
