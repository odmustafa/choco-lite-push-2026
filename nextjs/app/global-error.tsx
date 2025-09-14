"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [line, setLine] = useState<string>("");

  // Derive a coarse error type for message pools
  const errorType = useMemo(() => {
    const name = error?.name?.toLowerCase?.() || "";
    if (name.includes("notfound") || name.includes("404")) return "not_found";
    if (name.includes("typeerror") || name.includes("referenceerror")) return "runtime";
    return "global"; // default pool
  }, [error?.name]);

  useEffect(() => {
    let cancelled = false;
    const pick = async () => {
      try {
        const res = await fetch(`/api/witty-message?type=${encodeURIComponent(errorType)}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && data?.message) setLine(data.message as string);
      } catch (_) {
        // Last-ditch minimal fallback if API fails for some reason
        const fallbacks = [
          "We spilled cocoa powder on the keyboard. Rebooting our pastry-chef dev rig…",
          "This code just attempted interpretive dance. The runtime wasn’t impressed.",
          "Our canvas ran out of pixels. Ordering more.",
        ];
        if (!cancelled) setLine(fallbacks[Math.floor(Math.random() * fallbacks.length)]);
      }
    };
    pick();
    return () => {
      cancelled = true;
    };
  }, [errorType]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white flex items-center justify-center p-6">
        <div className="max-w-2xl w-full text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Something went sideways</h1>
          <p className="text-gray-300 mb-6">
            {line || "An unexpected error occurred. Our curators are on it."}
          </p>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => reset()}
              className="px-5 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-semibold"
            >
              Try again
            </button>
            <Link
              href="/"
              className="px-5 py-2 rounded-lg border border-gray-600 hover:border-gray-500 text-gray-200"
            >
              Go to homepage
            </Link>
          </div>

          {process.env.NODE_ENV !== "production" && (
            <div className="text-left mt-8 p-4 bg-gray-900/60 rounded-lg border border-gray-800">
              <p className="text-sm text-gray-400">Debug info (dev only):</p>
              <pre className="text-xs whitespace-pre-wrap text-gray-400 mt-2">
                {error?.message}
                {error?.digest ? `\nDigest: ${error.digest}` : ""}
              </pre>
            </div>
          )}
        </div>
      </body>
    </html>
  );
}

