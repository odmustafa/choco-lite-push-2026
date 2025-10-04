"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function FeaturedArtistClient({ images, fullBleed = false }: { images: string[]; fullBleed?: boolean }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  if (!images?.length) return null;

  function openAt(i: number) { setIndex(i); setOpen(true); }
  function prev() { setIndex((i) => (i + images.length - 1) % images.length); }
  function next() { setIndex((i) => (i + 1) % images.length); }

  // auto-advance every 6s, pause when modal is open
  useEffect(() => {
    if (open) return; // pause
    const id = setInterval(() => setIndex((i) => (i + 1) % images.length), 6000);
    return () => clearInterval(id);
  }, [open, images.length]);

  return (
    <div>
      {fullBleed ? (
        <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen">
          <div className="relative h-[48vh] min-h-[280px] max-h-[560px] overflow-hidden bg-black/40 border-y-2 border-white/15">
            <Image src={images[index]} alt="Featured" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 flex items-center justify-between px-2 sm:px-4">
              <button onClick={prev} className="px-3 py-1.5 border-2 border-white/30 hover:border-white/60 bg-black/30">Prev</button>
              <button onClick={next} className="px-3 py-1.5 border-2 border-white/30 hover:border-white/60 bg-black/30">Next</button>
            </div>
            <button onClick={() => setOpen(true)} className="absolute inset-0" aria-label="Open fullscreen" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {images.map((url, i) => (
            <button key={i} className="group relative border-2 border-white/15" onClick={() => openAt(i)}>
              <Image src={url} alt="Gallery" width={640} height={420} className="h-40 sm:h-44 w-full object-cover group-hover:opacity-90" />
            </button>
          ))}
        </div>
      )}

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
