'use client';

import { useState } from 'react';
import Image from 'next/image';
import PhotoViewer from '@/components/ui/PhotoViewer';

// Dallas gallery images (WebP format for better performance)
const dallasImages = [
  '/images/gallery/dallas/webp/BEST of BEST.webp',
  '/images/gallery/dallas/webp/Amazing  2.webp',
  '/images/gallery/dallas/webp/amazinggg.webp',
  '/images/gallery/dallas/webp/besttt.webp',
  '/images/gallery/dallas/webp/IMG_5746.webp',
  '/images/gallery/dallas/webp/IMG_6083.webp',
  '/images/gallery/dallas/webp/Img00042.webp',
  '/images/gallery/dallas/webp/Img00059.webp',
  '/images/gallery/dallas/webp/Img00071.webp',
  '/images/gallery/dallas/webp/Img00087.webp',
  '/images/gallery/dallas/webp/Img00120.webp',
  '/images/gallery/dallas/webp/Img00137.webp',
  '/images/gallery/dallas/webp/Img00147.webp',
  '/images/gallery/dallas/webp/amazin 2.webp',
  '/images/gallery/dallas/webp/amazing 3.webp',
  '/images/gallery/dallas/webp/best 10.webp',
  '/images/gallery/dallas/webp/body.webp',
  '/images/gallery/dallas/webp/body2.webp',
  '/images/gallery/dallas/webp/couple.webp',
  '/images/gallery/dallas/webp/friends.webp',
  '/images/gallery/dallas/webp/good.webp',
  '/images/gallery/dallas/webp/group 5.webp',
];

interface CityAlbum {
  city: string;
  images: string[];
  eventDate: string;
  description: string;
}

const cityAlbums: CityAlbum[] = [
  {
    city: 'Dallas, TX',
    images: dallasImages,
    eventDate: 'September 2024',
    description: 'Our inaugural Dallas show featuring local artists, immersive installations, and artisan chocolate experiences.',
  },
];

export default function CityAlbums() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<string[]>([]);

  const openPhotoViewer = (image: string, album: string[]) => {
    setSelectedImage(image);
    setSelectedAlbum(album);
  };

  const closePhotoViewer = () => {
    setSelectedImage(null);
    setSelectedAlbum([]);
  };

  return (
    <>
      <section className="gallery-albums">
        <div className="albums-grid">
          {cityAlbums.map((album) => (
            <div key={album.city} className="album-card">
              <div className="album-header">
                <h2 className="album-title">{album.city}</h2>
                <div className="album-meta">
                  <span className="album-date">{album.eventDate}</span>
                  <span className="album-count">{album.images.length} photos</span>
                </div>
                <p className="album-description">{album.description}</p>
              </div>

              <div className="photo-grid">
                {album.images.slice(0, 12).map((image, index) => (
                  <button
                    key={index}
                    className="photo-item"
                    onClick={() => openPhotoViewer(image, album.images)}
                    aria-label={`View photo ${index + 1} from ${album.city}`}
                  >
                    <Image
                      src={image}
                      alt={`${album.city} event photo ${index + 1}`}
                      width={300}
                      height={300}
                      className="photo-image"
                      style={{ objectFit: 'cover' }}
                    />
                  </button>
                ))}

                {album.images.length > 12 && (
                  <button
                    className="photo-item more-photos"
                    onClick={() => openPhotoViewer(album.images[12], album.images)}
                    aria-label={`View all ${album.images.length} photos from ${album.city}`}
                  >
                    <Image
                      src={album.images[12]}
                      alt={`${album.city} event photo 13`}
                      width={300}
                      height={300}
                      className="photo-image"
                      style={{ objectFit: 'cover' }}
                    />
                    <div className="more-overlay">
                      <span className="more-text">+{album.images.length - 12}</span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedImage && (
        <PhotoViewer
          images={selectedAlbum}
          currentImage={selectedImage}
          onClose={closePhotoViewer}
        />
      )}
    </>
  );
}
