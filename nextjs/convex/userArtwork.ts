import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Upload user artwork
export const uploadUserArtwork = mutation({
    args: {
        userId: v.id("users"),
        title: v.string(),
        description: v.optional(v.string()),
        medium: v.optional(v.string()),
        dimensions: v.optional(v.string()),
        yearCreated: v.optional(v.number()),
        fileName: v.string(),
        filePath: v.string(),
        isPublic: v.optional(v.boolean()),
        displayOrder: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        // Get current max display order for user
        const userArtworks = await ctx.db
            .query("userArtwork")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        const maxOrder = Math.max(0, ...userArtworks.map(a => a.displayOrder));
        const displayOrder = args.displayOrder ?? (maxOrder + 1);

        return await ctx.db.insert("userArtwork", {
            userId: args.userId,
            title: args.title,
            description: args.description,
            medium: args.medium,
            dimensions: args.dimensions,
            yearCreated: args.yearCreated,
            fileName: args.fileName,
            filePath: args.filePath,
            isPublic: args.isPublic ?? true,
            displayOrder,
            uploadedAt: Date.now(),
        });
    },
});

// Get user's artwork
export const getUserArtwork = query({
    args: {
        userId: v.id("users"),
        publicOnly: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        let artworks = await ctx.db
            .query("userArtwork")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        if (args.publicOnly) {
            artworks = artworks.filter(artwork => artwork.isPublic);
        }

        // Sort by display order
        return artworks.sort((a, b) => a.displayOrder - b.displayOrder);
    },
});

// Get public artwork from all users
export const getPublicArtwork = query({
    args: {
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 50;

        return await ctx.db
            .query("userArtwork")
            .withIndex("by_public", (q) => q.eq("isPublic", true))
            .order("desc")
            .take(limit);
    },
});

// Update artwork
export const updateUserArtwork = mutation({
    args: {
        artworkId: v.id("userArtwork"),
        title: v.optional(v.string()),
        description: v.optional(v.string()),
        medium: v.optional(v.string()),
        dimensions: v.optional(v.string()),
        yearCreated: v.optional(v.number()),
        isPublic: v.optional(v.boolean()),
        displayOrder: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const { artworkId, ...updateData } = args;

        // Remove undefined values
        const cleanUpdateData = Object.fromEntries(
            Object.entries(updateData).filter(([_, value]) => value !== undefined)
        );

        return await ctx.db.patch(artworkId, cleanUpdateData);
    },
});

// Delete artwork
export const deleteUserArtwork = mutation({
    args: { artworkId: v.id("userArtwork") },
    handler: async (ctx, args) => {
        return await ctx.db.delete(args.artworkId);
    },
});

// Reorder artwork
export const reorderUserArtwork = mutation({
    args: {
        userId: v.id("users"),
        artworkOrders: v.array(v.object({
            artworkId: v.id("userArtwork"),
            displayOrder: v.number(),
        })),
    },
    handler: async (ctx, args) => {
        // Update display order for each artwork
        const updates = args.artworkOrders.map(({ artworkId, displayOrder }) =>
            ctx.db.patch(artworkId, { displayOrder })
        );

        await Promise.all(updates);
        return true;
    },
});

// Get artwork by ID
export const getArtworkById = query({
    args: { artworkId: v.id("userArtwork") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.artworkId);
    },
});

// Get artwork with user details
export const getArtworkWithUser = query({
    args: { artworkId: v.id("userArtwork") },
    handler: async (ctx, args) => {
        const artwork = await ctx.db.get(args.artworkId);
        if (!artwork) return null;

        const user = await ctx.db.get(artwork.userId);

        return {
            ...artwork,
            user,
        };
    },
});