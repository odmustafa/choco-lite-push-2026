import type { Metadata } from 'next';
import Link from 'next/link';
import EventsHeader from '@/components/sections/EventsHeader';
import EventsGrid from '@/components/sections/EventsGrid';

export const metadata: Metadata = {
  title: 'Events & Cities — Chocolate & Art Show',
  description: 'Chocolate & Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
  openGraph: {
    title: 'Events & Cities — Chocolate & Art Show',
    description: 'Chocolate & Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    type: 'website',
    url: 'https://chocolateandartshow.com/events/',
    images: [
      {
        url: 'https://chocolateandartshow.com/images/gallery/hero-image.jpg',
        alt: 'Chocolate & Art Show Events',
      },
    ],
    siteName: 'Chocolate & Art Show',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@chocolateandartshow',
    title: 'Events & Cities — Chocolate & Art Show',
    description: 'Chocolate & Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    images: ['https://chocolateandartshow.com/images/gallery/hero-image.jpg'],
  },
};

export default function EventsPage() {
  return (
    <main id="main-content">
      <div className="container">
        <EventsHeader />
        <EventsGrid />
      </div>
    </main>
  );
}
