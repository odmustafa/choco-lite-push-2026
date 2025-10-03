export default function HomePage() {
  return (
    <section className="relative isolate">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <div className="rounded-none border-2 border-white/15 p-8 bg-[radial-gradient(circle_at_20%_20%,rgba(255,46,189,0.08),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(255,122,214,0.06),transparent_35%)]">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Chocolate & Art Show 3 Houston</h1>
          <p className="mt-4 max-w-2xl text-white/80">
            A slimmed-down launch for the official site. Tickets available now.
          </p>
          <div className="mt-6 flex gap-4">
            <a href="https://www.eventbrite.com/e/1564455190589" className="px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Get Tickets</a>
            <a href="#featured-artist" className="px-4 py-2 border-2 border-white/20 hover:border-white/40 transition">Explore</a>
          </div>
        </div>
      </div>
    </section>
  );
}

