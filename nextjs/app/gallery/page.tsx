import type { Metadata } from 'next';
import GalleryHeader from '@/components/sections/GalleryHeader';
import CityAlbums from '@/components/sections/CityAlbums';

export const metadata: Metadata = {
  title: 'Gallery — Chocolate & Art Show | Event Photos',
  description: 'Browse photos from Chocolate & Art Show events across different cities. See the immersive art experiences, performances, and community moments.',
  openGraph: {
    title: 'Gallery — Chocolate & Art Show',
    description: 'Browse photos from Chocolate & Art Show events across different cities. See the immersive art experiences, performances, and community moments.',
    url: 'https://chocolateandartshow.com/gallery',
  },
};

export default function GalleryPage() {
  return (
    <main id="main-content">
      <div className="container">
        <GalleryHeader />
        <CityAlbums />
      </div>
    </main>
  );
}
