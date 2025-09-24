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
      logoUrl: event.logo?.url ?? null,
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
      eventImageUrl: event.logo?.url ?? (show as any).eventImageUrl,
    };

    if (startUtc) patch.date = startUtc; // store UTC ms; UI formats appropriately
    if (endUtc) patch.endDate = endUtc;

    await ctx.db.patch(args.showId, patch);

    return { ok: true, patched: Object.keys(patch) } as const;
  },
});

// List recent events for the configured organization (masked)
export const listEventbriteOrgEvents = action({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await ensureAdmin(ctx);
    const tokenRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.token" });
    const orgRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.organizationId" });
    if (!tokenRow || !orgRow) throw new Error("Eventbrite token and organizationId must be configured");

    const token = tokenRow.value as string;
    const orgId = orgRow.value as string;
    const status = args.status ?? "live,started,ended,completed";

    const res = await fetch(`https://www.eventbriteapi.com/v3/organizations/${orgId}/events/?expand=venue&status=${encodeURIComponent(status)}&order_by=start_asc&page_size=50`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Eventbrite API error (${res.status}): ${text}`);
    }
    const body = await res.json();
    const events = (body.events ?? []).map((ev: any) => ({
      id: ev.id,
      name: ev.name?.text ?? null,
      url: ev.url ?? null,
      startUtc: ev.start?.utc ?? null,
      endUtc: ev.end?.utc ?? null,
      timezone: ev.start?.timezone ?? null,
      status: ev.status ?? null,
      logoUrl: ev.logo?.url ?? null,
      venue: ev.venue ? {
        id: ev.venue.id,
        name: ev.venue.name,
        address: ev.venue.address?.localized_address_display ?? null,
        city: ev.venue.address?.city ?? null,
        region: ev.venue.address?.region ?? null,
        country: ev.venue.address?.country ?? null,
      } : null,
    }));
    return { count: events.length, events } as const;
  },
});

// Sync: create Shows (and City/Venue if needed) for new Eventbrite events not yet in Convex
export const syncEventbriteNewEvents = action({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const admin = await ensureAdmin(ctx);
    const tokenRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.token" });
    const orgRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.organizationId" });
    if (!tokenRow || !orgRow) throw new Error("Eventbrite token and organizationId must be configured");

    const { events } = await ctx.runAction(api.integrations.listEventbriteOrgEvents, {});
    const limit = args.limit ?? events.length;

    const created: string[] = [];

    const pad = (n: number) => n.toString().padStart(2, '0');

    const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    for (const ev of events.slice(0, limit)) {
      const existing = await ctx.runQuery(api.shows.getShowByEventbriteId, { eventbriteEventId: ev.id });

      // Times
      const startMs = ev.startUtc ? Date.parse(ev.startUtc) : Date.now();
      const endMs = ev.endUtc ? Date.parse(ev.endUtc) : undefined;
      const startD = new Date(startMs);
      const endD = endMs ? new Date(endMs) : undefined;
      const startTime = `${pad(startD.getUTCHours())}:${pad(startD.getUTCMinutes())}`;
      const endTime = endD ? `${pad(endD.getUTCHours())}:${pad(endD.getUTCMinutes())}` : '23:59';

      if (existing) {
        // Update existing show fields and recompute slugYear/slugDate based on new dates
        const cityDoc = await ctx.runQuery(api.cities.getCityById, { cityId: existing.cityId });
        const slugYear = startD.getUTCFullYear();
        const monthNames = [
          'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'
        ];
        const month = monthNames[startD.getUTCMonth()];
        const day1 = startD.getUTCDate();
        const sameMonth = endD && endD.getUTCFullYear() === slugYear && endD.getUTCMonth() === startD.getUTCMonth();
        const slugDate = endD && sameMonth ? `${month}-${day1}-${endD.getUTCDate()}` : `${month}-${day1}`;
        const slugCity = cityDoc ? slugify(cityDoc.name) : (existing.slugCity as string | undefined);

        await ctx.runMutation(api.shows.updateShow, {
          showId: existing._id,
          title: ev.name ?? existing.title,
          description: existing.description,
          date: startMs,
          endDate: endMs,
          startTime,
          endTime,
          eventbriteUrl: ev.url ?? existing.eventbriteUrl,
          eventImageUrl: ev.logoUrl ?? (existing as any).eventImageUrl,
          slugYear,
          slugCity,
          slugDate,
        });
        continue;
      }

      const venue = ev.venue;
      if (!venue || !venue.city || !venue.region) {
        // Skip if essential location data missing
        continue;
      }

      // Ensure City (normalized)
      const cityId = await ctx.runMutation(api.cities.upsertCityNormalized, {
        name: venue.city,
        state: venue.region,
        country: venue.country ?? 'US',
        showsPerYear: 0,
        notes: `Created via Eventbrite sync by ${admin._id}`,
      });
      const city = await ctx.runQuery(api.cities.getCityById, { cityId });
      if (!city) continue;

      // Ensure Venue (normalized within city)
      const venueId = await ctx.runMutation(api.venues.upsertVenueInCityNormalized, {
        cityId: city._id,
        name: venue.name ?? 'Unknown Venue',
        address: venue.address ?? '',
        notes: `Created via Eventbrite sync by ${admin._id}`,
      });
      const venueDoc = await ctx.runQuery(api.venues.getVenueById, { venueId });
      if (!venueDoc) continue;

      // Create Show (uses createShow to compute slug fields)
      const showId = await ctx.runMutation(api.shows.createShow, {
        cityId: city._id,
        venueId: venueDoc._id,
        title: ev.name ?? `Chocolate and Art Show - ${city.name}`,
        description: undefined,
        date: startMs,
        endDate: endMs,
        startTime,
        endTime,
        ticketPrice: { regular: 0 },
        earlyBirdStartDate: undefined,
        earlyBirdEndDate: undefined,
        regularSaleStartDate: startMs,
        regularSaleEndDate: endMs ?? startMs,
        isAcceptingApplications: false,
        maxAttendees: undefined,
        eventbriteEventId: ev.id,
        eventbriteUrl: ev.url ?? undefined,
      });

      // Set cover image from Eventbrite logo if available
      if (ev.logoUrl) {
        await ctx.runMutation(api.shows.updateShow, { showId, eventImageUrl: ev.logoUrl });
      }

      created.push(showId as unknown as string);
    }

    return { createdCount: created.length, created } as const;
  },
});
