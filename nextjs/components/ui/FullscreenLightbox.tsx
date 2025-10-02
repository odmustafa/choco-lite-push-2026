"use client";

import { useState, useEffect } from "react";

export default function FullscreenLightbox({
  images,
  startIndex = 0,
  onClose,
}: {
  images: string[];
  startIndex?: number;
  onClose: () => void;
}) {
  const [i, setI] = useState(startIndex);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((p) => (p + 1) % images.length);
      if (e.key === "ArrowLeft") setI((p) => (p - 1 + images.length) % images.length);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [images.length, onClose]);

  if (!images.length) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center">
      {/* Backdrop click to close */}
      <button aria-label="Close" onClick={onClose} className="absolute top-4 right-4 text-white text-2xl">×</button>
      {/* Prev/Next */}
      <button
        aria-label="Previous"
        onClick={() => setI((p) => (p - 1 + images.length) % images.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-3xl"
      >
        ‹
      </button>
      <button
        aria-label="Next"
        onClick={() => setI((p) => (p + 1) % images.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-3xl"
      >
        ›
      </button>
      {/* Image */}
      <img src={images[i]} alt="artwork" className="max-h-[85vh] max-w-[90vw] object-contain rounded border border-white/10" />
      {/* Dots */}
      <div className="absolute bottom-6 flex gap-2">
        {images.map((_, idx) => (
          <button key={idx} aria-label={`Go to image ${idx+1}`} onClick={() => setI(idx)} className={`w-2.5 h-2.5 rounded-full ${i===idx? 'bg-white':'bg-white/40'}`} />
        ))}
      </div>
    </div>
  );
}

