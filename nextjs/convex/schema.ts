import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Core user profiles and authentication
    users: defineTable({
        // Clerk integration
        clerkId: v.string(), // Clerk user ID for authentication
        email: v.string(),

        // Basic profile information
        firstName: v.string(),
        lastName: v.string(),
        fullName: v.optional(v.string()), // Computed from firstName + lastName
        phone: v.optional(v.string()),
        bio: v.optional(v.string()),
        location: v.optional(v.string()),

        // User role and status
        role: v.union(
            v.literal("user"),
            v.literal("attendee"),
            v.literal("artist"),
            v.literal("vendor"),
            v.literal("crew"),
            v.literal("admin"),
            v.literal("staff")
        ),

        // Profile settings
        profileImage: v.optional(v.string()), // URL to profile image
        isActive: v.boolean(),

        // Metadata
        createdAt: v.number(),
        updatedAt: v.number(),

        // Show attendance tracking
        attendedShows: v.optional(v.array(v.id("shows"))),
    })
        .index("by_clerk_id", ["clerkId"])
        .index("by_email", ["email"])
        .index("by_role", ["role"])
        .index("by_created_at", ["createdAt"]),


    // Public-facing user profiles (artists/vendors)
    publicProfiles: defineTable({
        userId: v.id("users"),
        role: v.union(v.literal("artist"), v.literal("vendor")),
        usernameSlug: v.string(), // unique per role
        displayName: v.optional(v.string()),
        bio: v.optional(v.string()),
        avatarUrl: v.optional(v.string()),
        coverUrl: v.optional(v.string()),
        locationCityId: v.optional(v.id("cities")),
        links: v.optional(v.object({
            website: v.optional(v.string()),
            instagram: v.optional(v.string()),
            facebook: v.optional(v.string()),
            twitter: v.optional(v.string()),
            youtube: v.optional(v.string()),
            tiktok: v.optional(v.string()),
        })),
        gallery: v.optional(v.array(v.string())),
        isPublic: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_role", ["role"])
        .index("by_slug", ["role", "usernameSlug"]),

    // Cities where shows are held
    cities: defineTable({
        name: v.string(),
        state: v.string(),
        country: v.string(),
        showsPerYear: v.number(),
        isActive: v.boolean(),
        addedDate: v.number(),

        // Application management
        acceptingApplications: v.optional(v.boolean()), // Controls if city appears on apply page

        // Metadata for admin management
        notes: v.optional(v.string()),
    })
        .index("by_name_state", ["name", "state"])
        .index("by_active", ["isActive"])
        .index("by_shows_per_year", ["showsPerYear"])
        .index("by_accepting_applications", ["acceptingApplications"]),

    // Venues within cities
    venues: defineTable({
        cityId: v.id("cities"),
        name: v.string(),
        address: v.string(),
        capacity: v.optional(v.number()),

        // Contact information
        contactPerson: v.optional(v.string()),
        contactEmail: v.optional(v.string()),
        contactPhone: v.optional(v.string()),

        // Venue details
        notes: v.optional(v.string()),
        isActive: v.boolean(),

        // Parking options (multi-select)
        parkingOptions: v.optional(v.array(v.union(
            v.literal("free"),
            v.literal("paid"),
            v.literal("lot"),
            v.literal("street"),
            v.literal("valet"),
            v.literal("rideshare_area")
        ))),
    })
        .index("by_city", ["cityId"])
        .index("by_active", ["isActive"])
        .index("by_name", ["name"]),

    // Shows/Events
    shows: defineTable({
        cityId: v.id("cities"),
        venueId: v.id("venues"),

        // Basic show information
        title: v.string(),
        description: v.optional(v.string()),

        // Date and time
        date: v.number(), // Unix timestamp for the start date
        endDate: v.optional(v.number()), // Unix timestamp for the end date (optional, for multi-day shows)
        startTime: v.string(), // Time in HH:MM format
        endTime: v.string(), // Time in HH:MM format

        // Ticket information
        ticketPrice: v.object({
            earlyBird: v.optional(v.number()),
            regular: v.number(),
            vip: v.optional(v.number()),
        }),

        // Ticket sale dates
        earlyBirdStartDate: v.optional(v.number()),
        earlyBirdEndDate: v.optional(v.number()),
        regularSaleStartDate: v.number(),
        regularSaleEndDate: v.number(),

        // Show management
        isAcceptingApplications: v.optional(v.boolean()), // Whether applications are currently open for this show
        maxAttendees: v.optional(v.number()),
        status: v.union(
            v.literal("coming_soon"),
            v.literal("early_bird"),
            v.literal("regular_sale"),
            v.literal("low_availability"),
            v.literal("sold_out"),
            v.literal("completed"),
            v.literal("cancelled")
        ),

        // Eventbrite integration
        eventbriteEventId: v.optional(v.string()),
        eventbriteUrl: v.optional(v.string()),
        eventImageUrl: v.optional(v.string()),

        // Live ticket availability snapshot (from Eventbrite)
        availableTickets: v.optional(v.number()),
        isSoldOut: v.optional(v.boolean()),
        ticketsLastCheckedAt: v.optional(v.number()),


        // Slug routing
        slugYear: v.optional(v.number()),
        slugCity: v.optional(v.string()),
        slugDate: v.optional(v.string()),

        // Metadata
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_city", ["cityId"])
        .index("by_venue", ["venueId"])
        .index("by_date", ["date"])
        .index("by_status", ["status"])
        .index("by_eventbrite_id", ["eventbriteEventId"])
        .index("by_accepting_applications", ["isAcceptingApplications"])
        .index("by_slug", ["slugYear", "slugCity", "slugDate"]),

    // Admin users with special permissions
    adminUsers: defineTable({
        userId: v.id("users"),
        adminLevel: v.union(
            v.literal("staff"),
            v.literal("admin"),
            v.literal("super_admin")
        ),

        // Permissions (JSON-like object for flexibility)
        permissions: v.object({
            canManageUsers: v.boolean(),
            canManageShows: v.boolean(),
            canManageApplications: v.boolean(),
            canManageContent: v.boolean(),
            canViewAnalytics: v.boolean(),
            canManageSettings: v.boolean(),
        }),

        // Admin metadata
        createdAt: v.number(),
        createdBy: v.id("users"), // Which admin created this admin user
        isActive: v.boolean(),
    })
        .index("by_user", ["userId"])
        .index("by_admin_level", ["adminLevel"])
        .index("by_active", ["isActive"])
        .index("by_created_by", ["createdBy"]),

    // Artist applications for shows
    artistApplications: defineTable({
        userId: v.id("users"),
        showId: v.id("shows"),

        // Applicant snapshot (prefilled from profile but editable per application)
        firstName: v.optional(v.string()),
        lastName: v.optional(v.string()),
        email: v.optional(v.string()),
        location: v.optional(v.string()),
        artistAlias: v.optional(v.string()),
        hasParticipatedBefore: v.optional(v.boolean()),

        // Application content
        artistStatement: v.string(),
        medium: v.string(),
        experienceLevel: v.union(
            v.literal("beginner"),
            v.literal("intermediate"),
            v.literal("advanced"),
            v.literal("professional")
        ),
        specialRequirements: v.optional(v.string()),

        // Application status and review
        status: v.union(
            v.literal("pending"),
            v.literal("under_review"),
            v.literal("approved"),
            v.literal("rejected"),
            v.literal("waitlisted")
        ),

        // Review information
        submittedAt: v.number(),
        reviewedAt: v.optional(v.number()),
        reviewedBy: v.optional(v.id("users")),
        adminNotes: v.optional(v.string()),

        // Show participation (if approved)
        boothNumber: v.optional(v.string()),
        setupNotes: v.optional(v.string()),
        checkedIn: v.optional(v.boolean()),
        checkInTime: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_show", ["showId"])
        .index("by_status", ["status"])
        .index("by_submitted_at", ["submittedAt"])
        .index("by_user_show", ["userId", "showId"]),

    // Vendor applications for shows
    vendorApplications: defineTable({
        userId: v.id("users"),
        showId: v.id("shows"),

        // Applicant contact snapshot
        firstName: v.optional(v.string()),
        lastName: v.optional(v.string()),
        email: v.optional(v.string()),
        location: v.optional(v.string()),
        hasParticipatedBefore: v.optional(v.boolean()),

        // Business information
        businessName: v.string(),
        productDescription: v.string(),
        boothSizeNeeded: v.union(
            v.literal("small"),
            v.literal("medium"),
            v.literal("large"),
            v.literal("custom")
        ),
        electricalNeeded: v.boolean(),
        specialRequirements: v.optional(v.string()),

        // Application status and review
        status: v.union(
            v.literal("pending"),
            v.literal("under_review"),
            v.literal("approved"),
            v.literal("rejected"),
            v.literal("waitlisted")
        ),

        // Review information
        submittedAt: v.number(),
        reviewedAt: v.optional(v.number()),
        reviewedBy: v.optional(v.id("users")),
        adminNotes: v.optional(v.string()),

        // Show participation (if approved)
        boothNumber: v.optional(v.string()),
        setupNotes: v.optional(v.string()),
        checkedIn: v.optional(v.boolean()),
        checkInTime: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_show", ["showId"])
        .index("by_status", ["status"])
        .index("by_submitted_at", ["submittedAt"])
        .index("by_user_show", ["userId", "showId"]),

    // Photos uploaded with artist applications
    applicationPhotos: defineTable({
        artistApplicationId: v.id("artistApplications"),

        // File information
        fileName: v.string(),
        filePath: v.string(), // S3 path or URL
        fileSize: v.number(),
        mimeType: v.string(),

        // Photo details
        caption: v.optional(v.string()),
        uploadOrder: v.number(), // Order in which photos were uploaded (1, 2, 3)

        // Metadata
        uploadedAt: v.number(),

        // Image processing (for future use)
        thumbnailPath: v.optional(v.string()),
        isProcessed: v.optional(v.boolean()),
    })
        .index("by_application", ["artistApplicationId"])
        .index("by_upload_order", ["artistApplicationId", "uploadOrder"])
        .index("by_uploaded_at", ["uploadedAt"]),

    // Contact form submissions
    contactForms: defineTable({
        userId: v.optional(v.id("users")), // Optional - can be submitted by non-logged-in users
        name: v.string(),
        email: v.string(),
        subject: v.string(),
        message: v.string(),
        ipAddress: v.optional(v.string()),
        userAgent: v.optional(v.string()),
        status: v.union(
            v.literal("new"),
            v.literal("read"),
            v.literal("responded")
        ),
        respondedAt: v.optional(v.number()),
        respondedBy: v.optional(v.id("users")),
        submittedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_status", ["status"])
        .index("by_submitted_at", ["submittedAt"])
        .index("by_email", ["email"]),

    // Show participants (artists, vendors, crew who participated)
    showParticipants: defineTable({
        showId: v.id("shows"),
        userId: v.id("users"),
        participantType: v.union(
            v.literal("artist"),
            v.literal("vendor"),
            v.literal("crew"),
            v.literal("staff")
        ),
        boothNumber: v.optional(v.string()),
        setupNotes: v.optional(v.string()),
        checkedIn: v.optional(v.boolean()),
        checkInTime: v.optional(v.number()),
        addedAt: v.number(),
    })
        .index("by_show", ["showId"])
        .index("by_user", ["userId"])
        .index("by_show_user", ["showId", "userId"])
        .index("by_participant_type", ["participantType"])
        .index("by_checked_in", ["checkedIn"]),

    // User badges earned from participating in shows
    userBadges: defineTable({
        userId: v.id("users"),
        showId: v.id("shows"),
        badgeType: v.union(
            v.literal("attendee"),
            v.literal("artist"),
            v.literal("vendor"),
            v.literal("crew"),
            v.literal("staff")
        ),
        earnedAt: v.number(),
        isVisible: v.boolean(),
    })
        .index("by_user", ["userId"])
        .index("by_show", ["showId"])
        .index("by_user_show", ["userId", "showId"])
        .index("by_badge_type", ["badgeType"])
        .index("by_earned_at", ["earnedAt"]),

    // User artwork uploaded to profiles
    userArtwork: defineTable({
        userId: v.id("users"),
        title: v.string(),
        description: v.optional(v.string()),
        medium: v.optional(v.string()),
        dimensions: v.optional(v.string()),
        yearCreated: v.optional(v.number()),
        fileName: v.string(),
        filePath: v.string(),
        isPublic: v.boolean(),
        displayOrder: v.number(),
        uploadedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_public", ["isPublic"])
        .index("by_user_public", ["userId", "isPublic"])
        .index("by_display_order", ["userId", "displayOrder"])
        .index("by_uploaded_at", ["uploadedAt"]),

    // Media gallery for shows (photos/videos)
    mediaGallery: defineTable({
        showId: v.id("shows"),
        fileName: v.string(),
        filePath: v.string(),
        fileType: v.union(
            v.literal("image"),
            v.literal("video")
        ),
        fileSize: v.number(),
        caption: v.optional(v.string()),
        photographer: v.optional(v.string()),
        isFeatured: v.boolean(),
        displayOrder: v.number(),
        uploadedAt: v.number(),
        uploadedBy: v.id("users"),
    })
        .index("by_show", ["showId"])
        .index("by_featured", ["isFeatured"])
        .index("by_show_featured", ["showId", "isFeatured"])
        .index("by_display_order", ["showId", "displayOrder"])
        .index("by_uploaded_by", ["uploadedBy"])
        .index("by_uploaded_at", ["uploadedAt"]),

    // Products for artist/vendor e-commerce
    products: defineTable({
        userId: v.id("users"),
        name: v.string(),
        description: v.string(),
        price: v.number(),
        category: v.string(),
        stockQuantity: v.number(),
        imagePath: v.optional(v.string()),
        isActive: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_active", ["isActive"])
        .index("by_user_active", ["userId", "isActive"])
        .index("by_category", ["category"])
        .index("by_created_at", ["createdAt"]),

    // Application notification signups
    applicationNotifications: defineTable({
        email: v.string(),
        cityId: v.id("cities"),
        artist: v.boolean(),
        vendor: v.boolean(),
        submittedAt: v.number(),
        notified: v.optional(v.boolean()), // Track if notification was sent
        notifiedAt: v.optional(v.number()),
    })
        .index("by_email", ["email"])
        .index("by_city", ["cityId"])
        .index("by_email_city", ["email", "cityId"])
        .index("by_notified", ["notified"])
        .index("by_submitted_at", ["submittedAt"]),

    // User-level Eventbrite OAuth links
    eventbriteAccounts: defineTable({
        userId: v.id("users"),
        accessToken: v.string(),
        refreshToken: v.optional(v.string()),
        expiresAt: v.optional(v.number()),
        scope: v.optional(v.string()),
        eventbriteUserId: v.optional(v.string()),
        eventbriteEmail: v.optional(v.string()),
        eventbriteName: v.optional(v.string()),
        connectedAt: v.number(),
        updatedAt: v.number(),
        lastSyncAt: v.optional(v.number()),
        ordersCount: v.optional(v.number()),
    })
        .index("by_user", ["userId"]),

    // Homepage Featured Artist Spotlight (single document)
    siteSpotlight: defineTable({
        name: v.string(),
        city: v.string(),
        state: v.string(),
        blurb: v.string(),
        headshotUrl: v.string(),
        galleryUrls: v.array(v.string()),
        profileUrl: v.string(),
        updatedAt: v.number(),
        updatedBy: v.optional(v.id("users")),
    }),

    // Homepage Music Spotlight (single document)
    siteMusicSpotlight: defineTable({
        name: v.string(),
        city: v.string(),
        state: v.string(),
        blurb: v.string(),
        youtubeEmbedUrl: v.string(),
        profileUrl: v.string(),
        updatedAt: v.number(),
        updatedBy: v.optional(v.id("users")),
    }),

    // Integration settings and secrets (admin-managed)
    integrationSettings: defineTable({
        key: v.string(), // e.g., "eventbrite.token", "eventbrite.organizationId"
        value: v.string(), // stored securely (never returned to clients)
        createdAt: v.number(),
        updatedAt: v.number(),
        updatedBy: v.id("users"),
    })
        .index("by_key", ["key"]),


    // Witty banter message pools for error screens
    wittyMessages: defineTable({
        errorType: v.string(), // e.g., "global", "not_found", "server_error"
        message: v.string(),
        isActive: v.boolean(),
        createdAt: v.number(),
        createdBy: v.id("users"),
    })
        .index("by_type", ["errorType"])
        .index("by_active", ["isActive"]),

    // Drafts (Option A): separate tables to allow partial, flexible data
    artistApplicationDrafts: defineTable({
        userId: v.id("users"),
        showId: v.optional(v.id("shows")),
        draftData: v.any(), // store current form state (partial allowed)
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_show", ["userId", "showId"]),

    vendorApplicationDrafts: defineTable({
        userId: v.id("users"),
        showId: v.optional(v.id("shows")),
        draftData: v.any(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_show", ["userId", "showId"]),

});