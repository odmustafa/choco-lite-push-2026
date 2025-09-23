import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { normalizeAddress, normalizeVenueName } from "./utils/normalize";

// Create a new venue
export const createVenue = mutation({
  args: {
    cityId: v.id("cities"),
    name: v.string(),
    address: v.string(),
    capacity: v.optional(v.number()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    notes: v.optional(v.string()),
    parkingOptions: v.optional(v.array(v.union(
      v.literal("free"),
      v.literal("paid"),
      v.literal("lot"),
      v.literal("street"),
      v.literal("valet"),
      v.literal("rideshare_area")
    ))),
  },
  handler: async (ctx, args) => {
    // Verify city exists
    const city = await ctx.db.get(args.cityId);
    if (!city) {
      throw new Error("City not found");
    }

    const name = normalizeVenueName(args.name);
    const address = normalizeAddress(args.address);

    return await ctx.db.insert("venues", {
      cityId: args.cityId,
      name,
      address,
      capacity: args.capacity,
      contactPerson: args.contactPerson,
      contactEmail: args.contactEmail,
      contactPhone: args.contactPhone,
      notes: args.notes,
      isActive: true,
      parkingOptions: args.parkingOptions,
    });
  },
});

// Upsert venue in a city by normalized name (case-insensitive) to avoid duplicates.
export const upsertVenueInCityNormalized = mutation({
  args: {
    cityId: v.id("cities"),
    name: v.string(),
    address: v.string(),
    capacity: v.optional(v.number()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    notes: v.optional(v.string()),
    parkingOptions: v.optional(v.array(v.union(
      v.literal("free"),
      v.literal("paid"),
      v.literal("lot"),
      v.literal("street"),
      v.literal("valet"),
      v.literal("rideshare_area")
    ))),
  },
  handler: async (ctx, args) => {
    const normName = normalizeVenueName(args.name);
    const normAddress = normalizeAddress(args.address);

    const existing = (await ctx.db
      .query("venues")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect()).find(v => normalizeVenueName(v.name) === normName);

    if (existing) {
      // Patch missing fields if provided (normalized)
      const patch: Record<string, unknown> = {};
      if (args.address) {
        const eAddr = normalizeAddress(existing.address);
        if (eAddr !== normAddress) patch.address = normAddress;
      }
      if (args.capacity && existing.capacity !== args.capacity) patch.capacity = args.capacity;
      if (args.contactPerson) patch.contactPerson = args.contactPerson;
      if (args.contactEmail) patch.contactEmail = args.contactEmail;
      if (args.contactPhone) patch.contactPhone = args.contactPhone;
      if (args.notes) patch.notes = args.notes;
      if (args.parkingOptions) patch.parkingOptions = args.parkingOptions;
      if (Object.keys(patch).length) await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("venues", {
      cityId: args.cityId,
      name: normName,
      address: normAddress,
      capacity: args.capacity,
      contactPerson: args.contactPerson,
      contactEmail: args.contactEmail,
      contactPhone: args.contactPhone,
      notes: args.notes,
      isActive: true,
      parkingOptions: args.parkingOptions,
    });
  }
});


// Get venues by city
export const getVenuesByCity = query({
  args: { cityId: v.id("cities") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("venues")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();
  },
});

// Lookup: venue by name in a city
export const getVenueByNameInCity = query({
  args: { cityId: v.id("cities"), name: v.string() },
  handler: async (ctx, args) => {
    const target = normalizeVenueName(args.name);
    const venues = await ctx.db
      .query("venues")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();
    return venues.find(v => normalizeVenueName(v.name) === target) ?? null;
  },
});


// Get active venues by city
export const getActiveVenuesByCity = query({
  args: { cityId: v.id("cities") },
  handler: async (ctx, args) => {
    const venues = await ctx.db
      .query("venues")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();

    return venues.filter(venue => venue.isActive);
  },
});

// Get all venues (admin function)
export const getAllVenues = query({
  handler: async (ctx) => {
    return await ctx.db.query("venues").collect();
  },
});

// Get venue by ID
export const getVenueById = query({
  args: { venueId: v.id("venues") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.venueId);
  },
});

// Get venue with city information
export const getVenueWithCity = query({
  args: { venueId: v.id("venues") },
  handler: async (ctx, args) => {
    const venue = await ctx.db.get(args.venueId);
    if (!venue) return null;

    const city = await ctx.db.get(venue.cityId);

    return {
      ...venue,
      city,
    };
  },
});

// Update venue
export const updateVenue = mutation({
  args: {
    venueId: v.id("venues"),
    name: v.optional(v.string()),
    address: v.optional(v.string()),
    capacity: v.optional(v.number()),
    contactPerson: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    notes: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
    parkingOptions: v.optional(v.array(v.union(
      v.literal("free"),
      v.literal("paid"),
      v.literal("lot"),
      v.literal("street"),
      v.literal("valet"),
      v.literal("rideshare_area")
    ))),
  },
  handler: async (ctx, args) => {
    const { venueId, ...updates } = args;

    // Normalize provided fields
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    ) as Record<string, unknown>;

    if (filteredUpdates.name && typeof filteredUpdates.name === 'string') {
      filteredUpdates.name = normalizeVenueName(filteredUpdates.name as string);
    }
    if (filteredUpdates.address && typeof filteredUpdates.address === 'string') {
      filteredUpdates.address = normalizeAddress(filteredUpdates.address as string);
    }

    await ctx.db.patch(venueId, filteredUpdates);
  },
});

// Delete venue (admin function)
export const deleteVenue = mutation({
  args: { venueId: v.id("venues") },
  handler: async (ctx, args) => {
    // Check if venue has shows
    const shows = await ctx.db
      .query("shows")
      .withIndex("by_venue", (q) => q.eq("venueId", args.venueId))
      .collect();

    if (shows.length > 0) {
      throw new Error("Cannot delete venue with existing shows");
    }

    await ctx.db.delete(args.venueId);
  },
});

// Get venues with show counts
export const getVenuesWithShowCounts = query({
  args: { cityId: v.optional(v.id("cities")) },
  handler: async (ctx, args) => {
    let venues;

    if (args.cityId) {
      venues = await ctx.db
        .query("venues")
        .withIndex("by_city", (q) => q.eq("cityId", args.cityId!))
        .collect();
    } else {
      venues = await ctx.db.query("venues").collect();
    }

    const venuesWithCounts = await Promise.all(
      venues.map(async (venue) => {
        const shows = await ctx.db
          .query("shows")
          .withIndex("by_venue", (q) => q.eq("venueId", venue._id))
          .collect();

        const now = Date.now();
        const dayMs = 24 * 60 * 60 * 1000;
        const isUpcomingOrOngoing = (s: typeof shows[number]) => ((s.endDate ?? s.date) + dayMs - 1) >= now;

        const upcomingOrOngoing = shows.filter(isUpcomingOrOngoing);
        const past = shows.filter((s) => !isUpcomingOrOngoing(s));

        return {
          ...venue,
          totalShows: shows.length,
          upcomingShows: upcomingOrOngoing.length,
          pastShows: past.length,
        };
      })
    );

    return venuesWithCounts;
  },
});

// Search venues by name
export const searchVenues = query({
  args: {
    searchTerm: v.string(),
    cityId: v.optional(v.id("cities")),
  },
  handler: async (ctx, args) => {
    let venues;

    if (args.cityId) {

      venues = await ctx.db
        .query("venues")
        .withIndex("by_city", (q) => q.eq("cityId", args.cityId!))
        .collect();
    } else {
      venues = await ctx.db.query("venues").collect();
    }

    const searchTerm = args.searchTerm.toLowerCase();

    return venues.filter((venue) => {
      return venue.name.toLowerCase().includes(searchTerm) ||
        venue.address.toLowerCase().includes(searchTerm);
    });
  },
});


// Admin: normalize names/addresses and deduplicate venues within each city
export const adminNormalizeAndDeduplicateVenues = mutation({
  args: {},
  handler: async (ctx) => {
    const allVenues = await ctx.db.query("venues").collect();

    // Group by city
    const byCity = new Map<string, Array<typeof allVenues[number]>>();
    for (const v of allVenues) {
      const key = String(v.cityId);
      const arr = byCity.get(key) ?? [];
      arr.push(v);
      byCity.set(key, arr);
    }

    let normalized = 0;
    let reassignedShows = 0;
    let removedDuplicates = 0;

    for (const [, venues] of byCity) {
      // Build groups by normalized name+address
      const groups = new Map<string, Array<typeof allVenues[number]>>();
      for (const v of venues) {
        const normName = normalizeVenueName(v.name);
        const normAddr = normalizeAddress(v.address);
        if (v.name !== normName || v.address !== normAddr) {
          await ctx.db.patch(v._id, { name: normName, address: normAddr });
          normalized++;
        }
        const gkey = `${normName}::${normAddr}`;
        const list = groups.get(gkey) ?? [];
        list.push(v);
        groups.set(gkey, list);
      }

      // Deduplicate within each group
      for (const [, list] of groups) {
        if (list.length <= 1) continue;
        // Keep the oldest as canonical
        list.sort((a, b) => a._creationTime - b._creationTime);
        const canonical = await ctx.db.get(list[0]._id);
        if (!canonical) continue;

        for (let i = 1; i < list.length; i++) {
          const dup = list[i];
          // Reassign shows
          const shows = await ctx.db
            .query("shows")
            .withIndex("by_venue", (q) => q.eq("venueId", dup._id))
            .collect();
          for (const s of shows) {
            await ctx.db.patch(s._id, { venueId: canonical._id });
            reassignedShows++;
          }
          // Remove duplicate venue
          await ctx.db.delete(dup._id);
          removedDuplicates++;
        }
      }
    }

    return { normalized, reassignedShows, removedDuplicates };
  }
});
