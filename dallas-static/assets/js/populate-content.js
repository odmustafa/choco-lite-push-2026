// Populate dynamic content from CONFIG
// This script loads data from config.js and populates the page with dynamic content
(function() {
  if (typeof CONFIG === 'undefined') {
    console.error('CONFIG not loaded - dynamic content will not be populated');
    return;
  }

  console.log('Populating dynamic content from CONFIG...');

  // Update page title and meta description
  document.title = CONFIG.seo.title;
  document.querySelector('meta[name="description"]').content = CONFIG.seo.description;

  // Update event details
  const eventDetails = document.querySelector('#details .muted');
  if (eventDetails) {
    eventDetails.textContent = `${CONFIG.event.dates.dayOfWeek} • ${CONFIG.event.times.display} • ${CONFIG.event.ageRequirement} only • ${CONFIG.event.parking}`;
  }

  // Update venue information
  const venueLocation = document.querySelector('#details .card h3');
  if (venueLocation && venueLocation.textContent === 'Location') {
    const venueContent = venueLocation.nextElementSibling;
    if (venueContent) {
      venueContent.innerHTML = `<strong>${CONFIG.event.venue.name}</strong><br>${CONFIG.event.venue.fullAddress}`;
    }
  }

  // Update all ticket links
  document.querySelectorAll('a[href*="eventbrite"]').forEach(link => {
    link.href = CONFIG.tickets.eventbriteUrl;
  });

  // Update music presenter
  const musicPresenter = document.querySelector('#music .muted');
  if (musicPresenter) {
    musicPresenter.textContent = `Presented by ${CONFIG.music.presenter}`;
  }

  // Update DJ lineup
  const artistDivs = document.querySelectorAll('#music .artist');
  CONFIG.music.artists.forEach((artist, index) => {
    if (artistDivs[index]) {
      const div = artistDivs[index];
      const img = div.querySelector('.img');
      const name = div.querySelector('h3');
      const genre = div.querySelector('p');
      const actions = div.querySelectorAll('.actions a');
      
      if (img) img.style.setProperty('--img', `url(${artist.image})`);
      if (name) name.textContent = artist.name;
      if (genre) genre.textContent = artist.genre;
      if (actions[0]) actions[0].href = artist.profileUrl;
      if (actions[1]) actions[1].href = artist.liveUrl;
    }
  });

  // Update artist submission mailto link
  const artistSubmitBtn = document.querySelector('#artists .btn');
  if (artistSubmitBtn) {
    artistSubmitBtn.href = `mailto:${CONFIG.contact.email}?subject=${encodeURIComponent(CONFIG.contact.artistSubmission.subject)}&body=${encodeURIComponent(CONFIG.contact.artistSubmission.body)}`;
  }

  // Update vendor submission mailto link
  const vendorSubmitBtn = document.querySelector('#vendors .btn');
  if (vendorSubmitBtn) {
    vendorSubmitBtn.href = `mailto:${CONFIG.contact.email}?subject=${encodeURIComponent(CONFIG.contact.vendorSubmission.subject)}&body=${encodeURIComponent(CONFIG.contact.vendorSubmission.body)}`;
  }

  // Update social media links
  const socialLinks = document.querySelectorAll('#contact a[href*="instagram"], a[href*="facebook"]');
  socialLinks.forEach(link => {
    if (link.href.includes('instagram')) link.href = CONFIG.social.instagram;
    if (link.href.includes('facebook')) link.href = CONFIG.social.facebook;
  });

  console.log('Dynamic content populated successfully!');
})();

