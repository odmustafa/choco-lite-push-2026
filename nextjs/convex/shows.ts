import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";


// Create a new show
export const createShow = mutation({
  args: {
    cityId: v.id("cities"),
    venueId: v.id("venues"),
    title: v.string(),
    description: v.optional(v.string()),
    date: v.number(),
    endDate: v.optional(v.number()),
    startTime: v.string(),
    endTime: v.string(),
    ticketPrice: v.object({
      earlyBird: v.optional(v.number()),
      regular: v.number(),
      vip: v.optional(v.number()),
    }),
    earlyBirdStartDate: v.optional(v.number()),
    earlyBirdEndDate: v.optional(v.number()),
    regularSaleStartDate: v.number(),
    regularSaleEndDate: v.number(),
    isAcceptingApplications: v.optional(v.boolean()),
    maxAttendees: v.optional(v.number()),
    eventbriteEventId: v.optional(v.string()),
    eventbriteUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify city and venue exist
    const city = await ctx.db.get(args.cityId);
    const venue = await ctx.db.get(args.venueId);

    if (!city) throw new Error("City not found");
    if (!venue) throw new Error("Venue not found");
    if (venue.cityId !== args.cityId) {
      throw new Error("Venue does not belong to the specified city");
    }

    const now = Date.now();

    // Slug fields for SEO-friendly routing
    const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const start = new Date(args.date);
    const end = args.endDate ? new Date(args.endDate) : undefined;
    const monthNames = [
      'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'
    ];
    const year = start.getUTCFullYear();
    const month = monthNames[start.getUTCMonth()];
    const day1 = start.getUTCDate();
    const sameMonth = end && end.getUTCFullYear() === year && end.getUTCMonth() === start.getUTCMonth();
    const dateSlug = end && sameMonth ? `${month}-${day1}-${end.getUTCDate()}` : `${month}-${day1}`;
    const citySlug = slugify(city.name);

    return await ctx.db.insert("shows", {
      cityId: args.cityId,
      venueId: args.venueId,
      title: args.title,
      description: args.description,
      date: args.date,
      endDate: args.endDate,
      startTime: args.startTime,
      endTime: args.endTime,
      ticketPrice: args.ticketPrice,
      earlyBirdStartDate: args.earlyBirdStartDate,
      earlyBirdEndDate: args.earlyBirdEndDate,
      regularSaleStartDate: args.regularSaleStartDate,
      regularSaleEndDate: args.regularSaleEndDate,
      isAcceptingApplications: args.isAcceptingApplications,
      maxAttendees: args.maxAttendees,
      status: "coming_soon",
      eventbriteEventId: args.eventbriteEventId,
      eventbriteUrl: args.eventbriteUrl,
      // New slug fields
      slugYear: year,
      slugCity: citySlug,
      slugDate: dateSlug,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Get upcoming shows
export const getUpcomingShows = query({
  args: {
    limit: v.optional(v.number()),
    cityId: v.optional(v.id("cities")),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    const now = Date.now();

    let allShows;

    if (args.cityId) {
      allShows = await ctx.db
        .query("shows")
        .withIndex("by_city", (q) => q.eq("cityId", args.cityId!))
        .collect();
    } else {
      allShows = await ctx.db
        .query("shows")
        .collect();
    }

    return allShows
      .filter(show => show.date >= now)
      .sort((a, b) => a.date - b.date)
      .slice(0, limit);
  },
});

// Get past shows
export const getPastShows = query({
  args: {
    limit: v.optional(v.number()),
    cityId: v.optional(v.id("cities")),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    const now = Date.now();

    let allShows;

    if (args.cityId) {
      allShows = await ctx.db
        .query("shows")
        .withIndex("by_city", (q) => q.eq("cityId", args.cityId!))
        .collect();
    } else {
      allShows = await ctx.db
        .query("shows")
        .collect();
    }

    return allShows
      .filter(show => show.date < now)
      .sort((a, b) => b.date - a.date)
      .slice(0, limit);
  },
});

// Get show by ID
export const getShowById = query({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.showId);
  },
});

// Get show with city and venue information
export const getShowWithDetails = query({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    const show = await ctx.db.get(args.showId);
    if (!show) return null;

    const city = await ctx.db.get(show.cityId);
    const venue = await ctx.db.get(show.venueId);

    return {
      ...show,
      city,
      venue,
    };
  },
});

// Get all shows (admin function)
export const getAllShows = query({
  args: {
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
    status: v.optional(v.union(
      v.literal("coming_soon"),
      v.literal("early_bird"),
      v.literal("regular_sale"),
      v.literal("low_availability"),
      v.literal("sold_out"),
      v.literal("completed"),
      v.literal("cancelled")
    )),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;

    if (args.status) {
      return await ctx.db
        .query("shows")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .paginate({
          cursor: args.cursor || null,
          numItems: limit,
        });
    } else {
      return await ctx.db
        .query("shows")
        .order("desc")
        .paginate({
          cursor: args.cursor || null,
          numItems: limit,
        });
    }
  },
});

// Update show
export const updateShow = mutation({
  args: {
    showId: v.id("shows"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    date: v.optional(v.number()),
    endDate: v.optional(v.number()),
    startTime: v.optional(v.string()),
    endTime: v.optional(v.string()),
    ticketPrice: v.optional(v.object({
      earlyBird: v.optional(v.number()),
      regular: v.number(),
      vip: v.optional(v.number()),
    })),
    earlyBirdStartDate: v.optional(v.number()),
    earlyBirdEndDate: v.optional(v.number()),
    regularSaleStartDate: v.optional(v.number()),
    regularSaleEndDate: v.optional(v.number()),
    maxAttendees: v.optional(v.number()),
    status: v.optional(v.union(
      v.literal("coming_soon"),
      v.literal("early_bird"),
      v.literal("regular_sale"),
      v.literal("low_availability"),
      v.literal("sold_out"),
      v.literal("completed"),
      v.literal("cancelled")
    )),
    eventbriteEventId: v.optional(v.string()),
    eventbriteUrl: v.optional(v.string()),
    eventImageUrl: v.optional(v.string()),
    slugYear: v.optional(v.number()),
    slugCity: v.optional(v.string()),
    slugDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { showId, ...updates } = args;

    // Filter out undefined values
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    await ctx.db.patch(showId, {
      ...filteredUpdates,
      updatedAt: Date.now(),
    });
  },
});

// Delete show (admin function)
export const deleteShow = mutation({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.showId);
  },
});

// Get shows by date range
export const getShowsByDateRange = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
    cityId: v.optional(v.id("cities")),
  },
  handler: async (ctx, args) => {
    let allShows;

    if (args.cityId) {
      allShows = await ctx.db
        .query("shows")
        .withIndex("by_city", (q) => q.eq("cityId", args.cityId!))
        .collect();
    } else {
      allShows = await ctx.db
        .query("shows")
        .collect();
    }

    return allShows.filter(show =>
      show.date >= args.startDate && show.date <= args.endDate
    );
  },
});

// Get show by SEO slug
export const getShowBySlug = query({
  args: {
    year: v.number(),
    city: v.string(),
    dateSlug: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("shows")
      .withIndex("by_slug", (q) =>
        q.eq("slugYear", args.year).eq("slugCity", args.city).eq("slugDate", args.dateSlug)
      )
      .unique();
  },
});

// Get shows by Eventbrite event ID
export const getShowByEventbriteId = query({
  args: { eventbriteEventId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("shows")
      .withIndex("by_eventbrite_id", (q) =>
        q.eq("eventbriteEventId", args.eventbriteEventId)
      )
      .unique();
  },
});

// Get shows currently accepting applications, with city and venue details
// Includes shows explicitly accepting OR shows in cities currently accepting (upcoming only)
export const getShowsAcceptingApplicationsWithDetails = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // 1) Shows that explicitly accept applications
    const explicit = await ctx.db
      .query("shows")
      .withIndex("by_accepting_applications", (q) => q.eq("isAcceptingApplications", true))
      .collect();

    // 2) Cities accepting applications -> include their upcoming shows
    const acceptingCities = await ctx.db
      .query("cities")
      .withIndex("by_accepting_applications", (q) => q.eq("acceptingApplications", true))
      .collect();
    const acceptingCityIds = new Set(acceptingCities.map((c) => c._id));

    const cityShows = await ctx.db.query("shows").collect();
    const fromCities = cityShows.filter((s) => acceptingCityIds.has(s.cityId) && s.date >= now);

    // Deduplicate by _id
    const byId = new Map<string, Doc<"shows">>();
    for (const s of [...explicit, ...fromCities]) byId.set(String(s._id), s as Doc<"shows">);
    const combined = Array.from(byId.values()).sort((a, b) => a.date - b.date);

    // Attach city and venue
    const withDetails = await Promise.all(
      combined.map(async (show) => {
        const city = await ctx.db.get(show.cityId);
        const venue = await ctx.db.get(show.venueId);
        return { ...show, city, venue };
      })
    );

    return withDetails;
  },
});


// Get approved artists and vendors for a show (for "Featuring" section)
export const getApprovedParticipantsForShow = query({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    const artistApps = await ctx.db
      .query("artistApplications")
      .withIndex("by_show", (q) => q.eq("showId", args.showId))
      .collect();
    const vendorApps = await ctx.db
      .query("vendorApplications")
      .withIndex("by_show", (q) => q.eq("showId", args.showId))
      .collect();

    const approvedArtists = artistApps.filter((a) => a.status === "approved");
    const approvedVendors = vendorApps.filter((v) => v.status === "approved");

    // Attach basic user info for display and link
    const enrich = async (
      items: (Doc<"artistApplications"> | Doc<"vendorApplications">)[]
    ) =>
      Promise.all(
        items.map(async (item: Doc<"artistApplications"> | Doc<"vendorApplications">) => {
          const user = await ctx.db.get(item.userId);
          const artistAlias = (item as Doc<"artistApplications">).artistAlias as
            | string
            | undefined;
          const base = item as unknown as { firstName?: string; lastName?: string };
          return {
            applicationId: item._id,
            userId: item.userId,
            firstName: base.firstName ?? user?.firstName ?? '',
            lastName: base.lastName ?? user?.lastName ?? '',
            alias: artistAlias,
          };
        })
      );

    return {
      artists: await enrich(approvedArtists),
      vendors: await enrich(approvedVendors),
    };
  },
});



// List all show slugs for static generation
export const listShowSlugs = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("shows").withIndex("by_slug").collect();
    return docs
      .filter((s) => s.slugYear && s.slugCity && s.slugDate)
      .map((s) => ({ year: s.slugYear as number, city: s.slugCity as string, dateSlug: s.slugDate as string }));
  },
});
// Get shows by venue, split into past vs upcoming/ongoing
export const getShowsByVenue = query({
  args: { venueId: v.id("venues") },
  handler: async (ctx, args) => {
    const dayMs = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const shows = await ctx.db
      .query("shows")
      .withIndex("by_venue", (q) => q.eq("venueId", args.venueId))
      .collect();

    const isUpcomingOrOngoing = (s: Doc<"shows">) => ((s.endDate ?? s.date) + dayMs - 1) >= now;

    const upcomingOrOngoing = shows
      .filter(isUpcomingOrOngoing)
      .sort((a, b) => a.date - b.date);

    const past = shows
      .filter((s) => !isUpcomingOrOngoing(s))
      .sort((a, b) => b.date - a.date);

    return { upcomingOrOngoing, past } as const;
  },
});

// Featured image for a show from mediaGallery (fallback if no Eventbrite image)
export const getFeaturedImageForShow = query({
  args: { showId: v.id("shows") },
  handler: async (ctx, args) => {
    const media = await ctx.db
      .query("mediaGallery")
      .withIndex("by_show_featured", (q) => q.eq("showId", args.showId).eq("isFeatured", true))
      .collect();
    const images = media.filter((m) => m.fileType === "image");
    const sorted = images.sort((a, b) => a.displayOrder - b.displayOrder);
    return sorted[0] ?? null;
  },
});



// Get the next upcoming (or ongoing) show with city & venue details.
// A show is considered "upcoming/ongoing" if (endDate ?? date+24h) >= now.
export const getNextUpcomingShowWithDetails = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const all = await ctx.db.query("shows").collect();
    const dayMs = 24 * 60 * 60 * 1000;
    const candidates = all
      .filter((s) => ((s.endDate ?? s.date) + dayMs - 1) >= now)
      .sort((a, b) => a.date - b.date);
    const next = candidates[0];
    if (!next) return null;
    const city = await ctx.db.get(next.cityId);
    const venue = await ctx.db.get(next.venueId);
    return { ...next, city, venue } as const;
  },
});

// Distinct cities (slugCity) that have shows
export const listCitiesWithShows = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("shows").withIndex("by_slug").collect();
    const cities = Array.from(new Set(docs.map((s) => (s.slugCity as string) || ""))).filter((c) => !!c);
    return cities.sort((a, b) => a.localeCompare(b));
  },
});

// Get all shows for a given city across all years (sorted newest first)
export const getShowsByCityAllYears = query({
  args: { city: v.string() },
  handler: async (ctx, args) => {
    const docs = await ctx.db.query("shows").collect();
    const filtered = docs.filter((s) => (s.slugCity as string) === args.city);
    return filtered.sort((a, b) => b.date - a.date);
  },
});

// List distinct years that have shows (from slugYear)
export const listYears = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("shows").withIndex("by_slug").collect();
    const years = Array.from(new Set(docs.map((s) => s.slugYear as number))).filter(Boolean).sort((a, b) => b - a);
    return years;
  },
});

// Get all shows for a given year
export const getShowsByYear = query({
  args: { year: v.number() },
  handler: async (ctx, args) => {
    const docs = await ctx.db
      .query("shows")
      .withIndex("by_slug", (q) => q.eq("slugYear", args.year))
      .collect();
    return docs.sort((a, b) => a.date - b.date);
  },
});

// Get all shows for a given year and city (by slugCity)
export const getShowsByYearAndCity = query({
  args: { year: v.number(), city: v.string() },
  handler: async (ctx, args) => {
    const docs = await ctx.db
      .query("shows")
      .withIndex("by_slug", (q) => q.eq("slugYear", args.year).eq("slugCity", args.city))
      .collect();
    return docs.sort((a, b) => a.date - b.date);
  },
});

// List all shows (for /shows/all)
export const listAllShows = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("shows").collect();
    // Sort newest first
    return docs.sort((a, b) => b.date - a.date);
  },
});


// List all shows with computed primary/secondary status for UI display
export const listAllShowsWithComputedStatuses = query({
  args: {},
  handler: async (ctx) => {
    const docs = await ctx.db.query("shows").collect();
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const compute = (s: Doc<"shows">) => {
      const endsAt = (s.endDate ?? s.date) + dayMs - 1;
      const primary = endsAt >= now ? "Upcoming" : "Completed";
      let secondary: string | null = null;
      const available = (s as any).availableTickets as number | undefined;
      const soldOut = (s as any).isSoldOut as boolean | undefined;

      if (primary === "Upcoming") {
        if (soldOut) secondary = "SOLD OUT";
        else {
          const hoursUntilStart = Math.max(0, Math.floor((s.date - now) / (60 * 60 * 1000)));
          if (hoursUntilStart > 48) secondary = "Early Bird";
          else secondary = "On Sale";
        }
      } else {
        if (soldOut) secondary = "SOLD OUT";
      }

      return { ...s, _computed: { primary, secondary, availableTickets: available ?? null } };
    };

    return docs.sort((a, b) => b.date - a.date).map(compute);
  },
});
