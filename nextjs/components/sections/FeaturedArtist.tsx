"use client";

import Image from "next/image";
import Link from "next/link";
import CarouselBand from "@/components/ui/CarouselBand";

type Spotlight = {
  name: string;
  city: string;
  state: string;
  blurb: string;
  headshotUrl: string;
  galleryUrls: string[]; // up to 3
  profileUrl: string;
};

export default function FeaturedArtist({ spotlight }: { spotlight?: Spotlight | null }) {
  const s = spotlight;
  if (!s) return null;

  return (
    <section aria-labelledby="featured-artist" className="relative w-full">
      {/* Full-width fixed-height carousel background */}
      <CarouselBand images={s.galleryUrls?.slice(0,3) || []} heightClass="h-64 sm:h-72 md:h-80 lg:h-[26rem]" className="bg-gray-800" />

      {/* Overlay content band */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="container mx-auto h-full px-4 sm:px-6 md:px-8 flex items-center">
          <div className="pointer-events-auto max-w-xl bg-black/60 border-2 border-white/10 p-6 sm:p-8">
            <div className="text-[#ff2ebd] font-extrabold text-2xl sm:text-3xl tracking-tight drop-shadow-[0_0_12px_rgba(255,46,189,0.5)]">FEATURED ARTIST</div>
            <div className="mt-1 text-white text-2xl sm:text-3xl font-semibold">{s.name}</div>
            <div className="text-gray-300 text-sm sm:text-base">{s.city}, {s.state}</div>
            <p className="mt-4 text-gray-200 leading-7 line-clamp-4">{s.blurb}</p>

            <div className="mt-4 flex gap-3">
              <Link href={s.profileUrl} className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white border-2 border-pink-500">
                View more from {s.name.split(" ")[0]}
              </Link>
              <Link href="/exhibitors" className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white border border-gray-700">
                View all artists and vendors
              </Link>
            </div>
          </div>

          {/* Headshot chip */}
          <div className="hidden md:block relative ml-6">
            <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-pink-500 shadow-[0_0_20px_rgba(255,46,189,0.5)]">
              <Image src={s.headshotUrl} alt={`${s.name} headshot`} width={112} height={112} className="object-cover w-full h-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

