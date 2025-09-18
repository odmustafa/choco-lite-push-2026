import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { normalizeCity, toStateAbbrev, normalizeCityName } from "./utils/normalize";

// Create a new city
export const createCity = mutation({
  args: {
    name: v.string(),
    state: v.string(),
    country: v.string(),
    showsPerYear: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Normalize to enforce 2-letter states and de-dup by name+state
    const canon = normalizeCity({ name: args.name, state: args.state, country: args.country });

    const existingCity = await ctx.db
      .query("cities")
      .withIndex("by_name_state", (q) => q.eq("name", canon.name).eq("state", canon.state))
      .unique();

    if (existingCity) {
      throw new Error(`City ${canon.name}, ${canon.state} already exists`);
    }

    return await ctx.db.insert("cities", {
      name: canon.name,
      state: canon.state,
      country: canon.country,
      showsPerYear: args.showsPerYear,
      isActive: true,
      addedDate: Date.now(),
      acceptingApplications: false, // Default to not accepting applications
      notes: args.notes,
    });
  },
});


// Upsert a city using normalization to avoid duplicates (used by integrations)
export const upsertCityNormalized = mutation({
  args: {
    name: v.string(),
    state: v.string(), // accepts full or 2-letter
    country: v.optional(v.string()),
    showsPerYear: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const canon = normalizeCity({ name: args.name, state: args.state, country: args.country ?? 'US' });

    // Case-insensitive lookup by normalized name + state
    const byNameState = await ctx.db
      .query("cities")
      .withIndex("by_name_state", (q) => q.eq("name", canon.name).eq("state", canon.state))
      .unique();

    if (byNameState) {
      // Optionally patch country or notes if provided
      const patch: Record<string, any> = {};
      if (byNameState.country !== canon.country) patch.country = canon.country;
      if (args.notes) patch.notes = args.notes;
      if (Object.keys(patch).length) await ctx.db.patch(byNameState._id, patch);
      return byNameState._id as Id<'cities'>;
    }

    // Create new normalized city
    return await ctx.db.insert("cities", {
      name: canon.name,
      state: canon.state,
      country: canon.country,
      showsPerYear: args.showsPerYear ?? 0,
      isActive: true,
      addedDate: Date.now(),
      acceptingApplications: false,
      notes: args.notes,
    });
  },
});

// Get all active cities
export const getActiveCities = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("cities")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("asc")
      .collect();
  },
});

// Lookup: city by name+state
export const getCityByNameState = query({
  args: { name: v.string(), state: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("cities")
      .withIndex("by_name_state", (q) => q.eq("name", args.name).eq("state", args.state))
      .unique();
  },
});


// Get all cities (admin function)
export const getAllCities = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("cities")
      .order("asc")
      .collect();
  },
});

// Get city by ID
export const getCityById = query({
  args: { cityId: v.id("cities") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.cityId);
  },
});

// Update city
export const updateCity = mutation({
  args: {
    cityId: v.id("cities"),
    name: v.optional(v.string()),
    state: v.optional(v.string()),
    country: v.optional(v.string()),
    showsPerYear: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
    acceptingApplications: v.optional(v.boolean()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { cityId, ...updates } = args;

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    await ctx.db.patch(cityId, filteredUpdates);
  },
});

// Delete city (admin function)
export const deleteCity = mutation({
  args: { cityId: v.id("cities") },
  handler: async (ctx, args) => {
    // Check if city has venues
    const venues = await ctx.db
      .query("venues")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();

    if (venues.length > 0) {
      throw new Error("Cannot delete city with existing venues");
    }

    // Check if city has shows
    const shows = await ctx.db
      .query("shows")
      .withIndex("by_city", (q) => q.eq("cityId", args.cityId))
      .collect();

    if (shows.length > 0) {
      throw new Error("Cannot delete city with existing shows");
    }

    await ctx.db.delete(args.cityId);
  },
});

// Get cities with venue counts
export const getCitiesWithVenueCounts = query({
  handler: async (ctx) => {
    const cities = await ctx.db.query("cities").collect();

    const citiesWithCounts = await Promise.all(
      cities.map(async (city) => {
        const venues = await ctx.db
          .query("venues")
          .withIndex("by_city", (q) => q.eq("cityId", city._id))
          .collect();

        const activeVenues = venues.filter(v => v.isActive);

        return {
          ...city,
          totalVenues: venues.length,
          activeVenues: activeVenues.length,
        };
      })
    );

    return citiesWithCounts;
  },
});

// Get cities with show counts
export const getCitiesWithShowCounts = query({
  handler: async (ctx) => {
    const cities = await ctx.db.query("cities").collect();

    const citiesWithCounts = await Promise.all(
      cities.map(async (city) => {
        const shows = await ctx.db
          .query("shows")
          .withIndex("by_city", (q) => q.eq("cityId", city._id))
          .collect();

        const upcomingShows = shows.filter(s => s.date > Date.now());
        const pastShows = shows.filter(s => s.date <= Date.now());

        return {
          ...city,
          totalShows: shows.length,
          upcomingShows: upcomingShows.length,
          pastShows: pastShows.length,
        };
      })
    );

    return citiesWithCounts;
  },
});

// Get cities that are accepting applications (for apply page)
export const getCitiesAcceptingApplications = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("cities")
      .withIndex("by_accepting_applications", (q) => q.eq("acceptingApplications", true))
      .filter((q) => q.eq(q.field("isActive"), true))
      .order("asc")
      .collect();
  },
});

// Get all cities (for admin dropdown and modal)
export const getAll = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("cities")
      .order("asc")
      .collect();
  },
});

// Toggle application acceptance for a city
export const toggleApplications = mutation({
  args: {
    cityId: v.id("cities"),
    acceptingApplications: v.boolean(),


  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.cityId, {
      acceptingApplications: args.acceptingApplications,
    });
  },
});


// Admin maintenance: normalize state (to 2-letter) and deduplicate cities by name+state.
export const adminNormalizeAndDeduplicateCities = mutation({
  args: {},
  handler: async (ctx) => {
    const cities = await ctx.db.query("cities").collect();
    const groups = new Map<string, typeof cities>();
    for (const c of cities) {
      const canon = normalizeCity({ name: c.name, state: c.state, country: c.country });
      const key = `${canon.name}::${canon.state}`;
      const arr = groups.get(key) ?? [];
      arr.push(c);
      groups.set(key, arr);
    }

    let patched = 0;
    let reassigned = 0;
    let removed = 0;

    for (const [key, list] of groups) {
      const [canonName, canonState] = key.split("::");
      const canonical = list.find((c) => c.name === canonName && c.state === canonState) ?? list[0];

      // Normalize canonical record
      const desired = normalizeCity({ name: canonical.name, state: canonical.state, country: canonical.country });
      if (canonical.name !== desired.name || canonical.state !== desired.state || canonical.country !== desired.country) {
        await ctx.db.patch(canonical._id, { name: desired.name, state: desired.state, country: desired.country });
        patched++;
      }

      for (const other of list) {
        if (other._id === canonical._id) continue;
        const venues = await ctx.db.query("venues").withIndex("by_city", (q) => q.eq("cityId", other._id)).collect();
        for (const vdoc of venues) {
          await ctx.db.patch(vdoc._id, { cityId: canonical._id });
          reassigned++;
        }
        const shows = await ctx.db.query("shows").withIndex("by_city", (q) => q.eq("cityId", other._id)).collect();
        for (const sdoc of shows) {
          await ctx.db.patch(sdoc._id, { cityId: canonical._id });
          reassigned++;
        }
        await ctx.db.delete(other._id);
        removed++;
      }
    }

    return { patched, reassigned, removed } as const;
  },
});
