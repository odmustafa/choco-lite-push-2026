import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { getCloudflareContext } from "@opennextjs/cloudflare";

async function verifyPin(pin: string) {
  const { env } = getCloudflareContext();
  // Prefer env var override if present
  const envHash = (env as any)?.ADMIN_PIN_HASH as string | undefined;
  let hash: string | null = envHash ?? null;
  if (!hash) {
    const db = (env as any).DB as any;
    const row = await db
      .prepare("SELECT value FROM admin_config WHERE id=?")
      .bind("pin_hash")
      .first();
    hash = (row as any)?.value ?? null;
  }
  if (!hash) return false;
  return bcrypt.compare(pin, hash);
}

export default async function AdminPage() {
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
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <a href="/admin/featured-artist" className="border-2 border-white/15 p-6 hover:border-neon-pink transition">
          <h2 className="font-semibold">Featured Artist</h2>
          <p className="text-sm text-white/70 mt-1">Manage the 3-image carousel and artist details.</p>
        </a>
        <a href="/admin/music-spotlight" className="border-2 border-white/15 p-6 hover:border-neon-pink transition">
          <h2 className="font-semibold">Music Spotlight</h2>
          <p className="text-sm text-white/70 mt-1">Manage background video or YouTube embed.</p>
        </a>
      </div>
    </div>
  );
}
