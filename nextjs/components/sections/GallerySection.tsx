'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface GalleryImage {
  src: string;
  alt: string;
}

const galleryImages: GalleryImage[] = [
  { src: '/images/gallery/01.jpg', alt: 'Chocolate and Art Show gallery image 1' },
  { src: '/images/gallery/02.jpg', alt: 'Chocolate and Art Show gallery image 2' },
  { src: '/images/gallery/03.jpg', alt: 'Chocolate and Art Show gallery image 3' },
  { src: '/images/gallery/04.jpg', alt: 'Chocolate and Art Show gallery image 4' },
  { src: '/images/gallery/05.jpg', alt: 'Chocolate and Art Show gallery image 5' },
  { src: '/images/gallery/06.jpg', alt: 'Chocolate and Art Show gallery image 6' },
];

export default function GallerySection() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  useEffect(() => {
    // Initialize gallery functionality
    // This will be enhanced with the actual gallery.js functionality later
  }, []);

  const openGallery = (index: number) => {
    setSelectedImage(index);
  };

  const closeGallery = () => {
    setSelectedImage(null);
  };

  const nextImage = useCallback(() => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % galleryImages.length);
    }
  }, [selectedImage]);

  const prevImage = useCallback(() => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === 0 ? galleryImages.length - 1 : selectedImage - 1);
    }
  }, [selectedImage]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (selectedImage === null) return;

      switch (event.key) {
        case 'Escape':
          closeGallery();
          break;
        case 'ArrowLeft':
          prevImage();
          break;
        case 'ArrowRight':
          nextImage();
          break;
      }
    };

    if (selectedImage !== null) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when lightbox is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedImage, nextImage, prevImage]);

  return (
    <>
      <section id="gallery" className="gallery-section" aria-label="Event gallery">
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            fontWeight: 800,
            marginBottom: '3rem',
            color: 'var(--white)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }}>
            Gallery
          </h2>
          <div className="gallery-grid">
            {galleryImages.map((image, index) => (
              <div
                key={index}
                className="gallery-item"
                onClick={() => openGallery(index)}
                onKeyDown={(e) => e.key === 'Enter' && openGallery(index)}
                tabIndex={0}
                role="button"
                aria-label={`Open gallery image ${index + 1}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={400}
                  height={300}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {selectedImage !== null && (
        <div
          className="gallery-lightbox"
          onClick={closeGallery}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery lightbox"
        >
          <div className="gallery-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="gallery-close" onClick={closeGallery} aria-label="Close gallery">
              ×
            </button>
            <button className="gallery-prev" onClick={prevImage} aria-label="Previous image">
              ‹
            </button>
            <Image
              src={galleryImages[selectedImage].src}
              alt={galleryImages[selectedImage].alt}
              width={800}
              height={600}
              className="gallery-lightbox-image"
            />
            <button className="gallery-next" onClick={nextImage} aria-label="Next image">
              ›
            </button>
            <div className="sr-only" aria-live="polite">
              Image {selectedImage + 1} of {galleryImages.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
