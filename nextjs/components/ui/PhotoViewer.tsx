'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface PhotoViewerProps {
  images: string[];
  currentImage: string;
  onClose: () => void;
}

export default function PhotoViewer({ images, currentImage, onClose }: PhotoViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Find the current image index
  useEffect(() => {
    const index = images.findIndex(img => img === currentImage);
    setCurrentIndex(index >= 0 ? index : 0);
  }, [images, currentImage]);

  // Navigation functions
  const goToPrevious = useCallback(() => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1));
    setIsLoading(true);
  }, [images.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0));
    setIsLoading(true);
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          goToPrevious();
          break;
        case 'ArrowRight':
          goToNext();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, goToPrevious, goToNext]);

  // Prevent body scroll when viewer is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="photo-viewer-overlay" onClick={handleBackdropClick}>
      <div className="photo-viewer-container">
        {/* Close button */}
        <button
          className="photo-viewer-close"
          onClick={onClose}
          aria-label="Close photo viewer"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 6L6 18M6 6L18 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Navigation buttons */}
        {images.length > 1 && (
          <>
            <button
              className="photo-viewer-nav photo-viewer-prev"
              onClick={goToPrevious}
              aria-label="Previous photo"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              className="photo-viewer-nav photo-viewer-next"
              onClick={goToNext}
              aria-label="Next photo"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18L15 12L9 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </>
        )}

        {/* Photo counter */}
        {images.length > 1 && (
          <div className="photo-viewer-counter">
            {currentIndex + 1} / {images.length}
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="photo-viewer-loading">
            <div className="loading-spinner"></div>
          </div>
        )}

        {/* Main image */}
        <div className="photo-viewer-image-container">
          <Image
            src={images[currentIndex]}
            alt={`Photo ${currentIndex + 1} of ${images.length}`}
            width={1200}
            height={800}
            className="photo-viewer-image"
            style={{ objectFit: 'contain' }}
            onLoad={handleImageLoad}
            priority
          />
        </div>
      </div>
    </div>
  );
}
