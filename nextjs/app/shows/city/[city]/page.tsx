import { fetchQuery } from "convex/nextjs";
import Link from "next/link";

import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";
import type { Id } from "@/convex/_generated/dataModel";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const titleCity = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());
  return { title: `Shows in ${titleCity} | Chocolate and Art Show` };
}

export default async function Page({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  type ShowDoc = import("@/convex/_generated/dataModel").Doc<'shows'> & { _computed?: { primary?: string | null; secondary?: string | null } };
  const all: ShowDoc[] = await fetchQuery(api.shows.listAllShowsWithComputedStatuses, {});
  const shows = all.filter((s) => s.slugCity === city);

  // Batch venues
  const venueIds = Array.from(new Set(shows.map((s) => s.venueId).filter(Boolean) as string[]));
  const venues = await Promise.all(venueIds.map((id) => fetchQuery(api.venues.getVenueById, { venueId: id as unknown as Id<'venues'> })));
  const venueMap = new Map<string, string>();
  venues.forEach((v: { name: string } | null, idx: number) => { if (v) venueMap.set(venueIds[idx], v.name); });

  // Group by year (desc)
  const groups = new Map<number, ShowRow[]>();
  for (const s of shows) {
    const y = (s.slugYear as number) ?? new Date(s.date).getUTCFullYear();
    const arr = groups.get(y) ?? [];
    const primary = s._computed?.primary as string | null | undefined;
    const secondary = s._computed?.secondary as string | null | undefined;
    const computed = [primary, secondary].filter(Boolean).join("  ");
    arr.push({
      year: y,
      city: s.slugCity as string,
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      venue: s.venueId ? venueMap.get(String(s.venueId)) : undefined,
      eventbriteUrl: s.eventbriteUrl ?? null,
      status: computed || s.status,
      primaryStatus: primary ?? null,
      secondaryStatus: secondary ?? null,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    });
    groups.set(y, arr);
  }
  const years = Array.from(groups.keys()).sort((a, b) => b - a);
  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());

  const [allYears, cities] = await Promise.all([
    fetchQuery(api.shows.listYears, {}),
    fetchQuery(api.shows.listCitiesWithShows, {}),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-2">Shows in {cityTitle}</h1>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Link href="/shows/all" className="btn btn-primary">ALL</Link>
        <div className="relative">
          <details className="dropdown">
            <summary className="btn btn-secondary">by Year</summary>
            <ul className="menu dropdown-content z-10 p-2 shadow bg-gray-900 border border-gray-700 rounded-md w-40 max-h-64 overflow-y-auto">
              {allYears.map((y: number) => (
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
      <div className="space-y-8">
        {years.map((y) => (
          <section key={y}>
            <h2 className="text-xl font-semibold mb-3">{y}</h2>
            <ShowsTable
              rows={groups.get(y)!}
              columns={["date", "venue", "actions", "status"]}
              defaultSort="date"
              defaultAsc={false}
              includeYearInDate={false}
              columnWidths={{ date: "30%", venue: "30%", actions: "20%", status: "20%" }}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
