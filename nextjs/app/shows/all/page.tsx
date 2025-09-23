import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import ShowsTable, { ShowRow } from "@/components/shows/ShowsTable";

export const revalidate = 3600; // 1 hour

export default async function Page() {
  const shows = await fetchQuery(api.shows.listAllShows, {});
  const rows: ShowRow[] = shows.map((s) => ({
    year: s.slugYear as number,
    city: String(s.slugCity || ""),
    date: s.date,
    endDate: s.endDate ?? undefined,
    title: s.title,
    path: `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`,
    status: s.status,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6">All Shows</h1>
      <ShowsTable rows={rows} columns={["year", "city", "date", "title", "status"]} defaultSort="date" defaultAsc={false} />
    </div>
  );
}
