import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import UploadClient from "@/components/AdminUploadClient";

export default async function SponsorsAdmin() {
  const authed = (await cookies()).get("admin_ok")?.value === "1";
  if (!authed) redirect("/admin");

  const { env } = getCloudflareContext();
  const db = (env as any).DB as any;
  let sponsors: any[] = [];
  try {
    const res = await db.prepare(
      "SELECT id, name, logo_url, website_url, display_order FROM sponsors ORDER BY display_order ASC, id ASC"
    ).all();
    sponsors = res?.results || [];
  } catch {}

  async function addSponsorAction(formData: FormData) {
    "use server";
    const { env } = getCloudflareContext();
    const db = (env as any).DB as any;
    const name = String(formData.get("name") || "");
    const website_url = String(formData.get("website_url") || "");
    const logo_url = String(formData.get("logo_url") || "");
    const display_order = Number(formData.get("display_order") || 0) || 0;
    const now = Date.now();

    // Compute next integer id
    let nextId = 1;
    try {
      const row = await db.prepare("SELECT MAX(id) as maxId FROM sponsors").first();
      const maxId = Number((row as any)?.maxId || 0);
      nextId = (maxId || 0) + 1;
    } catch {}

    await db.prepare(
      `INSERT INTO sponsors (id, name, logo_url, website_url, display_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(nextId, name, logo_url, website_url, display_order, now).run();

    redirect("/admin/sponsors?saved=1");
  }

  async function deleteSponsorAction(formData: FormData) {
    "use server";
    const id = Number(formData.get("id") || 0) || 0;
    const { env } = getCloudflareContext();
    const db = (env as any).DB as any;
    await db.prepare("DELETE FROM sponsors WHERE id = ?").bind(id).run();
    redirect("/admin/sponsors");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Sponsors</h1>
      <p className="text-white/70 text-sm mt-1">Upload official colored PNG logos (uniform sizing). 3 per row desktop, 1 per row mobile.</p>

      <div className="mt-6 border-2 border-white/15 p-4">
        <p className="text-sm text-white/70">Upload logo to R2, then paste the URL into the form below.</p>
        <UploadClient folder="sponsors" />
      </div>

      <form action={addSponsorAction} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input name="name" placeholder="Sponsor name" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        <input name="website_url" placeholder="Website URL" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        <input name="logo_url" placeholder="Logo image URL (R2)" className="sm:col-span-2 bg-black/40 border-2 border-white/15 px-3 py-2" />
        <input name="display_order" type="number" defaultValue={sponsors.length + 1} placeholder="Display order" className="bg-black/40 border-2 border-white/15 px-3 py-2" />
        <div className="sm:col-span-2">
          <button className="px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Add Sponsor</button>
        </div>
      </form>

      {sponsors.length > 0 && (
        <div className="mt-10">
          <h2 className="font-semibold">Existing Sponsors</h2>
          <ul className="mt-4 space-y-3">
            {sponsors.map((s) => (
              <li key={s.id} className="flex items-center justify-between border-2 border-white/15 p-3">
                <div className="min-w-0">
                  <div className="truncate"><span className="text-white/80">{s.display_order}.</span> {s.name}</div>
                  <div className="text-xs text-white/60 truncate">{s.website_url}</div>
                  <div className="text-xs text-white/60 truncate">{s.logo_url}</div>
                </div>
                <form action={deleteSponsorAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="px-2 py-1 border-2 border-white/20 hover:border-white/40 text-sm">Delete</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

