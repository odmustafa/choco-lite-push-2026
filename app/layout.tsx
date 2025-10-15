import "@/styles/globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Monoton, Inter } from "next/font/google";
import InvisibleAdminTrigger from "@/components/InvisibleAdminTrigger";

const monoton = Monoton({ subsets: ["latin"], weight: "400" });
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Chocolate and Art Show — Houston",
  description: "Official Houston show — tickets, highlights, featured artist, and music spotlight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`bg-black text-white ${inter.className}`}>
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-black/50 border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2" aria-label="Chocolate & Art">
              <Image src="/images/brand/choco-logo.png" alt="Chocolate & Art" width={240} height={150} className="h-10 sm:h-12 w-auto" />
            </Link>
            <div className="ml-auto flex items-center gap-4">
              <nav className="hidden sm:flex gap-6 text-sm items-center text-white/90">
                <Link href="/">Home</Link>
                <Link href="/faq">FAQ</Link>
              </nav>
              <a href="https://www.eventbrite.com/e/1564455190589" className="px-3 py-1.5 border-2 border-neon-pink bg-neon-pink text-black hover:shadow-[0_0_24px_rgba(255,46,189,.6)] hover:brightness-110 transition-colors">Get Tickets</a>
            </div>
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
