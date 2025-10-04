import "@/styles/globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Monoton, Inter } from "next/font/google";
import InvisibleAdminTrigger from "@/components/InvisibleAdminTrigger";

const monoton = Monoton({ subsets: ["latin"], weight: "400" });
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Chocolate & Art Show — Houston",
  description: "Official Houston show — tickets, highlights, featured artist, and music spotlight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`bg-black text-white ${inter.className}`}>
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-black/50 border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className={`${monoton.className} text-2xl leading-none text-neon-pink`}>Chocolate & Art</Link>
            <nav className="hidden sm:flex gap-6 text-sm">
              <Link href="/">Home</Link>
              <Link href="/faq">FAQ</Link>
            </nav>
            <a href="https://www.eventbrite.com/e/1564455190589" className="px-3 py-1.5 border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black transition">Get Tickets</a>
          </div>
        </header>
        <main>{children}</main>
        {/* Invisible 5-click admin trigger */}
        <div aria-hidden="true">
          {/* Keep outside landmarks to avoid layout shifts */}
          {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
          <InvisibleAdminTrigger />
        </div>
      </body>
    </html>
  );
}
