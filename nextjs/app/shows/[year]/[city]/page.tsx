import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await fetchQuery(api.shows.listShowSlugs, {});
  // Unique year/city pairs
  const seen = new Set<string>();
  const pairs = slugs.filter((s) => {
    const key = `${s.year}-${s.city}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return pairs.map((p) => ({ year: String(p.year), city: String(p.city) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string; city: string }> }) {
  const { year, city } = await params;
  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());
  return { title: `Shows in ${cityTitle}, ${year} | Chocolate & Art Show` };
}

export default async function Page({ params }: { params: Promise<{ year: string; city: string }> }) {
  const { year, city } = await params;
  const all = await fetchQuery(api.shows.listAllShowsWithComputedStatuses, {});
  const shows = all.filter((s) => s.slugYear === Number(year) && s.slugCity === city);

  const rows: ShowRow[] = shows.map((s) => {
    const primary = s._computed?.primary as string | null | undefined;
    const secondary = s._computed?.secondary as string | null | undefined;
    const computed = [primary, secondary].filter(Boolean).join(" — ");
    return {
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      status: computed || s.status,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    };
  });

  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Shows in {cityTitle}, {year}</h1>
      <ShowsTable rows={rows} columns={["date", "title", "status"]} defaultSort="date" />
    </div>
  );
}
