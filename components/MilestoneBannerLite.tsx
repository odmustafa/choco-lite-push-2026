import Reveal from "@/components/ScrollReveal";

export default function MilestoneBannerLite() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <Reveal>
        <div className="border-2 border-white/15 bg-black/40 p-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">16 Years — Strong</h2>
          <p className="mt-2 text-white/70">Celebrating a decade and a half of immersive art + music experiences.</p>
        </div>
      </Reveal>
    </section>
  );
}
