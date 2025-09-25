import type { Metadata } from 'next';
import EventsHeader from '@/components/sections/EventsHeader';
import EventsGrid from '@/components/sections/EventsGrid';
import Link from 'next/link';
import { fetchQuery } from 'convex/nextjs';
import { api } from '@/convex/_generated/api';

export const metadata: Metadata = {
  title: 'Shows — Chocolate and Art Show',
  description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
  openGraph: {
    title: 'Shows — Chocolate and Art Show',
    description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    type: 'website',
    url: 'https://chocolateandartshow.com/shows/',
    images: [
      {
        url: 'https://media.chocolateandartshow.com/images/meta/choco-logo.png',
        alt: 'Chocolate and Art Show Events',
      },
    ],
    siteName: 'Chocolate and Art Show',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@chocolateandartshow',
    title: 'Shows — Chocolate and Art Show',
    description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    images: ['https://media.chocolateandartshow.com/images/meta/choco-logo.png'],
  },
};

export const dynamic = 'force-dynamic';

export default async function ShowsPage() {
  const [years, cities] = await Promise.all([
    fetchQuery(api.shows.listYears, {}),
    fetchQuery(api.shows.listCitiesWithShows, {}),
  ]);

  return (
    <main id="main-content">
      <div className="container">
        <EventsHeader />
        <EventsGrid />

        {/* Past Shows toolbar */}
        <section aria-labelledby="past-shows-heading" className="mt-8 border-t border-gray-800 pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 id="past-shows-heading" className="text-xl font-semibold">Past Shows</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/shows/all" className="btn btn-primary">ALL</Link>

              {/* by Year */}
              <div className="relative">
                <details className="dropdown">
                  <summary className="btn btn-secondary">by Year</summary>
                  <ul className="menu dropdown-content z-10 p-2 shadow bg-gray-900 border border-gray-700 rounded-md w-40 max-h-64 overflow-y-auto">
                    {years.map((y: number) => (
                      <li key={y}><Link href={`/shows/${y}`}>{y}</Link></li>
                    ))}
                  </ul>
                </details>
              </div>

              {/* by City */}
              <div className="relative">
                <details className="dropdown">
                  <summary className="btn btn-secondary">by City</summary>
                  <ul className="menu dropdown-content z-10 p-2 shadow bg-gray-900 border border-gray-700 rounded-md w-48 max-h-64 overflow-y-auto">
                    {cities.map((c: string) => (
                      <li key={c}><Link href={`/shows/city/${c}`}>{c.replaceAll('-', ' ')}</Link></li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
