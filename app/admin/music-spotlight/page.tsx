import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import UploadClient from "@/components/AdminUploadClient";

export default async function MusicSpotlightAdmin(props: any) {
  const searchParams = (props && typeof props.searchParams?.then === "function") ? await props.searchParams : (props?.searchParams || undefined) as any;
  const authed = (await cookies()).get("admin_ok")?.value === "1";
  if (!authed) redirect("/admin");

  let current: any = null;
  try {
    const { env } = getCloudflareContext();
    const row = await (env as any).DB.prepare(
      "SELECT id, name, city, state, blurb, video_embed_url, bg_video_r2_key, loop_start_ms, loop_end_ms, profile_url FROM music_spotlight ORDER BY updated_at DESC LIMIT 1"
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
    const video_embed_url = String(formData.get("video_embed_url") || "");
    const bg_video_r2_key = String(formData.get("bg_video_r2_key") || "");
    const loop_start_ms = Number(formData.get("loop_start_ms") || 0) || null;
    const loop_end_ms = Number(formData.get("loop_end_ms") || 0) || null;
    const profile_url = String(formData.get("profile_url") || "");
    const now = Date.now();

    await db.prepare(
      `INSERT INTO music_spotlight (id, name, city, state, blurb, video_embed_url, bg_video_r2_key, loop_start_ms, loop_end_ms, profile_url, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name, city=excluded.city, state=excluded.state, blurb=excluded.blurb,
         video_embed_url=excluded.video_embed_url, bg_video_r2_key=excluded.bg_video_r2_key,
         loop_start_ms=excluded.loop_start_ms, loop_end_ms=excluded.loop_end_ms,
         profile_url=excluded.profile_url, updated_at=excluded.updated_at`
    ).bind(name, city, state, blurb, video_embed_url, bg_video_r2_key || null, loop_start_ms, loop_end_ms, profile_url, now).run();

    redirect("/admin/music-spotlight?saved=1");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {searchParams?.saved === "1" && (
        <div className="mb-6 border-2 border-white/20 bg-black/40 p-3 text-sm">Saved successfully.</div>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">Music Spotlight</h1>
      <p className="text-white/70 text-sm mt-1">YouTube embed URL or upload a .webm background loop to R2.</p>

      {current && (
        <div className="mt-4 text-sm text-white/70">Last saved preview:
          <div className="mt-3 flex gap-3 items-center">
            {current?.bg_video_r2_key && (
              <span className="border-2 border-white/15 px-2 py-0.5">{current.bg_video_r2_key}</span>
            )}
            {current?.video_embed_url && (
              <a href={current.video_embed_url} target="_blank" rel="noopener" className="text-neon-pink underline">YouTube</a>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 border-2 border-white/15 p-4">
        <p className="text-sm text-white/70">Upload background .webm to R2, then paste the returned key into the form.</p>
        <UploadClient folder="music-spotlight" />
      </div>

      <form action={saveAction} className="mt-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input name="name" defaultValue={current?.name || ""} placeholder="Artist name" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="profile_url" defaultValue={current?.profile_url || ""} placeholder="Profile URL" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="city" defaultValue={current?.city || ""} placeholder="City" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="state" defaultValue={current?.state || ""} placeholder="State" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        </div>
        <textarea name="blurb" defaultValue={current?.blurb || ""} placeholder="Short blurb" className="w-full min-h-24 bg-black/40 border-2 border-white/15 px-3 py-2" />

        <input name="video_embed_url" defaultValue={current?.video_embed_url || ""} placeholder="YouTube embed URL (optional)" className="w-full bg-black/40 border-2 border-white/15 px-3 py-2" />
        <input name="bg_video_r2_key" defaultValue={current?.bg_video_r2_key || ""} placeholder="R2 key for background video (optional)" className="w-full bg-black/40 border-2 border-white/15 px-3 py-2" />

        <div className="grid grid-cols-2 gap-4">
          <input name="loop_start_ms" type="number" defaultValue={current?.loop_start_ms || ""} placeholder="Loop start (ms)" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
          <input name="loop_end_ms" type="number" defaultValue={current?.loop_end_ms || ""} placeholder="Loop end (ms)" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        </div>

        <button className="px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Save</button>
      </form>
    </div>
  );
}
