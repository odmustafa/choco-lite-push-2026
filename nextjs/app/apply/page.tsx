import type { Metadata } from 'next';
import ArtistsHeader from '@/components/sections/ArtistsHeader';
import NotificationBanner from '@/components/sections/NotificationBanner';
import ApplicationGrid from '@/components/sections/ApplicationGrid';
import InfoSection from '@/components/sections/InfoSection';
import { CtaBar } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Apply — Chocolate and Art Show | Artists & Vendors',
  description: 'Apply to participate in Chocolate and Art Show as an artist or vendor. Join our immersive art experience in cities across the country.',
  openGraph: {
    title: 'Apply — Chocolate and Art Show | Artists & Vendors',
    description: 'Apply to participate in Chocolate and Art Show as an artist or vendor. Join our immersive art experience in cities across the country.',
    url: 'https://chocolateandartshow.com/apply',
  },
};

export default function ApplyPage() {
  return (
    <main id="main-content">
      <div className="container">
        <ArtistsHeader />
        <NotificationBanner />
        <ApplicationGrid />
        <InfoSection />
        <CtaBar />
      </div>
    </main>
  );
}
