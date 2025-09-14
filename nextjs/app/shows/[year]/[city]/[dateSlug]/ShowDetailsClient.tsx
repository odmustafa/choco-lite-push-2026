'use client';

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

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-medium">Event Information</h2>
        <div className="mt-2 grid gap-2">
          <div>
            <strong>Dates:</strong>{' '}
            {new Date(show.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            {show.endDate ? ` – ${new Date(show.endDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}
          </div>
          <div><strong>Time:</strong> {show.startTime} – {show.endTime}</div>
          <div><strong>Status:</strong> {show.status.replace(/_/g, ' ')}</div>
        </div>
      </div>
      <div>
        <h2 className="text-xl font-medium">Venue</h2>
        <VenueDetails venueId={show.venueId as Id<'venues'>} />
      </div>
      {show.eventbriteUrl && (
        <div>
          <a href={show.eventbriteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Get Tickets</a>
        </div>
      )}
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
