import type { Metadata } from 'next';
import FaqHeader from '@/components/sections/FaqHeader';
import FaqSections from '@/components/sections/FaqSections';
import FaqCta from '@/components/sections/FaqCta';
import FaqStructuredData from '@/components/FaqStructuredData';

export const metadata: Metadata = {
  title: 'FAQ — Chocolate and Art Show Dallas | Frequently Asked Questions',
  description: 'Get answers to frequently asked questions about Chocolate and Art Show Dallas. Age requirements, tickets, venue info, and more.',
  keywords: ['FAQ', 'Chocolate Art Show', 'Dallas events', 'tickets', '21+ event', 'venue information', 'art show questions'],
  openGraph: {
    title: 'FAQ — Chocolate and Art Show Dallas | Frequently Asked Questions',
    description: 'Get answers to frequently asked questions about Chocolate and Art Show Dallas. Age requirements, tickets, venue info, and more.',
    type: 'website',
    url: 'https://chocolateandartshow.com/faq',
    images: [
      {
        url: 'https://media.chocolateandartshow.com/images/meta/choco-logo.png',
        alt: 'Chocolate and Art Show Dallas FAQ',
      },
    ],
    siteName: 'Chocolate and Art Show',
  },
  twitter: {
    card: 'summary',
    site: '@chocolateandartshow',
    title: 'FAQ — Chocolate and Art Show Dallas',
    description: 'Get answers to frequently asked questions about Chocolate and Art Show Dallas. Age requirements, tickets, venue info, and more.',
    images: ['https://media.chocolateandartshow.com/images/meta/choco-logo.png'],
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
          {/* <CtaBar /> */}
        </div>
      </main>
    </>
  );
}
