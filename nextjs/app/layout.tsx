import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { monoton, inter } from "@/lib/fonts";
import { Layout } from "@/components/layout";
import { ConvexClientProvider } from "@/components/providers/ConvexProvider";
import StructuredData from "@/components/StructuredData";
import PageTransition from "@/components/ui/PageTransition";
import "./globals.css";
import "../styles/file-upload.css";

export const metadata: Metadata = {
  title: "Chocolate and Art Show — Dallas | September 18-19, 2025",
  description: "Immersive art, live music, body painting, and artisan chocolate. Two nights in Dallas at Lofty Spaces. 21+ event featuring local artists and DJs.",
  keywords: ["art show", "Dallas events", "chocolate tasting", "body painting", "live music", "21+ event", "local artists", "immersive experience", "gallery night", "cultural event"],
  authors: [{ name: "Chocolate and Art Show" }],
  openGraph: {
    title: "Chocolate and Art Show — Dallas | September 18-19, 2025",
    description: "Immersive art, live music, body painting, and artisan chocolate. Two nights in Dallas at Lofty Spaces. 21+ event featuring local artists and DJs.",
    type: "website",
    url: "https://chocolateandartshow.com/",
    images: [
      {
        url: "https://media.chocolateandartshow.com/images/meta/choco-logo.png",
        width: 1200,
        height: 630,
        alt: "Chocolate and Art Show Dallas - Immersive art experience",
      },
    ],
    siteName: "Chocolate and Art Show",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@chocolateandartshow",
    creator: "@chocolateandartshow",
    title: "Chocolate and Art Show — Dallas | September 18-19, 2025",
    description: "Immersive art, live music, body painting, and artisan chocolate. Two nights in Dallas at Lofty Spaces. 21+ event featuring local artists and DJs.",
    images: ["https://media.chocolateandartshow.com/images/meta/choco-logo.png"],
  },
  icons: {
    icon: "/images/brand/choco-logo.png",
    apple: "/images/brand/choco-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${monoton.variable} ${inter.variable}`}>
        <head>
          <StructuredData />
        </head>
        <body>
          <ConvexClientProvider>
            <Layout>
              {/* Page-level transition wrapper */}
              <PageTransition>{children}</PageTransition>
            </Layout>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
