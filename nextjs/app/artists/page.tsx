import type { Metadata } from 'next';
import ArtistsHeader from '@/components/sections/ArtistsHeader';
import ApplicationGrid from '@/components/sections/ApplicationGrid';
import InfoSection from '@/components/sections/InfoSection';
import { CtaBar } from '@/components/sections';

export const metadata: Metadata = {
  title: 'Artists — Chocolate & Art Show Dallas | Apply to Participate',
  description: 'Apply to showcase your art at Chocolate & Art Show Dallas. Join local artists, painters, sculptors, and performers for two nights of immersive art.',
  openGraph: {
    title: 'Artists — Chocolate & Art Show Dallas',
    description: 'Apply to showcase your art at Chocolate & Art Show Dallas. Join local artists, painters, sculptors, and performers for two nights of immersive art.',
    url: 'https://chocolateandartshow.com/artists',
  },
};

export default function ArtistsPage() {
  return (
    <main id="main-content">
      <div className="container">
        <ArtistsHeader />
        <ApplicationGrid />
        <InfoSection />
        <CtaBar />
      </div>
    </main>
  );
}
