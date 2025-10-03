import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_10%_10%,rgba(255,46,189,0.08),transparent_60%),radial-gradient(80%_60%_at_90%_0%,rgba(255,122,214,0.06),transparent_55%)]" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="border-2 border-white/15 p-8 sm:p-12 bg-black/50">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Chocolate & Art Show — Houston</h1>
            <p className="mt-4 max-w-2xl text-white/80">A slimmed-down launch for the official site. Tickets available now.</p>
            <div className="mt-6 flex gap-4">
              <a href="https://www.eventbrite.com/e/1564455190589" className="px-4 py-2 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Get Tickets</a>
              <a href="#sponsors" className="px-4 py-2 border-2 border-white/20 hover:border-white/40 transition">Explore</a>
            </div>
          </div>
        </div>
      </section>

      <section id="sponsors" className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <h2 className="text-xl font-semibold tracking-tight">Sponsors</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-8 items-center">
          <Link href="https://www.topochico.com" className="justify-self-center" aria-label="Topo Chico">
            <Image src="https://cdn.brandfetch.io/idMOYAmnVb/w/924/h/426/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1756780799067" alt="Topo Chico" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
          <Link href="https://www.drpepper.com" className="justify-self-center" aria-label="Dr Pepper">
            <Image src="https://cdn.brandfetch.io/id1HCpq_A9/w/800/h/526/theme/light/logo.png?c=1bxid64Mup7aczewSAYMX&t=1741323142161" alt="Dr Pepper" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
          <Link href="https://www.drinkbodyarmor.com/core/" className="justify-self-center" aria-label="Core Hydration">
            <Image src="https://cdn.brandfetch.io/idtp0A7uVD/w/800/h/282/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1759116716969" alt="Core Hydration" width={240} height={120} className="opacity-90 hover:opacity-100 transition" />
          </Link>
        </div>
      </section>
    </>
  );
}
