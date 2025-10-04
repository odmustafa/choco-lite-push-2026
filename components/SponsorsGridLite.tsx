import Image from "next/image";
import Link from "next/link";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import Reveal from "@/components/ScrollReveal";

export default async function SponsorsGridLite() {
  try {
    const { env } = getCloudflareContext();
    const rows: any[] = await (env as any).DB.prepare(
      "SELECT id, name, logo_url, website_url, display_order FROM sponsors ORDER BY display_order ASC, id ASC"
    ).all().then((r: any) => r?.results || []);
    if (!rows || rows.length === 0) return null;

    return (
      <section id="sponsors" className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <Reveal>
          <h2 className="text-xl font-semibold tracking-tight">Sponsors</h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-8 items-center">
            {rows.map((s) => (
              <Link key={s.id} href={s.website_url || "#"} className="justify-self-center" aria-label={s.name || "Sponsor"}>
                <Image
                  src={s.logo_url}
                  alt={s.name || "Sponsor"}
                  width={240}
                  height={120}
                  className="opacity-90 hover:opacity-100 transition object-contain"
                />
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
    );
  } catch {
    return null;
  }
}

