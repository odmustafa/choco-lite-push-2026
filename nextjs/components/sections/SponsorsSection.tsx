import Image from "next/image";

export default function SponsorsSection() {
  const sponsors = [
    // Use local SVGs currently in public/images/sponsors; swap to official PNGs when provided
    { name: "Dr Pepper", src: "/images/sponsors/dr-pepper.svg", width: 320, height: 120 },
    { name: "Topo Chico", src: "/images/sponsors/topo-chico.svg", width: 320, height: 120 },
    { name: "Core Hydration", src: "/images/sponsors/core-hydration.svg", width: 320, height: 120 },
  ];

  return (
    <section aria-labelledby="past-sponsors" className="container my-16">
      <h2 id="past-sponsors" className="text-center text-white text-2xl md:text-3xl font-bold mb-8">
        Check out our past sponsors
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {sponsors.map((s) => (
          <div
            key={s.name}
            className="flex items-center justify-center p-8 bg-[var(--color-card-bg)] border-2 border-[var(--color-card-border)] rounded-none"
            aria-label={`${s.name} logo`}
          >
            {/* Use Next/Image for perf and constrain box; recolor to single color with CSS filter */}
            <Image
              src={s.src}
              alt={s.name}
              width={s.width}
              height={s.height}
              className="sponsor-logo-colored w-full h-auto max-w-[260px] md:max-w-[300px] object-contain"
              priority={false}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
