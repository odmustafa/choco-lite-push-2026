import type { Metadata } from 'next';
import EventsHeader from '@/components/sections/EventsHeader';
import EventsGrid from '@/components/sections/EventsGrid';

export const metadata: Metadata = {
  title: 'Shows — Chocolate and Art Show',
  description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
  openGraph: {
    title: 'Shows — Chocolate and Art Show',
    description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    type: 'website',
    url: 'https://chocolateandartshow.com/shows/',
    images: [
      {
        url: 'https://chocolateandartshow.com/images/gallery/hero-image.jpg',
        alt: 'Chocolate and Art Show Events',
      },
    ],
    siteName: 'Chocolate and Art Show',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@chocolateandartshow',
    title: 'Shows — Chocolate and Art Show',
    description: 'Chocolate and Art Show events across different cities. Find dates, venues, and tickets for immersive art experiences.',
    images: ['https://chocolateandartshow.com/images/gallery/hero-image.jpg'],
  },
};

export default function ShowsPage() {
  return (
    <main id="main-content">
      <div className="container">
        <EventsHeader />
        <EventsGrid />
      </div>
    </main>
  );
}
