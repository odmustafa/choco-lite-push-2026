"use client";

import Image from "next/image";
import { useState } from "react";
import FullscreenLightbox from "./FullscreenLightbox";

export default function CarouselBand({
  images,
  heightClass = "h-64 sm:h-72 md:h-80 lg:h-96",
  className = "",
}: {
  images: string[];
  heightClass?: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  if (!images?.length) return null;

  return (
    <div className={`relative w-full ${heightClass} ${className}`}>
      {/* Slides */}
      {images.map((src, i) => (
        <div key={i} className={`absolute inset-0 transition-opacity duration-500 ${i===index ? 'opacity-100' : 'opacity-0'}`}>
          <Image src={src} alt={`slide ${i+1}`} fill priority={i===0} className="object-cover" />
        </div>
      ))}

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {images.map((_, i) => (
          <button key={i} aria-label={`Go to slide ${i+1}`} onClick={() => setIndex(i)} className={`w-2 h-2 rounded-full ${i===index ? 'bg-white' : 'bg-white/50'}`} />
        ))}
      </div>

      {/* Click to open fullscreen */}
      <button aria-label="Open gallery" onClick={() => setOpen(true)} className="absolute inset-0 z-0">
        <span className="sr-only">Open gallery</span>
      </button>

      {open && (
        <FullscreenLightbox images={images} startIndex={index} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

