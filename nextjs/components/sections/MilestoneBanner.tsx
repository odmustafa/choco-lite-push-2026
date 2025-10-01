"use client";

export default function MilestoneBanner() {
  return (
    <section aria-labelledby="years-strong" className="relative px-4 sm:px-6 md:px-8 py-12 sm:py-16 md:py-20">
      <div className="max-w-6xl mx-auto">
        <h2 id="years-strong" className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
          <span className="text-[#ff2ebd] drop-shadow-[0_0_12px_rgba(255,46,189,0.6)]">16</span>
          <span className="text-white"> Years &mdash; </span>
          <span className="text-white">Strong</span>
        </h2>
        <p className="mt-4 text-gray-300 text-base sm:text-lg max-w-3xl">
          Thousands of artists, millions of moments. A traveling art party that keeps growing.
        </p>
      </div>
    </section>
  );
}

