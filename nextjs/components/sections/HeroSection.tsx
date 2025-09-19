'use client';

import { monoton } from "@/lib/fonts";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function formatDateRange(startMs: number, endMs?: number) {
  const start = new Date(startMs);
  const end = endMs ? new Date(endMs) : undefined;
  const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(start);
  const day = start.getUTCDate();
  const year = start.getUTCFullYear();
  if (end) {
    const sameMonth = end.getUTCFullYear() === year && end.getUTCMonth() === start.getUTCMonth();
    if (sameMonth) {
      return `${monthLong} ${day}-${end.getUTCDate()}, ${year}`;
    }
    const endFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(end);
    const startFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(start);
    return `${startFmt} – ${endFmt}`;
  }
  return `${monthLong} ${day}, ${year}`;
}

export default function HeroSection() {
  const show = useQuery(api.shows.getNextUpcomingShowWithDetails, {});

  const cityName = show?.city?.name ?? "";
  const state = show?.city?.state ?? "";
  const cityLine = show ? `${cityName}${state ? ", " + state : ""}` : "";
  const dateLine = show ? formatDateRange(show.date, show.endDate) : "";
  const detailsUrl = show && show.slugYear && show.slugCity && show.slugDate
    ? `/shows/${show.slugYear}/${show.slugCity}/${show.slugDate}`
    : "/shows";
  const ticketUrl = show?.eventbriteUrl ?? detailsUrl;

  return (
    <section className="hero" aria-label={`${cityName || 'Loading'} Hero`}>
      <div className="overlay" aria-hidden="true"></div>

      <div className="hero-content">
        {/* Hidden h1 for accessibility */}
        <h1 className="sr-only">
          {show
            ? `Chocolate and Art Show ${cityLine} - ${dateLine}`
            : 'Chocolate and Art Show — Upcoming Show'}
        </h1>

        {/* Neon Sign */}
        <div className="neon-sign" role="img" aria-label="Chocolate and Art Show neon sign">
          <div className={`neon-line line-1 ${monoton.className}`} data-text="CHOCOLATE" aria-hidden="true">
            CHOCOLATE
          </div>
          <div className={`neon-line line-2 ${monoton.className}`} data-text="& ART" aria-hidden="true">
            AND ART
          </div>
          <div className={`neon-line line-3 ${monoton.className}`} data-text="SHOW" aria-hidden="true">
            SHOW
          </div>
        </div>

        {/* Cialdini-framed CTAs */}
        <div className="hero-cta">
          <h2 className="cta-title">{show ? `${cityLine} — ${dateLine}` : 'Loading…'}</h2>
          <div className="ticket-buttons">
            <a
              className="btn-textured"
              href={ticketUrl}
              target={show?.eventbriteUrl ? '_blank' : undefined}
              rel={show?.eventbriteUrl ? 'noopener' : undefined}
              aria-label={`${cityName || 'City'} Tickets - 2 nights only`}
            >
              {show ? `${cityName} Tickets — 2 nights only (Thu + Fri). Join 10,000+ art lovers.` : 'Tickets — 2 nights only (Thu + Fri). Join 10,000+ art lovers.'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
