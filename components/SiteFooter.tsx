import Link from "next/link";

export default function SiteFooter({ ticketUrl }: { ticketUrl?: string }) {
  return (
    <footer className="mt-16 border-t-2 border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Chocolate & Art Show</h4>
          <p className="text-white/70 text-sm mt-2 max-w-sm">An immersive, inclusive celebration of local artists, live music, and premium chocolate experiences.</p>
        </div>
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Explore</h4>
          <ul className="mt-2 space-y-1 text-white/80">
            <li><Link href="/faq" className="hover:underline">FAQ</Link></li>
            <li><a href="#sponsors" className="hover:underline">Sponsors</a></li>
            <li><a href="/admin" className="hover:underline">Admin</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-semibold tracking-tight">Houston Show</h4>
          <p className="text-white/70 text-sm mt-2">Tickets available now for the Houston edition of Chocolate & Art Show.</p>
          <a href={ticketUrl || "#"} className="inline-block mt-3 px-3 py-1.5 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Get Tickets</a>
        </div>
      </div>
      <div className="text-center text-white/50 text-sm py-6 border-t-2 border-white/10">© {new Date().getFullYear()} Chocolate & Art Show. All rights reserved.</div>
    </footer>
  );
}
