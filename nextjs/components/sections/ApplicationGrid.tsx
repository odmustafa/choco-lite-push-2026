'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';

interface CityApplicationCardProps {
  cityName: string;
  state: string;
  showsPerYear: number;
}

function CityApplicationCard({ cityName, state, showsPerYear }: CityApplicationCardProps) {
  return (
    <article className="application-card city-card">
      <div className="city-card__header">
        <h2 className="city-card__title">🏙️ {cityName}, {state}</h2>
      </div>
      <div className="city-card__details">
        <div className="city-card__detail">
          Applications are now open for {cityName}! Join our immersive art experience featuring local artists, vendors, and performers.
        </div>
        <ul>
          <li>🎨 Artist exhibition opportunities</li>
          <li>🛍️ Vendor booth spaces available</li>
          <li>✨ Live performance slots</li>
          <li>🎭 Interactive art experiences</li>
          <li>📈 {showsPerYear} shows per year</li>
        </ul>
      </div>
      <div className="city-card__actions">
        <div className="flex flex-col gap-3">
          <Link href="/artist-application" className="btn btn-primary btn-block">
            Apply as Artist
          </Link>
          <Link href="/vendor-application" className="btn btn-secondary btn-block">
            Apply as Vendor
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ApplicationGrid() {
  const citiesAcceptingApplications = useQuery(api.cities.getCitiesAcceptingApplications);

  if (!citiesAcceptingApplications) {
    return (
      <section className="application-grid">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading available cities...</p>
        </div>
      </section>
    );
  }

  if (citiesAcceptingApplications.length === 0) {
    return (
      <section className="application-grid">
        <div className="text-center py-12">
          <h3 className="text-2xl font-bold text-white mb-4">No Cities Currently Accepting Applications</h3>
          <p className="text-gray-300 mb-6">
            We&apos;re not currently accepting applications for any cities, but new opportunities open regularly!
          </p>
          <p className="text-gray-400">
            Sign up for notifications above to be the first to know when applications open in your city.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="application-grid">
      {citiesAcceptingApplications.map((city: { _id: string; name?: string; state?: string; showsPerYear?: number }) => (
        <CityApplicationCard
          key={city._id}
          cityName={city.name ?? ''}
          state={city.state ?? ''}
          showsPerYear={city.showsPerYear ?? 0}
        />
      ))}
    </section>
  );
}
