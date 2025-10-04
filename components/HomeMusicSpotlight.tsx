import { getCloudflareContext } from "@opennextjs/cloudflare";
import Reveal from "@/components/ScrollReveal";

export default async function HomeMusicSpotlight() {
  let row: any = null;
  try {
    const { env } = getCloudflareContext();
    row = await (env as any).DB.prepare(
      "SELECT name, city, state, blurb, video_embed_url, bg_video_r2_key, loop_start_ms, loop_end_ms, profile_url FROM music_spotlight WHERE id=1"
    ).first();
  } catch { }
  if (!row) return null;

  const title = row.name as string;
  const location = [row.city, row.state].filter(Boolean).join(", ");
  const profileUrl = (row.profile_url as string) || "#";
  const embed = (row.video_embed_url as string) || "";
  const bgKey = (row.bg_video_r2_key as string) || "";
  const start = Number(row.loop_start_ms || 0) || 0;
  const end = Number(row.loop_end_ms || 0) || 0;

  // Build background video URL if provided
  let bgUrl: string | null = null;
  if (bgKey) {
    try {
      const { env } = getCloudflareContext();
      const base = ((env as any).R2_PUBLIC_BASE as string) || "https://choco-lite.omnet.dev";
      bgUrl = `${base.replace(/\/$/, "")}/${bgKey.replace(/^\//, "")}`;
    } catch { }
  }

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-12 sm:py-16 overflow-visible">
      {/* Full-bleed background video banner when available */}
      {bgUrl && (
        <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen">
          <div className="relative h-[48vh] min-h-[280px] max-h-[560px] overflow-hidden bg-black/40 border-y-2 border-white/15">
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-30"
              src={bgUrl}
              autoPlay
              muted
              loop={!start && !end}
              playsInline
            />
          </div>
        </div>
      )}

      <Reveal>
        <div className="mt-8 border-2 border-white/15 p-6 bg-black/50">
          <h2 className="text-xl font-semibold tracking-tight">Music Spotlight</h2>
          <a href={profileUrl} className="mt-1 inline-block text-neon-pink underline-offset-4 hover:underline">
            {title}{location ? ` \u2014 ${location}` : ""}
          </a>
          {row.blurb && <p className="mt-3 text-white/80 max-w-2xl">{row.blurb}</p>}
          {embed ? (
            <div className="mt-6 aspect-video">
              <iframe
                className="h-full w-full border-2 border-white/15"
                src={embed}
                title="Music Spotlight"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : bgUrl ? (
            <div className="mt-6 text-white/70 text-sm">Background video playing.</div>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
