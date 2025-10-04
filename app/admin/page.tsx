import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { compare as bcryptCompare } from "bcrypt-ts";
import { getCloudflareContext } from "@opennextjs/cloudflare";

async function verifyPin(pin: string) {
  const { env } = getCloudflareContext();
  // 1) Prefer hash from env
  const envHash = (env as any)?.ADMIN_PIN_HASH as string | undefined;
  if (envHash && envHash.length > 0) {
    try { return await bcryptCompare(pin, envHash); } catch { /* ignore */ }
  }
  // 2) Allow plaintext ADMIN_PIN for bootstrap (optional)
  const envPlain = (env as any)?.ADMIN_PIN as string | undefined;
  if (envPlain && envPlain.length > 0) {
    return pin === envPlain;
  }
  // 3) Check D1: hashed value
  try {
    const db = (env as any).DB as any;
    // Try canonical key
    let row = await db.prepare("SELECT value FROM admin_config WHERE id=?").bind("pin_hash").first();
    let hash = (row as any)?.value ?? null;
    // Try alternative key names if missing
    if (!hash) {
      row = await db.prepare("SELECT value FROM admin_config WHERE id=?").bind("admin_pin_hash").first();
      hash = (row as any)?.value ?? null;
    }
    if (hash) {
      try { return await bcryptCompare(pin, hash); } catch { return false; }
    }
  } catch { /* ignore */ }
  return false;
}

export default async function AdminPage(props: any) {
  const searchParams = (props && typeof props.searchParams?.then === "function") ? await props.searchParams : (props?.searchParams || undefined) as any;
  const cookieStore = await cookies();
  const authed = cookieStore.get("admin_ok")?.value === "1";

  async function loginAction(formData: FormData) {
    "use server";
    const pin = String(formData.get("pin") || "").trim();
    const ok = await verifyPin(pin);
    const c = await cookies();
    if (ok) {
      c.set("admin_ok", "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: true,
        path: "/",
        maxAge: 60 * 60 * 2, // 2h
      });
      redirect("/admin");
    } else {
      c.set("admin_ok", "0", { httpOnly: true, sameSite: "lax", secure: true, path: "/" });
      redirect("/admin?error=invalid");
    }
  }

  async function logoutAction() {
    "use server";
    const c = await cookies();
    c.set("admin_ok", "", { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 0 });
    redirect("/admin");
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="border-2 border-white/15 p-6 bg-black/60">
          <h1 className="text-2xl font-semibold tracking-tight">Admin Access</h1>
          <p className="mt-2 text-white/70 text-sm">Enter your 6-digit PIN to continue.</p>
          {searchParams?.error === "invalid" && (
            <div className="mt-4 text-sm text-red-400">Invalid PIN. Please try again.</div>
          )}
          <form action={loginAction} className="mt-6 space-y-4">
            <input
              name="pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="••••••"
              className="w-full bg-black/40 border-2 border-white/15 px-3 py-2 outline-none focus:border-neon-pink"
              aria-label="Admin PIN"
              required
              minLength={4}
              maxLength={12}
            />
            <button className="w-full px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">
              Unlock
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
        <form action={logoutAction}>
          <button className="px-3 py-1.5 border-2 border-white/20 hover:border-white/40">Sign out</button>
        </form>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <a href="/admin/featured-artist" className="border-2 border-white/15 p-6 hover:border-neon-pink transition">
          <h2 className="font-semibold">Featured Artist</h2>
          <p className="text-sm text-white/70 mt-1">Manage the 3-image carousel and artist details.</p>
        </a>
        <a href="/admin/music-spotlight" className="border-2 border-white/15 p-6 hover:border-neon-pink transition">
          <h2 className="font-semibold">Music Spotlight</h2>
          <p className="text-sm text-white/70 mt-1">Manage background video or YouTube embed.</p>
        </a>
        <a href="/admin/sponsors" className="border-2 border-white/15 p-6 hover:border-neon-pink transition">
          <h2 className="font-semibold">Sponsors</h2>
          <p className="text-sm text-white/70 mt-1">Add/edit sponsor logos and links.</p>
        </a>
      </div>
    </div>
  );
}
