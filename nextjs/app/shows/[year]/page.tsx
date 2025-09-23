import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";

export const revalidate = 3600;

export async function generateStaticParams() {
  const years = await fetchQuery(api.shows.listYears, {});
  return years.map((y) => ({ year: String(y) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return { title: `Shows in ${year} | Chocolate & Art Show` };
}

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const shows = await fetchQuery(api.shows.getShowsByYear, { year: Number(year) });

  const rows: ShowRow[] = shows.map((s) => ({
    city: String(s.slugCity || ""),
    date: s.date,
    endDate: s.endDate ?? undefined,
    title: s.title,
    path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    status: s.status,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Shows in {year}</h1>
      <ShowsTable rows={rows} columns={["city", "date", "title", "status"]} defaultSort="date" />
    </div>
  );
}
