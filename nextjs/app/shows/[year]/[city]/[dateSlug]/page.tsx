import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';
import ShowDetailsClient from './ShowDetailsClient';

export const revalidate = 3600; // ISR: 1 hour

function toTitleCase(s: string) {
  return s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export async function generateMetadata({ params }: { params: { year: string; city: string; dateSlug: string } }): Promise<Metadata> {
  const { year, city, dateSlug } = params;
  const show = await fetchQuery(api.shows.getShowBySlug, { year: Number(year), city, dateSlug });
  const cityTitle = toTitleCase(city);
  const dateTitle = toTitleCase(dateSlug);
  const title = show?.title ? `${show.title} — ${cityTitle}` : `${cityTitle} — ${dateTitle} — Chocolate and Art Show`;
  const url = `https://chocolateandartshow.com/shows/${year}/${city}/${dateSlug}`;
  const description = show?.description ?? `Details for the Chocolate and Art Show in ${cityTitle} (${dateTitle}). Tickets, venue, lineup and more.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      siteName: 'Chocolate and Art Show',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export async function generateStaticParams() {
  const slugs = await fetchQuery(api.shows.listShowSlugs, {});
  return slugs.map((s: { year: number; city: string; dateSlug: string }) => ({
    year: String(s.year),
    city: s.city,
    dateSlug: s.dateSlug,
  }));
}

export default async function ShowPage({ params }: { params: { year: string; city: string; dateSlug: string } }) {
  const { year, city, dateSlug } = params;
  const show = await fetchQuery(api.shows.getShowBySlug, { year: Number(year), city, dateSlug });
  const venue = show ? await fetchQuery(api.venues.getVenueById, { venueId: show.venueId }) : null;
  const jsonLd = show ? {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: show.title,
    startDate: new Date(show.date).toISOString(),
    endDate: show.endDate ? new Date(show.endDate).toISOString() : undefined,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: venue ? {
      '@type': 'Place',
      name: venue.name,
      address: venue.address,
    } : undefined,
    url: `https://chocolateandartshow.com/shows/${year}/${city}/${dateSlug}`,
  } : null;

  return (
    <main id="main-content" className="container py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <ol className="flex gap-2 text-muted-foreground">
          <li><Link href="/shows" className="underline">Shows</Link></li>
          <li>/</li>
          <li><Link href={`/shows/${year}`} className="underline">{year}</Link></li>
          <li>/</li>
          <li><Link href={`/shows/city/${city}`} className="underline">{toTitleCase(city)}</Link></li>
          <li>/</li>
          <li>{toTitleCase(dateSlug)}</li>
        </ol>
      </nav>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <h1 className="text-3xl font-semibold mb-2">Chocolate and Art Show — {toTitleCase(city)}</h1>
      <p className="text-muted-foreground mb-8">{toTitleCase(dateSlug)} • Full details, venue info, and tickets.</p>
      {/* Client-fetched details (Convex) */}
      <ShowDetailsClient year={Number(year)} city={city} dateSlug={dateSlug} />
    </main>
  );
}
