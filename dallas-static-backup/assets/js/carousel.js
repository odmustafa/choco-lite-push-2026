// Gallery Carousel
// Auto-scrolling image carousel with fullscreen modal
(function() {
  if (typeof CONFIG === 'undefined') {
    console.error('CONFIG not loaded - carousel will not initialize');
    return;
  }

  // Gallery images from CONFIG
  const galleryImages = [];
  for (let i = 1; i <= CONFIG.gallery.imageCount; i++) {
    galleryImages.push(`${CONFIG.gallery.baseUrl}${i}${CONFIG.gallery.imageExtension}`);
  }

  const carouselWrapper = document.getElementById('carouselWrapper');
  const carouselDots = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const fullscreenModal = document.getElementById('fullscreenModal');
  const fullscreenImage = document.getElementById('fullscreenImage');
  const closeModal = document.getElementById('closeModal');

  let currentIndex = 0;
  let autoScrollInterval;
  let isAutoScrollPaused = false;

  // Build carousel slides
  galleryImages.forEach((imgSrc, index) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = `Dallas gallery image ${index + 1}`;
    img.loading = 'lazy';
    img.addEventListener('click', () => openFullscreen(imgSrc));
    slide.appendChild(img);
    carouselWrapper.appendChild(slide);

    // Create dot
    const dot = document.createElement('div');
    dot.className = 'carousel-dot';
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(index));
    carouselDots.appendChild(dot);
  });

  function updateCarousel() {
    const offset = -currentIndex * 100;
    carouselWrapper.style.transform = `translateX(${offset}%)`;

    // Update dots
    document.querySelectorAll('.carousel-dot').forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    updateCarousel();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    updateCarousel();
  }

  function goToSlide(index) {
    currentIndex = index;
    updateCarousel();
  }

  function startAutoScroll() {
    if (!isAutoScrollPaused) {
      autoScrollInterval = setInterval(nextSlide, 4000);
    }
  }

  function stopAutoScroll() {
    clearInterval(autoScrollInterval);
  }

  function pauseAutoScroll() {
    isAutoScrollPaused = true;
    stopAutoScroll();
  }

  function resumeAutoScroll() {
    isAutoScrollPaused = false;
    startAutoScroll();
  }

  // Navigation buttons
  prevBtn.addEventListener('click', () => {
    pauseAutoScroll();
    prevSlide();
  });

  nextBtn.addEventListener('click', () => {
    pauseAutoScroll();
    nextSlide();
  });

  // Pause on hover
  const carouselContainer = document.getElementById('carousel');
  carouselContainer.addEventListener('mouseenter', stopAutoScroll);
  carouselContainer.addEventListener('mouseleave', () => {
    if (!isAutoScrollPaused) startAutoScroll();
  });

  // Fullscreen functionality
  function openFullscreen(imgSrc) {
    fullscreenImage.src = imgSrc;
    fullscreenModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    pauseAutoScroll();
  }

  function closeFullscreen() {
    fullscreenModal.classList.remove('active');
    document.body.style.overflow = '';
    resumeAutoScroll();
  }

  closeModal.addEventListener('click', closeFullscreen);
  fullscreenModal.addEventListener('click', (e) => {
    if (e.target === fullscreenModal) closeFullscreen();
  });

  // ESC key to close fullscreen
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fullscreenModal.classList.contains('active')) {
      closeFullscreen();
    }
  });

  // Start auto-scroll
  startAutoScroll();
  
  console.log(`Carousel initialized with ${galleryImages.length} images`);
})();

