'use client';

import Image from 'next/image';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Id } from '@/convex/_generated/dataModel';

export default function ShowDetailsClient({ year, city, dateSlug }: { year: number; city: string; dateSlug: string }) {
  const show = useQuery(api.shows.getShowBySlug, { year, city, dateSlug });

  if (show === undefined) {
    return <div className="text-sm text-muted-foreground">Loading show details…</div>;
  }
  if (show === null) {
    return <div className="text-sm text-red-600">Show not found.</div>;
  }

  const coverUrl = show.eventImageUrl ?? null;

  return (
    <section className="space-y-6">
      {/* Cover Photo */}
      <div className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96 overflow-hidden rounded-md border border-gray-800 bg-gradient-to-br from-gray-900 to-black">
        {coverUrl ? (
          <Image src={coverUrl} alt={show.title} fill className="object-cover" priority />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">Cover coming soon</div>
        )}
      </div>

      {/* Hero band */}
      <div className="rounded-md bg-gray-900 border border-gray-800 p-4">
        <h1 className="text-2xl md:text-3xl font-bold text-white">{show.title}</h1>
        <p className="text-sm text-gray-300 mt-1">
          {new Date(show.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          {show.endDate ? ` – ${new Date(show.endDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}
          {show.eventbriteUrl ? (
            <>
              {' '}
              • <a className="text-pink-400 hover:text-pink-300 underline" href={show.eventbriteUrl} target="_blank" rel="noopener noreferrer">Tickets</a>
            </>
          ) : null}
        </p>
      </div>

      {/* Details */}
      <div>
        <h2 className="text-xl font-medium">Event Information</h2>
        <div className="mt-2 grid gap-2">
          <div><strong>Time:</strong> {show.startTime} – {show.endTime}</div>
          <div><strong>Status:</strong> {show.status.replace(/_/g, ' ')}</div>
        </div>
      </div>
      <div>
        <h2 className="text-xl font-medium">Venue</h2>
        <VenueDetails venueId={show.venueId as Id<'venues'>} />
      </div>
    </section>
  );
}

function VenueDetails({ venueId }: { venueId: Id<'venues'> }) {
  const venue = useQuery(api.venues.getVenueById, { venueId });
  if (venue === undefined) return <div className="text-sm text-muted-foreground">Loading venue…</div>;
  if (venue === null) return <div className="text-sm">Venue not available.</div>;
  return (
    <div className="mt-2 grid gap-1">
      <div><strong>{venue.name}</strong></div>
      <div className="text-sm text-muted-foreground">{venue.address}</div>
    </div>
  );
}
