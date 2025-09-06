import type { Metadata } from 'next';
import FaqHeader from '@/components/sections/FaqHeader';
import FaqSections from '@/components/sections/FaqSections';
import FaqCta from '@/components/sections/FaqCta';
import { CtaBar } from '@/components/sections';
import FaqStructuredData from '@/components/FaqStructuredData';

export const metadata: Metadata = {
  title: 'FAQ — Chocolate & Art Show Dallas | Frequently Asked Questions',
  description: 'Get answers to frequently asked questions about Chocolate & Art Show Dallas. Age requirements, tickets, venue info, and more.',
  keywords: ['FAQ', 'Chocolate Art Show', 'Dallas events', 'tickets', '21+ event', 'venue information', 'art show questions'],
  openGraph: {
    title: 'FAQ — Chocolate & Art Show Dallas | Frequently Asked Questions',
    description: 'Get answers to frequently asked questions about Chocolate & Art Show Dallas. Age requirements, tickets, venue info, and more.',
    type: 'website',
    url: 'https://chocolateandartshow.com/faq',
    images: [
      {
        url: 'https://chocolateandartshow.com/images/gallery/hero-image.jpg',
        alt: 'Chocolate & Art Show Dallas FAQ',
      },
    ],
    siteName: 'Chocolate & Art Show',
  },
  twitter: {
    card: 'summary',
    site: '@chocolateandartshow',
    title: 'FAQ — Chocolate & Art Show Dallas',
    description: 'Get answers to frequently asked questions about Chocolate & Art Show Dallas. Age requirements, tickets, venue info, and more.',
    images: ['https://chocolateandartshow.com/images/gallery/hero-image.jpg'],
  },
};

export default function FaqPage() {
  return (
    <>
      <FaqStructuredData />
      <main id="main-content">
        <div className="container">
          <FaqHeader />
          <FaqSections />
          <FaqCta />
          <CtaBar />
        </div>
      </main>
    </>
  );
}
