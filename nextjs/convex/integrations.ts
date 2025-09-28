/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";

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

    const all: any[] = [];
    let page = 1;
    while (true) {
      const res = await fetch(`https://www.eventbriteapi.com/v3/organizations/${orgId}/events/?expand=venue&status=${encodeURIComponent(status)}&order_by=start_asc&page_size=50&page=${page}`,
        { headers: { Authorization: `Bearer ${token}` } });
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
      all.push(...events);
      const hasMore = body.pagination?.has_more_items;
      if (!hasMore) break;
      page += 1;
    }
    return { count: all.length, events: all } as const;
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


// Compare Eventbrite events to Convex shows and surface discrepancies
export const compareDbWithEventbrite = action({
  args: {},
  handler: async (ctx) => {
    await ensureAdmin(ctx);
    const { events } = await ctx.runAction(api.integrations.listEventbriteOrgEvents, {});
    const shows = await ctx.runQuery(api.shows.listAllShows, {});

    type Eb = { id: string; startUtc: string | null; endUtc: string | null; venue?: { city?: string | null; name?: string | null; region?: string | null } | null; url?: string | null; logoUrl?: string | null; name?: string | null };
    const ebById = new Map<string, Eb>();
    for (const ev of events as Eb[]) ebById.set(ev.id, ev);

    const discrepancies: any[] = [];

    // 1) Missing in DB (Eventbrite has event, DB doesn't)
    for (const ev of events as Eb[]) {
      const matchByEbId = shows.find((s: any) => s.eventbriteEventId === ev.id);
      if (!matchByEbId) {
        discrepancies.push({ type: 'missing_in_db', ebId: ev.id, ebName: ev.name, ebCity: ev.venue?.city ?? null, ebVenue: ev.venue?.name ?? null, ebStart: ev.startUtc });
      }
    }

    // 2) Possible reschedules for shows lacking EB ID: match by city/venue and +/-14d
    for (const s of shows as any[]) {
      if (!s.eventbriteEventId) {
        const cityName = s.slugCity as string | undefined;
        const venue = await ctx.runQuery(api.venues.getVenueById, { venueId: s.venueId });
        const venueName = venue?.name?.toLowerCase();
        const start = s.date as number;
        const within = (ms: number) => Math.abs(ms - start) <= 14 * 24 * 60 * 60 * 1000;
        const candidates = (events as Eb[]).filter((ev) => {
          const ms = ev.startUtc ? Date.parse(ev.startUtc) : 0;
          const cityOk = (ev.venue?.city ?? '').toLowerCase().replace(/\s+/g, '-') === (cityName ?? '');
          const venueOk = venueName ? (ev.venue?.name ?? '').toLowerCase() === venueName : true;
          return cityOk && venueOk && within(ms);
        });
        if (candidates.length) {
          const best = candidates[0];
          discrepancies.push({ type: 'possible_reschedule', showId: s._id, currentDate: s.date, suggestedDate: best.startUtc ? Date.parse(best.startUtc) : undefined, suggestedEbId: best.id, city: cityName, venue: venueName });
        }
        continue;
      }

      const ev = ebById.get(String(s.eventbriteEventId));
      if (!ev) {
        discrepancies.push({ type: 'missing_in_eventbrite', showId: s._id, eventbriteEventId: s.eventbriteEventId });
        continue;
      }
      const ebStart = ev.startUtc ? Date.parse(ev.startUtc) : undefined;
      if (ebStart && ebStart !== s.date) {
        discrepancies.push({ type: 'date_mismatch', showId: s._id, dbDate: s.date, ebDate: ebStart, ebId: ev.id });
      }
    }

    return { totalEb: (events as Eb[]).length, totalDb: shows.length, discrepancies } as const;
  },
}) as any;


// Refresh ticket availability from Eventbrite for upcoming shows
export const refreshEventbriteAvailabilityForUpcoming = action({
  args: {},
  handler: async (ctx) => {
    await ensureAdmin(ctx);
    const tokenRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.token" });
    if (!tokenRow) throw new Error("Eventbrite token not configured");
    const token = tokenRow.value as string;

    // Find upcoming shows with Eventbrite IDs
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const shows = await ctx.runQuery(api.shows.listAllShows, {});
    const upcoming = shows.filter((s: any) => s.eventbriteEventId && ((s.endDate ?? s.date) + dayMs - 1) >= now);

    const fetchAvailability = async (eventId: string) => {
      // Aggregate across ticket classes to estimate available tickets
      const res = await fetch(`https://www.eventbriteapi.com/v3/events/${eventId}/ticket_classes/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Eventbrite API error (${res.status}): ${text}`);
      }
      const data = await res.json();
      const classes = (data.ticket_classes ?? []) as any[];
      let available = 0;
      for (const c of classes) {
        if (c.hidden || c.free) continue; // skip hidden/free classes in availability calc
        const total = c.quantity_total ?? 0;
        const sold = c.quantity_sold ?? 0;
        available += Math.max(0, total - sold);
      }
      const isSoldOut = available <= 0;
      return { available, isSoldOut } as const;
    };

    const updated: string[] = [];
    for (const s of upcoming) {
      try {
        const { available, isSoldOut } = await fetchAvailability(String(s.eventbriteEventId));
        await ctx.runMutation(api.shows.updateShow, {
          showId: s._id,
          availableTickets: available,
          isSoldOut,
          status: isSoldOut ? "sold_out" : s.status,
        } as any);
        // Patch ticketsLastCheckedAt separately to avoid TS narrowing issues
        await ctx.runMutation(api.shows.updateShow, { showId: s._id, ticketsLastCheckedAt: Date.now() } as any);
        updated.push(String(s._id));
      } catch (e) {
        // Continue other shows but surface error in aggregate
        console.error("Availability refresh failed for", s._id, e);
      }
    }

    return { updatedCount: updated.length, updated } as const;
  },
});


// Refresh ticket availability for a single show and self-schedule next refresh based on timing rules
export const refreshEventbriteAvailabilityForShow = action({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    await ensureAdmin(ctx);
    const show = await ctx.runQuery(api.shows.getShowById, { showId: args.showId });
    if (!show) throw new Error("Show not found");
    if (!show.eventbriteEventId) return { ok: false as const, reason: "no_eventbrite_id" };

    const tokenRow = await ctx.runQuery(api.integrations.getIntegrationSettingByKey, { key: "eventbrite.token" });
    if (!tokenRow) throw new Error("Eventbrite token not configured");
    const token = tokenRow.value as string;

    const fetchAvailability = async (eventId: string) => {
      const res = await fetch(`https://www.eventbriteapi.com/v3/events/${eventId}/ticket_classes/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Eventbrite API error (${res.status})`);
      const data = (await res.json()) as { ticket_classes?: Array<{ on_sale_status?: string; inventory?: { remaining?: number | null } }>; };
      let available = 0;
      let soldOutCount = 0;
      for (const t of data.ticket_classes ?? []) {
        const rem = (t.inventory?.remaining ?? 0) || 0;
        available += rem;
        if ((t.on_sale_status ?? "").toLowerCase() === "sold_out") soldOutCount += 1;
      }
      return { available, isSoldOut: available <= 0 || (soldOutCount > 0 && available <= 0) };
    };

    try {
      const { available, isSoldOut } = await fetchAvailability(String(show.eventbriteEventId));
      await ctx.runMutation(api.shows.updateShow, {
        showId: show._id,
        availableTickets: available,
        isSoldOut,
        status: isSoldOut ? "sold_out" : show.status,
      } as any);
      await ctx.runMutation(api.shows.updateShow, { showId: show._id, ticketsLastCheckedAt: Date.now() } as any);
    } catch (e) {
      console.error("Availability refresh error", e);
    }

    // Self-schedule next refresh per timing rules
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const twoHours = 2 * 60 * 60 * 1000;
    const sixHours = 6 * 60 * 60 * 1000;
    const twelveHours = 12 * 60 * 60 * 1000;
    const start = show.date;
    const end = show.endDate ?? show.date;

    let interval = dayMs; // baseline nightly
    if (now < start) {
      const days = (start - now) / dayMs;
      if (days > 30) interval = dayMs; // nightly
      else if (days > 7) interval = twelveHours; // 12h
      else if (days > 2) interval = sixHours; // 6h
      else interval = twoHours; // 2h close to event
    } else if (now >= start && now <= end) {
      interval = twoHours; // during event
    } else {
      const elapsed = now - end;
      if (elapsed < 7 * dayMs) interval = 48 * 60 * 60 * 1000; // every 48h for a week
      else return { ok: true as const, scheduled: false }; // archival; stop scheduling
    }

    await ctx.scheduler.runAt(now + interval, api.integrations.refreshEventbriteAvailabilityForShow, { showId: show._id });
    return { ok: true as const, scheduled: true };
  },
});

// Nightly orchestrator to seed refresh scheduling across shows
export const kickoffAvailabilityScheduling = action({
  args: {},
  handler: async (ctx): Promise<{ ok: true; seeded: number }> => {
    await ensureAdmin(ctx);
    const shows = await ctx.runQuery(api.shows.listAllShows, {});
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    for (const s of shows) {
      if (!s.eventbriteEventId) continue;
      const end = s.endDate ?? s.date;
      if (now > end + 7 * dayMs) continue; // older than 1 week post-event: archival
      await ctx.scheduler.runAfter(0, api.integrations.refreshEventbriteAvailabilityForShow, { showId: s._id });
    }
    return { ok: true as const, seeded: shows.length };
  },
});
