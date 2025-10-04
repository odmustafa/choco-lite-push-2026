import Image from "next/image";
import Link from "next/link";
import HomeFeaturedArtist from "@/components/HomeFeaturedArtist";
import HomeMusicSpotlight from "@/components/HomeMusicSpotlight";
import MilestoneBannerLite from "@/components/MilestoneBannerLite";
import ExperienceHighlights from "@/components/ExperienceHighlights";
import SiteFooter from "@/components/SiteFooter";

export default async function HomePage() {
  // Load basic settings + Eventbrite
  let cityLine = "Houston, TX";
  let ticketUrl = "https://www.eventbrite.com/e/1564455190589";
  let statusBadge: { primary: string; secondary: string } | null = null;
  let dateText: string | null = null;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = getCloudflareContext();
    const row = await (env as any).DB.prepare(
      "SELECT city, state, eventbrite_ticket_url, eventbrite_event_id FROM site_settings WHERE id=?"
    )
      .bind("default")
      .first();
    if (row) {
      const r: any = row;
      cityLine = `${r.city}${r.state ? ", " + r.state : ""}`;
      ticketUrl = r.eventbrite_ticket_url || ticketUrl;
      const evId: string | undefined = r.eventbrite_event_id || (env as any).EVENTBRITE_EVENT_ID;
      if (evId) {
        const { getEventbriteEventCached, deriveLiteStatus } = await import("@/lib/eventbrite");
        const ev = await getEventbriteEventCached(evId, 300);
        const derived = deriveLiteStatus(ev);
        statusBadge = { primary: derived.primary, secondary: derived.secondary };
        if (derived.start && derived.end) {
          // Format e.g., Oct 24 – 25
          const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
          dateText = `${fmt.format(derived.start)} – ${fmt.format(derived.end)}`;
        }
        ticketUrl = ev?.url || ticketUrl;
      }
    }
  } catch { }

  return (
    <>
      {/* Full-site styled Hero */}
      <section className="hero" aria-label={`${cityLine} Hero`}>
        <div className="overlay" aria-hidden="true" />
        <div className="hero-content">
          <h1 className="sr-only">Chocolate and Art Show — {cityLine}</h1>
          <div className="neon-sign" role="img" aria-label="Chocolate and Art Show neon sign">
            <div className="neon-line line-1" data-text="CHOCOLATE" aria-hidden="true">CHOCOLATE</div>
            <div className="neon-line line-2" data-text="AND ART" aria-hidden="true">AND ART</div>
            <div className="neon-line line-3" data-text="SHOW" aria-hidden="true">SHOW</div>
          </div>
          <div className="hero-cta">
            <h2 className="cta-title">{cityLine}{dateText ? ` — ${dateText}` : ""}</h2>
            {statusBadge && (
              <div className="mt-2 text-sm">
                <span className="inline-block border-2 border-white/25 px-2 py-0.5 mr-2">{statusBadge.primary}</span>
                <span className="inline-block border-2 border-neon-pink px-2 py-0.5 text-neon-pink">{statusBadge.secondary}</span>
              </div>
            )}
            <div className="ticket-buttons">
              <a className="btn-textured" href={ticketUrl} target="_blank" rel="noopener">Get Tickets</a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artist */}
      <HomeFeaturedArtist />

      {/* Music Spotlight */}
      <HomeMusicSpotlight />

      {/* Milestone and Experience */}
      <MilestoneBannerLite />
      <ExperienceHighlights />

      {/* Sponsors (3 per row desktop, 1 per row mobile) */}
      <section id="sponsors" className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <h2 className="text-xl font-semibold tracking-tight">Sponsors</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-8 items-center">
          <Link href="https://www.topochico.com" className="justify-self-center" aria-label="Topo Chico">
            <Image src="https://cdn.brandfetch.io/idMOYAmnVb/w/924/h/426/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1756780799067" alt="Topo Chico" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
          <Link href="https://www.drpepper.com" className="justify-self-center" aria-label="Dr Pepper">
            <Image src="https://cdn.brandfetch.io/id1HCpq_A9/w/800/h/526/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1741323142161" alt="Dr Pepper" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
          <Link href="https://www.drinkbodyarmor.com/core/" className="justify-self-center" aria-label="Core Hydration">
            <Image src="https://cdn.brandfetch.io/idtp0A7uVD/w/800/h/282/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1759116716969" alt="Core Hydration" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
        </div>
      </section>
      <SiteFooter ticketUrl={ticketUrl} />
    </>
  );
}
