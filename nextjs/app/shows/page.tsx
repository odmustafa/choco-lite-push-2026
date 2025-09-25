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

        {/* Coming Soon + Past Shows cards */}
        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Coming Soon card */}
          <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
            <h2 className="text-lg font-semibold mb-2">Coming Soon</h2>
            <p className="text-sm text-gray-400 mb-3">We&apos;re expanding to more cities! Get notified when tickets become available.</p>
            <ul className="space-y-2">
              {["Los Angeles, CA", "Atlanta, GA", "Miami, FL", "Austin, TX", "Nashville, TN"].map((city) => (
                <li key={city} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-gray-200">{city}</span>
                  <Link href={`/contact?topic=notify&city=${encodeURIComponent(city)}`} className="btn btn-notify btn-sm">Notify Me</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Past Shows card */}
          <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
            <h2 id="past-shows-heading" className="text-lg font-semibold mb-2">Past Shows</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/shows/all" className="btn btn-primary btn-sm">ALL</Link>
              <div className="relative">
                <details className="dropdown">
                  <summary className="btn btn-secondary btn-sm">by Year</summary>
                  <ul className="menu dropdown-content z-10 p-2 shadow bg-gray-900 border border-gray-700 rounded-md w-40 max-h-64 overflow-y-auto">
                    {years.map((y: number) => (
                      <li key={y}><Link href={`/shows/${y}`}>{y}</Link></li>
                    ))}
                  </ul>
                </details>
              </div>
              <div className="relative">
                <details className="dropdown">
                  <summary className="btn btn-secondary btn-sm">by City</summary>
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
