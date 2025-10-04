import Image from "next/image";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import FeaturedArtistClient from "@/components/FeaturedArtistClient";
import Reveal from "@/components/ScrollReveal";

export default async function HomeFeaturedArtist() {
  // Load featured artist from D1
  let row: any = null;
  try {
    const { env } = getCloudflareContext();
    row = await (env as any).DB.prepare(
      "SELECT name, city, state, blurb, headshot_url, gallery_urls, profile_url FROM featured_artist WHERE id=1"
    ).first();
  } catch { }
  if (!row) return null;

  let gallery: string[] = [];
  try {
    const parsed = JSON.parse(row.gallery_urls || "[]");
    if (Array.isArray(parsed)) {
      gallery = parsed.filter((x: any) => typeof x === "string").slice(0, 3);
    }
  } catch { }

  const title = row.name as string;
  const location = [row.city, row.state].filter(Boolean).join(", ");
  const profileUrl = (row.profile_url as string) || "#";
  const headshot = (row.headshot_url as string) || undefined;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <Reveal>
        <div className="border-2 border-white/15 p-6 bg-black/40">
          <div className="flex flex-col sm:flex-row gap-6">
            {headshot && (
              <div className="shrink-0">
                <Image src={headshot} alt={title} width={192} height={192} className="h-48 w-48 object-cover border-2 border-white/15" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-semibold tracking-tight">Featured Artist</h2>
              <a href={profileUrl} className="mt-1 inline-block text-neon-pink underline-offset-4 hover:underline">
                {title}{location ? ` — ${location}` : ""}
              </a>
              {row.blurb && <p className="mt-3 text-white/80 max-w-2xl">{row.blurb}</p>}
              {gallery.length > 0 && (
                <div className="mt-6">
                  {/* Client carousel + lightbox */}
                  <FeaturedArtistClient images={gallery} />
                </div>
              )}
            </div>
          </div>
        </div>
      </Reveal>

    </section>
  );
}
