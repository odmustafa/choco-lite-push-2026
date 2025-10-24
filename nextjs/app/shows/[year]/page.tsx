import { fetchQuery } from "convex/nextjs";
import Link from "next/link";

import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";
import type { Id } from "@/convex/_generated/dataModel";

export const revalidate = 3600;

export async function generateStaticParams() {
  const years: number[] = await fetchQuery(api.shows.listYears, {});
  return years.map((y: number) => ({ year: String(y) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return { title: `Shows in ${year} | Chocolate and Art Show` };
}

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  type ShowDoc = import("@/convex/_generated/dataModel").Doc<'shows'> & { _computed?: { primary?: string | null; secondary?: string | null } };
  const all: ShowDoc[] = await fetchQuery(api.shows.listAllShowsWithComputedStatuses, {});
  const shows = all.filter((s: ShowDoc) => s.slugYear === Number(year));

  // Batch fetch venues for names
  const venueIds = Array.from(new Set(shows.map((s: ShowDoc) => s.venueId).filter(Boolean) as string[]));
  const venues = await Promise.all(venueIds.map((id) => fetchQuery(api.venues.getVenueById, { venueId: id as unknown as Id<'venues'> })));
  const venueMap = new Map<string, string>();
  venues.forEach((v: { name: string } | null, idx: number) => { if (v) venueMap.set(venueIds[idx], v.name); });

  const rows: ShowRow[] = shows.map((s: ShowDoc) => {
    const primary = s._computed?.primary as string | null | undefined;
    const secondary = s._computed?.secondary as string | null | undefined;
    const computed = [primary, secondary].filter(Boolean).join(" — ");
    return {
      city: String(s.slugCity || ""),
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      venue: s.venueId ? venueMap.get(String(s.venueId)) : undefined,
      eventbriteUrl: s.eventbriteUrl ?? null,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
      status: computed || s.status,
      primaryStatus: primary ?? null,
      secondaryStatus: secondary ?? null,
    };
  });

  const [years, cities] = await Promise.all([
    fetchQuery(api.shows.listYears, {}),
    fetchQuery(api.shows.listCitiesWithShows, {}),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Shows in {year}</h1>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Link href="/shows/all" className="btn btn-primary">ALL</Link>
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

      <ShowsTable rows={rows} columns={["city", "date", "venue", "actions", "status"]} defaultSort="date" />
    </div>
  );
}
