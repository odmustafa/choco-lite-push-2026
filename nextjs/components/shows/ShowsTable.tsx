"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

export type ShowRow = {
  year?: number;
  city?: string;
  date: number;
  endDate?: number;
  title: string;
  status?: string;
  path: string;
};

export type SortKey = "year" | "city" | "date" | "title" | "status";

export function formatDateRange(startMs: number, endMs?: number) {
  const start = new Date(startMs);
  const end = endMs ? new Date(endMs) : undefined;
  const opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "2-digit" };
  if (!end) return start.toLocaleDateString(undefined, opts);
  const sameMonth = start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth();
  const endStr = sameMonth
    ? end.toLocaleDateString(undefined, { month: "short", day: "2-digit" })
    : end.toLocaleDateString(undefined, opts);
  return `${start.toLocaleDateString(undefined, opts)} \u2013 ${endStr}`;
}

const LABELS: Record<SortKey, string> = {
  year: "Year",
  city: "City",
  date: "Date",
  title: "Title",
  status: "Status",
};

function getValue(row: ShowRow, key: SortKey): string | number {
  if (key === "year") return row.year ?? 0;
  if (key === "city") return (row.city ?? "").toLowerCase();
  if (key === "date") return row.date;
  if (key === "title") return row.title.toLowerCase();
  if (key === "status") return (row.status ?? "").toLowerCase();
  return "";
}

export default function ShowsTable({
  rows,
  columns,
  defaultSort = "date",
  defaultAsc = true,
}: {
  rows: ShowRow[];
  columns: SortKey[];
  defaultSort?: SortKey;
  defaultAsc?: boolean;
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

  const Th = ({ keyName }: { keyName: SortKey }) => (
    <th
      className="px-3 py-2 text-left text-sm font-medium cursor-pointer select-none"
      onClick={() => {
        if (keyName === sortKey) setAsc(!asc);
        else {
          setSortKey(keyName);
          setAsc(true);
        }
      }}
    >
      <span className="underline decoration-dotted">{LABELS[keyName]}</span>
      {sortKey === keyName ? <span className="ml-1 opacity-70">{asc ? "\u25b2" : "\u25bc"}</span> : null}
    </th>
  );

  return (
    <div className="overflow-x-auto border border-gray-700 rounded-md">
      <table className="min-w-full text-sm">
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
                if (c === "title")
                  return (
                    <td key={c} className="px-3 py-2 align-top">
                      <Link href={r.path} className="text-pink-400 hover:text-pink-300 underline underline-offset-2">
                        {r.title}
                      </Link>
                    </td>
                  );
                if (c === "date")
                  return (
                    <td key={c} className="px-3 py-2 align-top whitespace-nowrap">
                      {formatDateRange(r.date, r.endDate)}
                    </td>
                  );
                if (c === "city")
                  return (
                    <td key={c} className="px-3 py-2 align-top capitalize">{(r.city ?? "").replaceAll("-", " ")}</td>
                  );
                if (c === "year") return <td key={c} className="px-3 py-2 align-top">{r.year ?? ""}</td>;
                if (c === "status") return <td key={c} className="px-3 py-2 align-top">{r.status ?? ""}</td>;
                return <td key={c} className="px-3 py-2 align-top" />;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

