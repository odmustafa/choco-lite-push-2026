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
  description: "Official Houston show — tickets, details, featured artist, and music spotlight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`bg-black text-white ${inter.className}`}>
      <head>
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '4292842661041534');
fbq('track', 'PageView');
            `,
          }}
        />
        {/* End Meta Pixel Code */}
      </head>
      <body className="min-h-screen antialiased">
        {/* Meta Pixel Code - noscript fallback */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=4292842661041534&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* End Meta Pixel Code */}
        <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-black/50 border-b border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2" aria-label="Chocolate and Art">
              <Image src="/images/brand/choco-logo.png" alt="Chocolate and Art" width={240} height={150} className="h-10 sm:h-12 w-auto" />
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
