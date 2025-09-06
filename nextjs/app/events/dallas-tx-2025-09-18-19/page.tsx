import type { Metadata } from 'next';
import EventHeader from '@/components/sections/EventHeader';
import EventDetails from '@/components/sections/EventDetails';
import EventCta from '@/components/sections/EventCta';
import EventStructuredData from '@/components/EventStructuredData';
import Breadcrumb from '@/components/Breadcrumb';

export const metadata: Metadata = {
  title: 'Dallas Event — Chocolate & Art Show | September 18-19, 2025',
  description: 'Chocolate & Art Show Dallas at Lofty Spaces. September 18-19, 2025. Immersive art, live music, body painting, and artisan chocolate. 21+ event.',
  keywords: ['Chocolate Art Show Dallas', 'September 2025', 'Lofty Spaces', 'art event', 'live music', 'body painting', '21+ event', 'tickets'],
  openGraph: {
    title: 'Dallas Event — Chocolate & Art Show | September 18-19, 2025',
    description: 'Chocolate & Art Show Dallas at Lofty Spaces. September 18-19, 2025. Immersive art, live music, body painting, and artisan chocolate. 21+ event.',
    type: 'website',
    url: 'https://chocolateandartshow.com/events/dallas-tx-2025-09-18-19/',
    images: [
      {
        url: 'https://chocolateandartshow.com/images/gallery/hero-image.jpg',
        alt: 'Chocolate & Art Show Dallas Event',
      },
    ],
    siteName: 'Chocolate & Art Show',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@chocolateandartshow',
    title: 'Dallas Event — Chocolate & Art Show | September 18-19, 2025',
    description: 'Chocolate & Art Show Dallas at Lofty Spaces. September 18-19, 2025. Immersive art, live music, body painting, and artisan chocolate. 21+ event.',
    images: ['https://chocolateandartshow.com/images/gallery/hero-image.jpg'],
  },
};

export default function DallasEventPage() {
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Events', href: '/events' },
    { label: 'Dallas September 2025', href: '/events/dallas-tx-2025-09-18-19', current: true },
  ];

  return (
    <>
      <EventStructuredData />
      <main id="main-content">
        <Breadcrumb items={breadcrumbItems} />
        <EventHeader />
        <div className="container">
          <EventDetails />
          <EventCta />
        </div>
      </main>
    </>
  );
}
