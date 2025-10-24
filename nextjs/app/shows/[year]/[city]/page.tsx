import { fetchQuery } from "convex/nextjs";
import Link from "next/link";

import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";
import type { Doc, Id } from "@/convex/_generated/dataModel";


export const revalidate = 3600;

type ShowSlug = { year: number; city: string; dateSlug: string };

export async function generateStaticParams() {
  const slugs: ShowSlug[] = await fetchQuery(api.shows.listShowSlugs, {});
  // Unique year/city pairs
  const seen = new Set<string>();
  const pairs = slugs.filter((s: ShowSlug) => {
    const key = `${s.year}-${s.city}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return pairs.map((p: ShowSlug) => ({ year: String(p.year), city: String(p.city) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string; city: string }> }) {
  const { year, city } = await params;
  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());
  return { title: `Shows in ${cityTitle}, ${year} | Chocolate and Art Show` };
}

export default async function Page({ params }: { params: Promise<{ year: string; city: string }> }) {
  const { year, city } = await params;
  type ShowDoc = Doc<'shows'> & { _computed?: { primary?: string | null; secondary?: string | null } };
  const all: ShowDoc[] = await fetchQuery(api.shows.listAllShowsWithComputedStatuses, {});
  const shows = all.filter((s: ShowDoc) => s.slugYear === Number(year) && s.slugCity === city);

  // Batch venues
  const venueIds = Array.from(new Set(shows.map((s) => s.venueId).filter(Boolean) as string[]));
  const venues = await Promise.all(venueIds.map((id) => fetchQuery(api.venues.getVenueById, { venueId: id as unknown as Id<'venues'> })));
  const venueMap = new Map<string, string>();
  venues.forEach((v: { name: string } | null, idx: number) => { if (v) venueMap.set(venueIds[idx], v.name); });

  const rows: ShowRow[] = shows.map((s: ShowDoc) => {
    const primary = s._computed?.primary as string | null | undefined;
    const secondary = s._computed?.secondary as string | null | undefined;
    const computed = [primary, secondary].filter(Boolean).join(" — ");
    return {
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      venue: s.venueId ? venueMap.get(String(s.venueId)) : undefined,
      eventbriteUrl: s.eventbriteUrl ?? null,
      status: computed || s.status,
      primaryStatus: primary ?? null,
      secondaryStatus: secondary ?? null,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    };
  });

  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());

  const [years, cities] = await Promise.all([
    fetchQuery(api.shows.listYears, {}),
    fetchQuery(api.shows.listCitiesWithShows, {}),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Shows in {cityTitle}, {year}</h1>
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
      <ShowsTable
        rows={rows}
        columns={["date", "venue", "actions", "status"]}
        defaultSort="date"
        includeYearInDate={false}
        columnWidths={{ date: "30%", venue: "30%", actions: "20%", status: "20%" }}
      />
    </div>
  );
}
