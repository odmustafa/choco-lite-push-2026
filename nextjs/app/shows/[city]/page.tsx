import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";

export const revalidate = 3600;


export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const titleCity = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());
  return { title: `Shows in ${titleCity} | Chocolate & Art Show` };
}

export default async function Page({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const shows = await fetchQuery(api.shows.getShowsByCityAllYears, { city });

  // Group by year (desc)
  const groups = new Map<number, ShowRow[]>();
  for (const s of shows) {
    const y = (s.slugYear as number) ?? new Date(s.date).getUTCFullYear();
    const arr = groups.get(y) ?? [];
    arr.push({
      year: y,
      city: s.slugCity as string,
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      status: s.status,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    });
    groups.set(y, arr);
  }
  const years = Array.from(groups.keys()).sort((a, b) => b - a);
  const cityTitle = city.replaceAll("-", " ").replace(/\b\w/g, (m) => m.toUpperCase());

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Shows in {cityTitle}</h1>
      <div className="space-y-8">
        {years.map((y) => (
          <section key={y}>
            <h2 className="text-xl font-semibold mb-3">{y}</h2>
            <ShowsTable rows={groups.get(y)!} columns={["date", "title", "status"]} defaultSort="date" defaultAsc={false} />
          </section>
        ))}
      </div>
    </div>
  );
}
