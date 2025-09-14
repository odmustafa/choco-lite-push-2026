import type { Metadata } from 'next';
import Link from 'next/link';

export const revalidate = 3600; // ISR: 1 hour

function toTitleCase(s: string) {
  return s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export async function generateMetadata({ params }: { params: { year: string; city: string; dateSlug: string } }): Promise<Metadata> {
  const cityTitle = toTitleCase(params.city);
  const dateTitle = toTitleCase(params.dateSlug);
  const title = `${cityTitle} — ${dateTitle} — Chocolate & Art Show`;
  const url = `https://chocolateandartshow.com/shows/${params.year}/${params.city}/${params.dateSlug}`;
  const description = `Details for the Chocolate & Art Show in ${cityTitle} (${dateTitle}). Tickets, venue, lineup and more.`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      siteName: 'Chocolate & Art Show',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default function ShowPage({ params }: { params: { year: string; city: string; dateSlug: string } }) {
  const { year, city, dateSlug } = params;
  return (
    <main id="main-content" className="container py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <ol className="flex gap-2 text-muted-foreground">
          <li><Link href="/shows" className="underline">Shows</Link></li>
          <li>/</li>
          <li>{year}</li>
          <li>/</li>
          <li>{toTitleCase(city)}</li>
          <li>/</li>
          <li>{toTitleCase(dateSlug)}</li>
        </ol>
      </nav>
      <h1 className="text-3xl font-semibold mb-2">Chocolate & Art Show — {toTitleCase(city)}</h1>
      <p className="text-muted-foreground mb-8">{toTitleCase(dateSlug)} • Full details, venue info, and tickets.</p>
      {/* Client-fetched details (Convex) */}
      <ShowDetailsClient year={Number(year)} city={city} dateSlug={dateSlug} />
    </main>
  );
}

import ShowDetailsClient from './ShowDetailsClient';
