"use client";

import Link from "next/link";

type Music = {
  name: string;
  city: string;
  state: string;
  blurb: string;
  youtubeEmbedUrl: string;
  profileUrl: string;
};

export default function MusicSpotlight({ music }: { music?: Music | null }) {
  if (!music) return null;
  const m = music;
  return (
    <section aria-labelledby="music-spotlight" className="relative w-full mt-10">
      {/* Full-width fixed-height YouTube embed */}
      <div className="relative w-full h-64 sm:h-72 md:h-80 lg:h-[26rem] bg-black">
        <iframe
          title={`Music video by ${m.name}`}
          src={`${m.youtubeEmbedUrl}?rel=0&modestbranding=1&playsinline=1`}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      {/* Overlay content */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="container mx-auto h-full px-4 sm:px-6 md:px-8 flex items-center justify-end">
          <div className="pointer-events-auto max-w-xl bg-black/60 border-2 border-white/10 p-6 sm:p-8">
            <div className="text-[#ff2ebd] font-extrabold text-2xl sm:text-3xl tracking-tight drop-shadow-[0_0_12px_rgba(255,46,189,0.5)]">MUSIC SPOTLIGHT</div>
            <div className="mt-1 text-white text-2xl sm:text-3xl font-semibold">{m.name}</div>
            <div className="text-gray-300 text-sm sm:text-base">{m.city}, {m.state}</div>
            <p className="mt-4 text-gray-200 leading-7 line-clamp-4">{m.blurb}</p>

            <div className="mt-4 flex gap-3">
              <Link href="/music" className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white border border-gray-700">View all music</Link>
              <Link href={m.profileUrl} className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white border-2 border-pink-500">View more from {m.name.split(" ")[0]}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

