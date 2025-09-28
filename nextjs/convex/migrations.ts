/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { api as generatedApi } from "./_generated/api";
const apiAny: any = generatedApi as any;

const CONVEX_URL_PATTERN = /https?:\/\/[^/]+\/api\/storage\/([a-z0-9]+)/i;

function extractStorageId(url: string): string | null {
  const m = CONVEX_URL_PATTERN.exec(url);
  return m ? m[1] : null;
}

// --- Queries to locate legacy convex.cloud image references ---
export const findUsersWithConvexProfileImage = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    return users
      .filter((u: any) => typeof u.profileImage === "string" && CONVEX_URL_PATTERN.test(u.profileImage))
      .map((u: any) => ({ _id: u._id, profileImage: u.profileImage as string }));
  },
});

export const findPublicProfilesWithConvexLinks = query({
  args: {},
  handler: async (ctx) => {
    const profs = await ctx.db.query("publicProfiles").collect();
    return profs
      .map((p: any) => {
        const galleryConvex = (Array.isArray(p.gallery) ? p.gallery : []).filter((s: any) => typeof s === "string" && CONVEX_URL_PATTERN.test(s));
        const avatarConvex = typeof p.avatarUrl === "string" && CONVEX_URL_PATTERN.test(p.avatarUrl) ? p.avatarUrl : null;
        const coverConvex = typeof p.coverUrl === "string" && CONVEX_URL_PATTERN.test(p.coverUrl) ? p.coverUrl : null;
        if (galleryConvex.length === 0 && !avatarConvex && !coverConvex) return null;
        return { _id: p._id, avatarUrl: avatarConvex, coverUrl: coverConvex, gallery: galleryConvex };
      })
      .filter(Boolean);
  },
});

export const findUserArtworkWithConvexPaths = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("userArtwork").collect();
    return items
      .filter((a: any) => typeof a.filePath === "string" && CONVEX_URL_PATTERN.test(a.filePath))
      .map((a: any) => ({ _id: a._id, filePath: a.filePath as string }));
  },
});

export const findApplicationPhotosWithConvexPaths = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("applicationPhotos").collect();
    return items
      .filter((a: any) => typeof a.filePath === "string" && CONVEX_URL_PATTERN.test(a.filePath))
      .map((a: any) => ({ _id: a._id, filePath: a.filePath as string }));
  },
});

// --- Mutation to apply a specific replacement (single-field or in-array) ---
export const applyImageRefUpdate = mutation({
  args: {
    collection: v.union(
      v.literal("users"),
      v.literal("publicProfiles"),
      v.literal("userArtwork"),
      v.literal("applicationPhotos"),
    ),
    id: v.id("users") as any, // we'll cast per collection inside handler
    field: v.string(),
    oldUrl: v.string(),
    newUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const { collection, field, oldUrl, newUrl } = args as any;

    // Coerce id type by collection
    const id = args.id as any;
    const doc = await ctx.db.get(id);
    if (!doc) return { ok: false } as const;
    const d: any = doc as any;

    if (field === "gallery") {
      const gallery = Array.isArray(d.gallery) ? d.gallery.slice() : [];
      const idx = gallery.findIndex((s: string) => s === oldUrl);
      if (idx >= 0) {
        gallery[idx] = newUrl;
        await ctx.db.patch(id, { gallery });
      }
      return { ok: true } as const;
    }

    if (d[field] === oldUrl) {
      await ctx.db.patch(id, { [field]: newUrl } as any);
      return { ok: true } as const;
    }

    return { ok: false } as const;
  }
});

// --- Orchestrating action ---
export const migrateConvexImagesToR2 = action({
  args: {
    siteOrigin: v.string(), // e.g. https://yourdomain.com or http://localhost:3000
    uploadToken: v.optional(v.string()), // internal bearer for Next API bypass
  },
  handler: async (ctx, args) => {
    // Ensure admin
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    const user = await ctx.runQuery(apiAny.users.getUserByClerkId, { clerkId: identity.subject });
    if (!user || user.role !== "admin") throw new Error("Forbidden");

    const siteOrigin = args.siteOrigin.replace(/\/$/, "");

    const uploadViaNextApi = async (arrayBuffer: ArrayBuffer, fileName: string, folder: string, contentType: string | null) => {
      const form = new FormData();
      const blob = new Blob([arrayBuffer], { type: contentType || "application/octet-stream" });
      form.append("file", blob, fileName);
      form.append("folder", folder);
      form.append("cachePublic", "true");
      const headers: Record<string, string> = {};
      if (args.uploadToken) headers["authorization"] = `Bearer ${args.uploadToken}`;
      const res = await fetch(`${siteOrigin}/api/r2/upload`, { method: "POST", body: form, headers });
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      return await res.json() as { objectKey: string; publicUrl?: string };
    };

    const results: any[] = [];

    // Helper to migrate a single convex-url -> R2 public URL
    const migrateOne = async (convexUrl: string, folder: string) => {
      const sid = extractStorageId(convexUrl);
      if (!sid) throw new Error(`Could not extract storage id from ${convexUrl}`);
      const signed = await ctx.runMutation(apiAny.files.getFileUrl as any, { storageId: sid as any });
      if (!signed) throw new Error(`getFileUrl failed for ${sid}`);
      const resp = await fetch(signed);
      if (!resp.ok) throw new Error(`Fetch storage failed ${resp.status}`);
      const ct = resp.headers.get("content-type");
      const buf = await resp.arrayBuffer();
      const ext = ct?.includes("png") ? "png" : ct?.includes("webp") ? "webp" : "jpg";
      const name = `migr_${sid}.${ext}`;
      const uploaded = await uploadViaNextApi(buf, name, folder, ct);
      if (!uploaded.publicUrl) throw new Error("No publicUrl from upload");
      return uploaded.publicUrl;
    };

    // USERS.profileImage
    const users = await ctx.runQuery(apiAny.migrations.findUsersWithConvexProfileImage, {});
    for (const u of users) {
      try {
        const newUrl = await migrateOne(u.profileImage, "profiles/avatars");
        await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "users", id: u._id, field: "profileImage", oldUrl: u.profileImage, newUrl });
        results.push({ type: "users.profileImage", id: u._id, ok: true });
      } catch (e: any) {
        results.push({ type: "users.profileImage", id: u._id, ok: false, error: e?.message });
      }
    }

    // PUBLIC PROFILES avatar/cover/gallery
    const profs = await ctx.runQuery(apiAny.migrations.findPublicProfilesWithConvexLinks, {});
    for (const p of profs as any[]) {
      if (p.avatarUrl) {
        try {
          const newUrl = await migrateOne(p.avatarUrl, "profiles/avatars");
          await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "publicProfiles", id: p._id, field: "avatarUrl", oldUrl: p.avatarUrl, newUrl });
          results.push({ type: "publicProfiles.avatarUrl", id: p._id, ok: true });
        } catch (e: any) { results.push({ type: "publicProfiles.avatarUrl", id: p._id, ok: false, error: e?.message }); }
      }
      if (p.coverUrl) {
        try {
          const newUrl = await migrateOne(p.coverUrl, "profiles/covers");
          await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "publicProfiles", id: p._id, field: "coverUrl", oldUrl: p.coverUrl, newUrl });
          results.push({ type: "publicProfiles.coverUrl", id: p._id, ok: true });
        } catch (e: any) { results.push({ type: "publicProfiles.coverUrl", id: p._id, ok: false, error: e?.message }); }
      }
      for (const g of (p.gallery ?? []) as string[]) {
        try {
          const newUrl = await migrateOne(g, "profiles/gallery");
          await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "publicProfiles", id: p._id, field: "gallery", oldUrl: g, newUrl });
          results.push({ type: "publicProfiles.gallery", id: p._id, ok: true });
        } catch (e: any) { results.push({ type: "publicProfiles.gallery", id: p._id, ok: false, error: e?.message }); }
      }
    }

    // USER ARTWORK
    const arts = await ctx.runQuery(apiAny.migrations.findUserArtworkWithConvexPaths, {});
    for (const a of arts) {
      try {
        const newUrl = await migrateOne(a.filePath, "user-artwork");
        await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "userArtwork", id: a._id, field: "filePath", oldUrl: a.filePath, newUrl });
        results.push({ type: "userArtwork.filePath", id: a._id, ok: true });
      } catch (e: any) { results.push({ type: "userArtwork.filePath", id: a._id, ok: false, error: e?.message }); }
    }

    // APPLICATION PHOTOS
    const apps = await ctx.runQuery(apiAny.migrations.findApplicationPhotosWithConvexPaths, {});
    for (const a of apps) {
      try {
        const newUrl = await migrateOne(a.filePath, "application-photos");
        await ctx.runMutation(apiAny.migrations.applyImageRefUpdate as any, { collection: "applicationPhotos", id: a._id, field: "filePath", oldUrl: a.filePath, newUrl });
        results.push({ type: "applicationPhotos.filePath", id: a._id, ok: true });
      } catch (e: any) { results.push({ type: "applicationPhotos.filePath", id: a._id, ok: false, error: e?.message }); }
    }

    const summary = {
      total: results.length,
      ok: results.filter(r => r.ok).length,
      failed: results.filter(r => !r.ok).length,
    };

    return { summary, results } as const;
  },
});
