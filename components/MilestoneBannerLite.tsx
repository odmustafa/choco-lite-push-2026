import Reveal from "@/components/ScrollReveal";

export default function MilestoneBannerLite() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <Reveal>
        <div className="border-2 border-white/15 bg-black/40 p-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-left text-3xl sm:text-4xl font-extrabold tracking-tight">
              <span className="text-neon-pink">16</span> Years — Strong
            </h2>
            <p className="mt-2 text-white/70 text-left">Celebrating a decade and a half of immersive art + music experiences.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
