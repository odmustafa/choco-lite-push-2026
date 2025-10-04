"use client";

import Image from "next/image";
import { useState } from "react";

export default function FeaturedArtistClient({ images }: { images: string[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  if (!images?.length) return null;

  function openAt(i: number) { setIndex(i); setOpen(true); }
  function prev() { setIndex((i) => (i + images.length - 1) % images.length); }
  function next() { setIndex((i) => (i + 1) % images.length); }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {images.map((url, i) => (
          <button key={i} className="group relative border-2 border-white/15" onClick={() => openAt(i)}>
            <Image src={url} alt="Gallery" width={640} height={420} className="h-40 sm:h-44 w-full object-cover group-hover:opacity-90" />
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur flex items-center justify-center">
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <Image src={images[index]} alt="Featured" width={1600} height={900} className="max-h-[80vh] w-auto border-2 border-neon-pink" />
            <button onClick={() => setOpen(false)} className="absolute -top-12 right-0 px-3 py-1.5 border-2 border-white/30 hover:border-white/60">Close</button>
            <button onClick={prev} className="absolute top-1/2 -left-12 -translate-y-1/2 px-3 py-1.5 border-2 border-white/30 hover:border-white/60">Prev</button>
            <button onClick={next} className="absolute top-1/2 -right-12 -translate-y-1/2 px-3 py-1.5 border-2 border-white/30 hover:border-white/60">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}

