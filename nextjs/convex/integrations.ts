/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { api } from "./_generated/api";

// Helper: ensure the caller is an admin
async function ensureAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");

  const clerkId = identity.subject as string;
  // In actions, ctx.db is not available; fall back to runQuery
  const user = ctx.db
    ? await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", clerkId))
        .unique()
    : await ctx.runQuery(api.users.getUserByClerkId, { clerkId });

  if (!user) throw new Error("User not found");
  if (user.role !== "admin") throw new Error("Forbidden: admin only");
  return user;
}

export const getEventbriteStatus = query({
  args: {},
  handler: async (ctx) => {
    // Return masked status only (never the token)
    const tokenRow = await ctx.db
      .query("integrationSettings")
      .withIndex("by_key", (q) => q.eq("key", "eventbrite.token"))
      .unique();

    const orgRow = await ctx.db
      .query("integrationSettings")
      .withIndex("by_key", (q) => q.eq("key", "eventbrite.organizationId"))
      .unique();

    return {
      configured: !!tokenRow,
      hasOrganizationId: !!orgRow,
      updatedAt: tokenRow?.updatedAt ?? null,
    } as const;
  },
});

// Helper query for actions: fetch integration setting by key
export const getIntegrationSettingByKey = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("integrationSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
  },
});

export const setEventbriteSettings = mutation({
  args: {
    token: v.string(), // Personal OAuth token (Bearer)
    organizationId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const adminUser = await ensureAdmin(ctx);
    const now = Date.now();

    // Upsert helper
    const upsert = async (key: string, value: string) => {
      const existing = await ctx.db
        .query("integrationSettings")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, {
          value,
          updatedAt: now,
          updatedBy: adminUser._id,
        });
      } else {
        await ctx.db.insert("integrationSettings", {
          key,
          value,
          createdAt: now,
          updatedAt: now,
          updatedBy: adminUser._id,
        });
      }
    };

    // Store values (never returned in queries)
    await upsert("eventbrite.token", args.token);
    if (args.organizationId) {
      await upsert("eventbrite.organizationId", args.organizationId);
    }

    return { ok: true } as const;
  },
});

// Fetch event details from Eventbrite (server-side), masked response
export const fetchEventbriteEvent = action({
  args: { eventId: v.string() },
  handler: async (ctx, args) => {
    await ensureAdmin(ctx);

    const tokenRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.token" });
    if (!tokenRow) throw new Error("Eventbrite token not configured");

    const token = tokenRow.value as string;
    const res = await fetch(`https://www.eventbriteapi.com/v3/events/${args.eventId}/?expand=venue`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Eventbrite API error (${res.status}): ${text}`);
    }
    const event = await res.json();

    // Return a safe subset only
    return {
      id: event.id,
      name: event.name?.text ?? null,
      url: event.url ?? null,
      startUtc: event.start?.utc ?? null,
      endUtc: event.end?.utc ?? null,
      timezone: event.start?.timezone ?? null,
      status: event.status ?? null,
      venue: event.venue
        ? {
            id: event.venue.id,
            name: event.venue.name,
            address: event.venue.address?.localized_address_display ?? null,
            city: event.venue.address?.city ?? null,
            region: event.venue.address?.region ?? null,
            postal_code: event.venue.address?.postal_code ?? null,
            country: event.venue.address?.country ?? null,
          }
        : null,
    } as const;
  },
});

// Sync basic fields into an existing show using its stored eventbriteEventId
export const syncEventbriteShow = mutation({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    await ensureAdmin(ctx);

    const show = await ctx.db.get(args.showId);
    if (!show) throw new Error("Show not found");
    if (!show.eventbriteEventId) throw new Error("Show has no eventbriteEventId set");

    // Grab token
    const tokenRow = await ctx.db
      .query("integrationSettings")
      .withIndex("by_key", (q) => q.eq("key", "eventbrite.token"))
      .unique();
    if (!tokenRow) throw new Error("Eventbrite token not configured");

    const token = tokenRow.value;
    const res = await fetch(`https://www.eventbriteapi.com/v3/events/${show.eventbriteEventId}/?expand=venue`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Eventbrite API error (${res.status}): ${text}`);
    }
    const event = await res.json();

    // Map to our schema
    const startUtc = event.start?.utc ? Date.parse(event.start.utc) : undefined;
    const endUtc = event.end?.utc ? Date.parse(event.end.utc) : undefined;

    const patch: Record<string, unknown> = {
      updatedAt: Date.now(),
      title: event.name?.text ?? show.title,
      description: event.description?.text ?? show.description,
      eventbriteUrl: event.url ?? show.eventbriteUrl,
    };

    if (startUtc) patch.date = startUtc; // store UTC ms; UI formats appropriately
    if (endUtc) patch.endDate = endUtc;

    await ctx.db.patch(args.showId, patch);

    return { ok: true, patched: Object.keys(patch) } as const;
  },
});
