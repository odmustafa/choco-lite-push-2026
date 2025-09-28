"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

export type ShowRow = {
  year?: number;
  city?: string;
  date: number;
  endDate?: number;
  title: string;
  venue?: string;
  status?: string; // e.g., "Upcoming — Early Bird" or "Completed"
  primaryStatus?: string | null; // optional split
  secondaryStatus?: string | null; // optional split
  eventbriteUrl?: string | null;
  path: string;
};

export type SortKey = "year" | "city" | "date" | "title" | "venue" | "status" | "actions";

export function formatDateRange(startMs: number, endMs?: number, { includeYear = true }: { includeYear?: boolean } = {}) {
  const start = new Date(startMs);
  const end = endMs ? new Date(endMs) : undefined;
  const base: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  const withYear: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
  const startOpts = includeYear ? withYear : base;
  if (!end) return start.toLocaleDateString(undefined, startOpts);
  const sameMonth = end && start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth();
  const endOpts = includeYear && !sameMonth ? withYear : base;
  const endStr = end.toLocaleDateString(undefined, endOpts);
  return `${start.toLocaleDateString(undefined, startOpts)} \u2013 ${endStr}`;
}

const LABELS: Record<SortKey, string> = {
  year: "Year",
  city: "City",
  date: "Date",
  title: "Title",
  venue: "Venue",
  status: "Status",
  actions: "Details",
};

// Default column width percentages used when table-fixed is enabled.
const DEFAULT_WIDTHS: Partial<Record<SortKey, string>> = {
  date: "30%",
  venue: "30%",
  actions: "20%",
  status: "20%",
};

function getValue(row: ShowRow, key: SortKey): string | number {
  if (key === "year") return row.year ?? 0;
  if (key === "city") return (row.city ?? "").toLowerCase();
  if (key === "date") return row.date;
  if (key === "title") return row.title.toLowerCase();
  if (key === "venue") return (row.venue ?? "").toLowerCase();
  if (key === "status") return (row.status ?? row.primaryStatus ?? "").toLowerCase();
  return "";
}

export default function ShowsTable({
  rows,
  columns,
  defaultSort = "date",
  defaultAsc = true,
  includeYearInDate = true,
  columnWidths,
}: {
  rows: ShowRow[];
  columns: SortKey[];
  defaultSort?: SortKey;
  defaultAsc?: boolean;
  includeYearInDate?: boolean;
  columnWidths?: Partial<Record<SortKey, string>>;
}) {
  const [sortKey, setSortKey] = useState<SortKey>(defaultSort);
  const [asc, setAsc] = useState<boolean>(defaultAsc);

  const sorted = useMemo(() => {
    const arr = [...rows];
    arr.sort((a, b) => {
      const av = getValue(a, sortKey);
      const bv = getValue(b, sortKey);
      if (av < bv) return asc ? -1 : 1;
      if (av > bv) return asc ? 1 : -1;
      return 0;
    });
    return arr;
  }, [rows, sortKey, asc]);

  const unsortable: SortKey[] = ["actions"];
  const Th = ({ keyName }: { keyName: SortKey }) => (
    <th
      className={`px-3 py-2 text-left text-sm font-medium select-none ${unsortable.includes(keyName) ? "opacity-80" : "cursor-pointer"}`}
      onClick={() => {
        if (unsortable.includes(keyName)) return;
        if (keyName === sortKey) setAsc(!asc);
        else {
          setSortKey(keyName);
          setAsc(true);
        }
      }}
    >
      <span className="underline decoration-dotted">{LABELS[keyName]}</span>
      {!unsortable.includes(keyName) && sortKey === keyName ? (
        <span className="ml-1 opacity-70">{asc ? "\u25b2" : "\u25bc"}</span>
      ) : null}
    </th>
  );

  function renderStatusBadges(r: ShowRow) {
    let primary = r.primaryStatus ?? null;
    let secondary = r.secondaryStatus ?? null;
    if (!primary && r.status) {
      const parts = r.status.split("—").map((s) => s.trim());
      primary = parts[0] ?? null;
      secondary = parts[1] ?? null;
    }
    const badge = (text: string, kind: "primary" | "secondary") => {
      const t = text.toLowerCase();
      let cls = "border-2 rounded-none px-2 py-0.5 text-xs whitespace-nowrap";
      if (kind === "primary") {
        cls += t === "upcoming" ? " border-pink-500 text-pink-300" : " border-gray-600 text-gray-300";
      } else {
        if (t.includes("sold")) cls += " border-red-500 text-red-400";
        else if (t.includes("early")) cls += " border-pink-500 text-pink-300";
        else if (t.includes("sale")) cls += " border-green-500 text-green-300";
        else cls += " border-gray-600 text-gray-300";
      }
      return <span className={cls}>{text}</span>;
    };
    return (
      <div className="flex gap-2 items-center flex-wrap">
        {primary ? badge(primary, "primary") : null}
        {secondary ? badge(secondary, "secondary") : null}
      </div>
    );
  }


  return (
    <div className="overflow-x-auto border border-gray-700 rounded-md">
      <table className="min-w-full text-sm table-fixed">
        <colgroup>
          {columns.map((c) => (
            <col key={c} style={{ width: (columnWidths?.[c] ?? DEFAULT_WIDTHS[c] ?? undefined) }} />
          ))}
        </colgroup>
        <thead className="bg-gray-800/60">
          <tr>
            {columns.map((c) => (
              <Th key={c} keyName={c} />
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, idx) => (
            <tr key={idx} className="odd:bg-gray-900/40 even:bg-gray-900/20 hover:bg-gray-800/40">
              {columns.map((c) => {
                if (c === "year") return <td key={c} className="px-3 py-2 align-top">{r.year ?? ""}</td>;
                if (c === "city")
                  return (
                    <td key={c} className="px-3 py-2 align-top capitalize">{(r.city ?? "").replaceAll("-", " ")}</td>
                  );
                if (c === "date")
                  return (
                    <td key={c} className="px-3 py-2 align-top whitespace-nowrap">
                      {formatDateRange(r.date, r.endDate, { includeYear: includeYearInDate })}
                    </td>
                  );
                if (c === "title")
                  return (
                    <td key={c} className="px-3 py-2 align-top">
                      <Link href={r.path} className="text-pink-400 hover:text-pink-300 underline underline-offset-2">
                        {r.title}
                      </Link>
                    </td>
                  );
                if (c === "venue")
                  return <td key={c} className="px-3 py-2 align-top">{r.venue ?? ""}</td>;
                if (c === "actions")
                  return (
                    <td key={c} className="px-3 py-2 align-top">
                      <div className="flex gap-2">
                        <Link href={r.path} className="btn btn-secondary btn-xs">Details</Link>
                        {(((r.primaryStatus ?? (r.status?.split("—")[0].trim() ?? "")) === "Upcoming") && !!r.eventbriteUrl && (r.secondaryStatus ?? r.status)?.toLowerCase().indexOf("sold out") === -1) ? (
                          <a href={r.eventbriteUrl!} target="_blank" rel="noopener" className="btn btn-primary btn-xs">Tickets</a>
                        ) : null}
                      </div>
                    </td>
                  );
                if (c === "status")
                  return (
                    <td key={c} className="px-3 py-2 align-top">
                      {renderStatusBadges(r)}
                    </td>
                  );
                return <td key={c} className="px-3 py-2 align-top" />;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
