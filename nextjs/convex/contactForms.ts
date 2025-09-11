import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

// Submit contact form
export const submitContactForm = mutation({
    args: {
        userId: v.optional(v.id("users")), // Optional - can be submitted by non-logged-in users
        name: v.string(),
        email: v.string(),
        subject: v.string(),
        message: v.string(),
        ipAddress: v.optional(v.string()),
        userAgent: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        return await ctx.db.insert("contactForms", {
            userId: args.userId,
            name: args.name,
            email: args.email,
            subject: args.subject,
            message: args.message,
            ipAddress: args.ipAddress,
            userAgent: args.userAgent,
            status: "new",
            submittedAt: now,
        });
    },
});

// Get all contact submissions (admin only)
export const getAllContactSubmissions = query({
    args: {
        limit: v.optional(v.number()),
        status: v.optional(v.union(
            v.literal("new"),
            v.literal("read"),
            v.literal("responded")
        )),
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 100;

        return args.status
            ? await ctx.db
                .query("contactForms")
                .withIndex("by_status", (q) => q.eq("status", args.status!))
                .order("desc")
                .take(limit)
            : await ctx.db
                .query("contactForms")
                .order("desc")
                .take(limit);
    },
});

// Get contact submissions by user
export const getContactSubmissionsByUser = query({
    args: {
        userId: v.id("users"),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 50;

        return await ctx.db
            .query("contactForms")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(limit);
    },
});

// Update contact submission status
export const updateContactStatus = mutation({
    args: {
        id: v.id("contactForms"),
        status: v.union(
            v.literal("new"),
            v.literal("read"),
            v.literal("responded")
        ),
        respondedBy: v.optional(v.id("users")),
    },
    handler: async (ctx, args) => {
        const updateData: {
            status: "new" | "read" | "responded";
            respondedAt?: number;
            respondedBy?: Id<"users">;
        } = {
            status: args.status,
        };

        if (args.status === "responded") {
            updateData.respondedAt = Date.now();
            updateData.respondedBy = args.respondedBy;
        }

        return await ctx.db.patch(args.id, updateData);
    },
});

// Get contact submission by ID
export const getContactSubmissionById = query({
    args: { id: v.id("contactForms") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

// Get contact submission with user details
export const getContactSubmissionWithDetails = query({
    args: { id: v.id("contactForms") },
    handler: async (ctx, args) => {
        const submission = await ctx.db.get(args.id);
        if (!submission) return null;

        let user = null;
        let respondedByUser = null;

        if (submission.userId) {
            user = await ctx.db.get(submission.userId);
        }

        if (submission.respondedBy) {
            respondedByUser = await ctx.db.get(submission.respondedBy);
        }

        return {
            ...submission,
            user,
            respondedByUser,
        };
    },
});

// Get unread contact submissions count
export const getUnreadContactCount = query({
    args: {},
    handler: async (ctx) => {
        const unreadSubmissions = await ctx.db
            .query("contactForms")
            .withIndex("by_status", (q) => q.eq("status", "new"))
            .collect();

        return unreadSubmissions.length;
    },
});

// Delete contact submission (admin only)
export const deleteContactSubmission = mutation({
    args: { id: v.id("contactForms") },
    handler: async (ctx, args) => {
        return await ctx.db.delete(args.id);
    },
});