"use client";

import Image from "next/image";
import Link from "next/link";

type Spotlight = {
  name: string;
  city: string;
  state: string;
  blurb: string;
  headshotUrl: string;
  galleryUrls: string[]; // up to 3
  profileUrl: string; // /artists/[slug] or similar
};

export default function ArtistSpotlight(props: { spotlight?: Spotlight | null }) {
  const s = props.spotlight;
  if (!s) return null; // Render nothing until data is wired from Admin/Convex

  return (
    <section aria-labelledby="artist-spotlight" className="relative px-4 sm:px-6 md:px-8 py-12 sm:py-16 md:py-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Copy block */}
        <div className="relative bg-black/30 border border-white/10 p-6 sm:p-8 rounded-lg backdrop-blur">
          <h2 id="artist-spotlight" className="text-3xl sm:text-4xl font-bold text-white mb-2">Artist Spotlight</h2>
          <div className="text-xl sm:text-2xl font-semibold text-white">{s.name}</div>
          <div className="text-sm sm:text-base text-gray-300 mb-4">{s.city}, {s.state}</div>
          <p className="text-gray-300 leading-7 mb-6">{s.blurb}</p>

          {/* Mini carousel */}
          <div className="flex gap-3 mb-6 overflow-x-auto">
            {s.galleryUrls?.slice(0, 3).map((url, i) => (
              <div key={i} className="relative w-28 h-20 shrink-0 rounded-md overflow-hidden border border-white/10">
                <Image src={url} alt={`Artwork ${i + 1} by ${s.name}`} fill className="object-cover" />
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Link href={s.profileUrl} className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white border-2 border-pink-500">
              View Profile
            </Link>
            <Link href="/exhibitors" className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white border border-gray-600">
              View all our artists and vendors
            </Link>
          </div>

          {/* Headshot overlay */}
          <div className="hidden md:block absolute -right-6 -top-6 w-36 h-36 rounded-full overflow-hidden border-2 border-pink-500 shadow-[0_0_20px_rgba(255,46,189,0.5)]">
            <Image src={s.headshotUrl} alt={`${s.name} headshot`} fill className="object-cover" />
          </div>
        </div>

        {/* Spacer on desktop so the headshot can overlap */}
        <div className="md:hidden" />
      </div>
    </section>
  );
}

