import Link from "next/link";

import Image from "next/image";

export default function SiteFooter({ ticketUrl }: { ticketUrl?: string }) {
  const year = new Date().getFullYear();
  const mcAction = process.env.NEXT_PUBLIC_MAILCHIMP_ACTION || ""; // supply in env for live submissions
  return (
    <footer className="mt-16 border-t-2 border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Newsletter (left) */}
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Get show updates in your inbox</h4>
          <form action={mcAction} method="post" target="_blank" noValidate className="mt-3 flex flex-col gap-3">
            <div className="flex items-stretch gap-2">
              <input
                type="email"
                name="EMAIL"
                required
                placeholder="you@example.com"
                className="min-w-0 flex-1 bg-black/40 border-2 border-white/15 px-3 py-2 placeholder-white/40 focus:outline-none focus:border-neon-pink"
                aria-label="Email address"
              />
              <button type="submit" className="px-4 py-2 bg-neon-pink text-black border-2 border-neon-pink font-semibold hover:shadow-[0_0_18px_rgba(255,46,189,.6)]">Subscribe</button>
            </div>
            <label className="inline-flex items-center gap-2 text-white/70 text-sm">
              <input type="checkbox" name="CONSENT" required className="h-4 w-4" /> I agree to receive emails and understand I can unsubscribe at any time.
            </label>
          </form>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Quick Links</h4>
          <ul className="mt-2 space-y-1 text-white/80">
            <li><a href={ticketUrl || "#"} className="hover:underline">Buy Tickets</a></li>
            <li><Link href="/faq" className="hover:underline">FAQ</Link></li>
          </ul>
        </div>

        {/* Get Involved */}
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Get Involved</h4>
          <ul className="mt-2 space-y-1 text-white/80">
            {/* <li><a href="/admin" className="hover:underline">Apply as Artist</a></li>
            <li><a href="/admin" className="hover:underline">Apply as Vendor</a></li>
            <li><a href="/admin" className="hover:underline">Meet our Exhibitors</a></li> */}
            <li><a href="/admin" className="hover:underline">Contact Us</a></li>
          </ul>
        </div>

        {/* Upcoming Show Card (right) */}
        <div className="border-2 border-white/15 bg-black/40 p-5">
          <h4 className="text-neon-pink font-bold uppercase tracking-wide">Upcoming Show:</h4>
          <p className="mt-2 font-semibold">Houston, TX</p>
          <ul className="mt-2 text-white/80 text-sm space-y-1">
            <li><span className="text-neon-pink">•</span> November 21–22, 2025</li>
            <li><span className="text-neon-pink">•</span> Garage HTX</li>
            <li><span className="text-neon-pink">•</span> 1201 Oliver Street #106, Houston, TX 77007</li>
            <li><span className="text-neon-pink">•</span> Doors: 7:00 PM</li>
          </ul>
          <div className="mt-4 text-center">
            <a href={ticketUrl || "#"} className="inline-block w-full sm:w-auto px-4 py-2 bg-neon-pink text-black border-2 border-neon-pink font-semibold hover:shadow-[0_0_18px_rgba(255,46,189,.6)]">Tickets</a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t-2 border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-white/70 text-sm">
            <div>© {year} Chocolate and Art Show. All rights reserved.</div>
            <div className="text-white/60">An immersive experience celebrating art, music, and artisan chocolate.</div>
          </div>
          <div className="flex items-center gap-2">
            {[
              { href: "https://facebook.com/chocolateandartshow", src: "/images/brand/ico/facebook.svg", alt: "Facebook" },
              { href: "https://instagram.com/chocolateandartshow", src: "/images/brand/ico/instagram.svg", alt: "Instagram" },
              { href: "https://youtube.com/@chocolateandartshow", src: "/images/brand/ico/youtube.svg", alt: "YouTube" },
              { href: "https://vimeo.com/chocolateandartshow", src: "/images/brand/ico/vimeo.svg", alt: "Vimeo" },
              { href: "https://tiktok.com/@chocolateandartshow", src: "/images/brand/ico/tiktok.svg", alt: "TikTok" },
              { href: "mailto:info@chocolateandartshow.com", src: "/images/brand/ico/mail.svg", alt: "Email" },
            ].map((i) => (
              <a key={i.alt} href={i.href} target="_blank" rel="noopener" className="inline-flex items-center justify-center h-9 w-9 border-2 border-white/10 bg-black/50 hover:border-white/30">
                <Image src={i.src} alt={i.alt} width={18} height={18} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}