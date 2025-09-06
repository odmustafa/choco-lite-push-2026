/**
 * Gallery Lightbox Implementation
 * Features: tap anywhere→next, closes after 6 images or X button, ESC closes, focus trap
 */
(function() {
  'use strict';

  const GALLERY_IMAGES = [
    'assets/images/gallery/01.jpg',
    'assets/images/gallery/02.jpg', 
    'assets/images/gallery/03.jpg',
    'assets/images/gallery/04.jpg',
    'assets/images/gallery/05.jpg',
    'assets/images/gallery/06.jpg'
  ];

  let currentIndex = 0;
  let lightbox = null;
  let isOpen = false;
  let focusableElements = [];
  let previousFocus = null;

  // Create lightbox HTML
  function createLightbox() {
    const lightboxHTML = `
      <div class="gallery-lightbox" id="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Image gallery">
        <div class="gallery-lightbox__backdrop"></div>
        <div class="gallery-lightbox__container">
          <button class="gallery-lightbox__close" aria-label="Close gallery">
            <span aria-hidden="true">&times;</span>
          </button>
          <div class="gallery-lightbox__content">
            <img class="gallery-lightbox__image" src="" alt="" />
            <div class="gallery-lightbox__counter">
              <span class="gallery-lightbox__current">1</span> / <span class="gallery-lightbox__total">6</span>
            </div>
          </div>
          <div class="gallery-lightbox__instructions">
            <p>Tap anywhere to advance • ESC to close</p>
          </div>
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', lightboxHTML);
    lightbox = document.getElementById('gallery-lightbox');
    
    // Set up event listeners
    setupEventListeners();
  }

  function setupEventListeners() {
    const closeBtn = lightbox.querySelector('.gallery-lightbox__close');
    const backdrop = lightbox.querySelector('.gallery-lightbox__backdrop');
    const container = lightbox.querySelector('.gallery-lightbox__container');

    // Close button
    closeBtn.addEventListener('click', closeLightbox);

    // Click anywhere to advance (except close button)
    container.addEventListener('click', (e) => {
      if (e.target !== closeBtn && !closeBtn.contains(e.target)) {
        nextImage();
      }
    });

    // Backdrop click to close
    backdrop.addEventListener('click', closeLightbox);

    // Keyboard navigation
    document.addEventListener('keydown', handleKeydown);

    // Prevent scrolling when lightbox is open
    lightbox.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    lightbox.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  function handleKeydown(e) {
    if (!isOpen) return;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        closeLightbox();
        break;
      case 'ArrowRight':
      case ' ':
        e.preventDefault();
        nextImage();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        previousImage();
        break;
      case 'Tab':
        e.preventDefault();
        trapFocus(e);
        break;
    }
  }

  function trapFocus(e) {
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
      }
    }
  }

  function updateFocusableElements() {
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    focusableElements = Array.from(lightbox.querySelectorAll(focusableSelectors));
  }

  function openLightbox(startIndex = 0) {
    if (!lightbox) createLightbox();
    
    currentIndex = startIndex;
    isOpen = true;
    previousFocus = document.activeElement;
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Show lightbox
    lightbox.style.display = 'flex';
    lightbox.offsetHeight; // Force reflow
    lightbox.classList.add('gallery-lightbox--open');
    
    // Update image and focus
    updateImage();
    updateFocusableElements();
    
    // Focus close button
    const closeBtn = lightbox.querySelector('.gallery-lightbox__close');
    closeBtn.focus();
  }

  function closeLightbox() {
    if (!isOpen) return;
    
    isOpen = false;
    
    // Hide lightbox
    lightbox.classList.remove('gallery-lightbox--open');
    
    setTimeout(() => {
      lightbox.style.display = 'none';
      document.body.style.overflow = '';
      
      // Restore focus
      if (previousFocus) {
        previousFocus.focus();
      }
    }, 300);
  }

  function nextImage() {
    currentIndex++;
    
    // Close after viewing all 6 images
    if (currentIndex >= GALLERY_IMAGES.length) {
      closeLightbox();
      return;
    }
    
    updateImage();
  }

  function previousImage() {
    if (currentIndex > 0) {
      currentIndex--;
      updateImage();
    }
  }

  function updateImage() {
    const img = lightbox.querySelector('.gallery-lightbox__image');
    const current = lightbox.querySelector('.gallery-lightbox__current');
    
    img.src = GALLERY_IMAGES[currentIndex];
    img.alt = `Gallery image ${currentIndex + 1} of ${GALLERY_IMAGES.length}`;
    current.textContent = currentIndex + 1;
  }

  // Public API
  window.Gallery = {
    open: openLightbox,
    close: closeLightbox
  };

  // Auto-initialize gallery triggers
  document.addEventListener('DOMContentLoaded', () => {
    const galleryTriggers = document.querySelectorAll('[data-gallery-trigger]');
    
    galleryTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(index);
      });
    });
  });

})();
