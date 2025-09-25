import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";

export const revalidate = 3600;

export async function generateStaticParams() {
  const years: number[] = await fetchQuery(api.shows.listYears, {});
  return years.map((y: number) => ({ year: String(y) }));
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return { title: `Shows in ${year} | Chocolate & Art Show` };
}

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  type ShowDoc = import("@/convex/_generated/dataModel").Doc<'shows'> & { _computed?: { primary?: string | null; secondary?: string | null } };
  const all: ShowDoc[] = await fetchQuery(api.shows.listAllShowsWithComputedStatuses, {});
  const shows = all.filter((s: ShowDoc) => s.slugYear === Number(year));

  const rows: ShowRow[] = shows.map((s: ShowDoc) => {
    const primary = s._computed?.primary as string | null | undefined;
    const secondary = s._computed?.secondary as string | null | undefined;
    const computed = [primary, secondary].filter(Boolean).join(" — ");
    return {
      city: String(s.slugCity || ""),
      date: s.date,
      endDate: s.endDate ?? undefined,
      title: s.title,
      path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
      status: computed || s.status,
    };
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">Shows in {year}</h1>
      <ShowsTable rows={rows} columns={["city", "date", "title", "status"]} defaultSort="date" />
    </div>
  );
}
