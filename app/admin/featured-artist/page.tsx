import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export default async function FeaturedArtistAdmin(props: any) {
  const searchParams = (props && typeof props.searchParams?.then === "function") ? await props.searchParams : (props?.searchParams || undefined) as any;
  const authed = (await cookies()).get("admin_ok")?.value === "1";
  if (!authed) redirect("/admin");

  // Load current
  let current: any = null;
  try {
    const { env } = getCloudflareContext();
    const row = await (env as any).DB.prepare(
      "SELECT id, name, city, state, blurb, headshot_url, gallery_urls, profile_url FROM featured_artist ORDER BY updated_at DESC LIMIT 1"
    ).first();
    current = row || null;
  } catch { }

  async function saveAction(formData: FormData) {
    "use server";
    const { env } = getCloudflareContext();
    const db = (env as any).DB as any;
    const name = String(formData.get("name") || "");
    const city = String(formData.get("city") || "");
    const state = String(formData.get("state") || "");
    const blurb = String(formData.get("blurb") || "");
    const headshot_url = String(formData.get("headshot_url") || "");
    const gallery_urls_raw = String(formData.get("gallery_urls") || "");
    const profile_url = String(formData.get("profile_url") || "");
    const now = Date.now();

    // Validate gallery_urls JSON (<=3 strings)
    let gallery_urls = "[]";
    try {
      const arr = JSON.parse(gallery_urls_raw);
      if (Array.isArray(arr)) {
        const list = arr.filter((x: any) => typeof x === "string").slice(0, 3);
        gallery_urls = JSON.stringify(list);
      }
    } catch {
      gallery_urls = "[]";
    }

    // Upsert one row (keep latest)
    await db.prepare(
      `INSERT INTO featured_artist (id, name, city, state, blurb, headshot_url, gallery_urls, profile_url, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name, city=excluded.city, state=excluded.state, blurb=excluded.blurb,
         headshot_url=excluded.headshot_url, gallery_urls=excluded.gallery_urls,
         profile_url=excluded.profile_url, updated_at=excluded.updated_at`
    ).bind(name, city, state, blurb, headshot_url, gallery_urls, profile_url, now).run();

    redirect("/admin/featured-artist?saved=1");
  }

  // Saved flash
  const saved = typeof (await import("next/headers")).headers === "function" ? null : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Featured Artist</h1>
      <p className="text-white/70 text-sm mt-1">Manage the homepage Featured Artist carousel (3 images max) and details.</p>

      {current && (
        <div className="mt-4 text-sm text-white/70">Last saved preview:
          <div className="mt-3 flex gap-3 items-center">
            {current?.headshot_url && (
              <img src={current.headshot_url} alt="headshot" className="h-16 w-16 object-cover border-2 border-white/15" />
            )}
            {(() => { try { const arr = JSON.parse(current?.gallery_urls || "[]"); if (Array.isArray(arr)) return arr.slice(0, 3).map((u: string, i: number) => (<img key={i} src={u} alt="g" className="h-16 w-24 object-cover border-2 border-white/15" />)); } catch { } return null; })()}
          </div>
        </div>
      )}

      {/* Client uploader with copyable URL */}
      <UploadClient folder="featured-artist" />

      {searchParams?.saved === "1" && (
        <div className="mt-6 border-2 border-white/20 bg-black/40 p-3 text-sm">Saved successfully.</div>
      )}
      <form action={saveAction} className="mt-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input name="name" defaultValue={current?.name || ""} placeholder="Artist name" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="profile_url" defaultValue={current?.profile_url || ""} placeholder="Profile URL" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="city" defaultValue={current?.city || ""} placeholder="City" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="state" defaultValue={current?.state || ""} placeholder="State" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        </div>
        <textarea name="blurb" defaultValue={current?.blurb || ""} placeholder="Short blurb" className="w-full min-h-24 bg-black/40 border-2 border-white/15 px-3 py-2" />

        <div className="grid grid-cols-1 gap-4">
          <input name="headshot_url" defaultValue={current?.headshot_url || ""} placeholder="Headshot URL" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="gallery_urls" defaultValue={current?.gallery_urls || ""} placeholder='Gallery URLs JSON ["url1","url2","url3"]' className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <p className="text-xs text-white/60">Enter a JSON array of up to 3 image URLs. Example: ["https://.../1.jpg","https://.../2.jpg"]</p>
        </div>

        <button className="px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Save</button>
      </form>
    </div>
  );
}

import UploadClient from "@/components/AdminUploadClient";
