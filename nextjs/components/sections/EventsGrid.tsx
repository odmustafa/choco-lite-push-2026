'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { TicketIcon } from '@heroicons/react/24/outline';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';

export default function EventsGrid() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  // Sticky ticket button state
  const [isTicketSticky, setIsTicketSticky] = useState(false);
  const [, setScrollY] = useState(0);
  const [isWiggling, setIsWiggling] = useState(false);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const ticketButtonRef = useRef<HTMLDivElement>(null);

  const openNotificationModal = (city: string) => {
    setSelectedCity(city);
    setIsModalOpen(true);
    setEmail('');
    setSubmitMessage('');
  };

  const openDetailsModal = (city: string) => {
    setSelectedCity(city);
    setIsDetailsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCity('');
    setEmail('');
    setSubmitMessage('');
  };

  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedCity('');
    setIsTicketSticky(false);
    setScrollY(0);
    setIsWiggling(false);
  };

  // Handle scroll in modal to manage sticky ticket button
  const handleModalScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const scrollTop = target.scrollTop;
    const ticketButton = ticketButtonRef.current;
    const modalContent = modalContentRef.current;

    if (ticketButton && modalContent) {
      const buttonRect = ticketButton.getBoundingClientRect();
      const modalRect = target.getBoundingClientRect();
      const buttonTop = buttonRect.top - modalRect.top + scrollTop;

      // Check if button is about to scroll out of view (with some offset)
      const shouldBeSticky = scrollTop > buttonTop - 100;
      const wasSticky = isTicketSticky;

      // Update sticky state
      setIsTicketSticky(shouldBeSticky);
      setScrollY(scrollTop);

      // Add/remove class for content shifting
      if (shouldBeSticky && !wasSticky) {
        modalContent.classList.add('has-sticky-ticket');
      } else if (!shouldBeSticky && wasSticky) {
        modalContent.classList.remove('has-sticky-ticket');
        // Trigger wiggle animation when button returns
        setIsWiggling(true);
        setTimeout(() => setIsWiggling(false), 500);
      }
    }
  };

  // Reset sticky state when modal opens
  useEffect(() => {
    if (isDetailsModalOpen) {
      setIsTicketSticky(false);
      setScrollY(0);
    }
  }, [isDetailsModalOpen]);

  // Upcoming shows from Convex (for canonical slug URLs)
  type ShowSlugInfo = { slugCity?: string; slugYear?: number; slugDate?: string };
  const shows = useQuery(api.shows.getUpcomingShows, { limit: 10 }) as (ShowSlugInfo[] | undefined);
  const urlForCity = (slugCity: string) => {
    const s = shows?.find(x => x.slugCity === slugCity && !!x.slugYear && !!x.slugDate);
    return s && s.slugYear && s.slugCity && s.slugDate
      ? `/shows/${s.slugYear}/${s.slugCity}/${s.slugDate}`
      : '#';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call - replace with actual implementation
    try {
      // Here you would integrate with your email service (Convex, etc.)
      // await addToNotificationList(email, selectedCity);

      setSubmitMessage(`✅ Success! You'll be notified when ${selectedCity} tickets go on sale.`);
      setTimeout(() => {
        closeModal();
      }, 2000);
    } catch {
      setSubmitMessage('❌ Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const comingSoonCities = [
    'Los Angeles, CA',
    'Atlanta, GA',
    'Miami, FL',
    'Austin, TX',
    'Nashville, TN'
  ];

  return (
    <>
      <section className="cities-grid">
        {/* Dallas Event Card */}
        <article className="city-card">
          <div className="city-card__header">
            <h2 className="city-card__title">Dallas, TX</h2>
            <span className="city-card__status">On Sale</span>
          </div>

          <div className="city-card__details">
            <div className="city-card__detail">
              <strong>Dates:</strong> September 18-19, 2025
            </div>
            <div className="city-card__detail">
              <strong>Venue:</strong> Lofty Spaces
            </div>
            <div className="city-card__detail">
              <strong>Address:</strong> 816 Montgomery St, Dallas, TX 75215
            </div>
            <div className="city-card__detail">
              <strong>Age:</strong> 21+ (ID Required)
            </div>
            <div className="city-card__detail">
              <strong>Doors:</strong> 7:00 PM both nights
            </div>
          </div>

          <div className="city-card__actions">
            <a
              href="https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Get Tickets
            </a>
            <Link href={urlForCity('dallas')} className="btn btn-secondary">
              DETAILS
            </Link>
          </div>
        </article>

        {/* Houston Event Card */}
        <article className="city-card">
          <div className="city-card__header">
            <h2 className="city-card__title">Houston, TX</h2>
            <span className="city-card__status">On Sale</span>
          </div>

          <div className="city-card__details">
            <div className="city-card__detail">
              <strong>Dates:</strong> October 10-11, 2025
            </div>
            <div className="city-card__detail">
              <strong>Venue:</strong> Garage HTX
            </div>
            <div className="city-card__detail">
              <strong>Address:</strong> 1201 Oliver St #106, Houston, TX 77007
            </div>
            <div className="city-card__detail">
              <strong>Age:</strong> 21+ (ID Required)
            </div>
            <div className="city-card__detail">
              <strong>Time:</strong> 7:00 PM - 1:00 AM both nights
            </div>
          </div>

          <div className="city-card__actions">
            <a
              href="https://www.eventbrite.com/e/chocolate-and-art-show-houston-tickets-1564455190589"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Get Tickets
            </a>
            <Link href={urlForCity('houston')} className="btn btn-secondary">
              DETAILS
            </Link>
          </div>
        </article>
      </section>

      {/* Coming Soon Section */}
      <section className="coming-soon-section">
        <h2 className="coming-soon-title">Coming Soon...</h2>
        <p className="coming-soon-subtitle">
          We&apos;re expanding to more cities! Get notified when tickets become available in your area.
        </p>

        <div className="coming-soon-list">
          {comingSoonCities.map((city) => (
            <div key={city} className="coming-soon-item">
              <span className="coming-soon-city">{city}</span>
              <button
                onClick={() => openNotificationModal(city)}
                className="btn btn-notify"
              >
                Notify Me
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Notification Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal} aria-label="Close modal">
              ×
            </button>

            <h3 className="modal-title">Get Notified - {selectedCity}</h3>
            <p className="modal-subtitle">
              Be the first to know when tickets go on sale for {selectedCity}.
              You&apos;ll receive an exclusive early bird discount!
            </p>

            {submitMessage ? (
              <div className="modal-message">{submitMessage}</div>
            ) : (
              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="form-input"
                    placeholder="your@email.com"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn btn-secondary"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting || !email}
                  >
                    {isSubmitting ? 'Subscribing...' : 'Notify Me'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Event Details Modal */}
      {isDetailsModalOpen && (
        <div className="modal-overlay" onClick={closeDetailsModal}>
          <div
            className="modal-content modal-content--large"
            onClick={(e) => e.stopPropagation()}
            onScroll={handleModalScroll}
            ref={modalContentRef}
          >
            <button className="modal-close" onClick={closeDetailsModal} aria-label="Close modal">
              ×
            </button>

            {/* Sticky Ticket Icon */}
            {isTicketSticky && (
              <div className="sticky-ticket-icon">
                <a
                  href={selectedCity === 'Dallas, TX'
                    ? "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
                    : "https://www.eventbrite.com/e/chocolate-and-art-show-houston-tickets-1564455190589"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sticky-ticket-link"
                  aria-label="Get Tickets"
                >
                  <TicketIcon className="sticky-ticket-svg" />
                </a>
              </div>
            )}

            {selectedCity === 'Dallas, TX' && (
              <>
                <div className="modal-header">
                  <h3 className="modal-title">Chocolate and Art Show Dallas</h3>
                  <div className="modal-image">
                    <Image
                      src="/images/gallery/dallas/webp/BEST of BEST.webp"
                      alt="Dallas Chocolate and Art Show"
                      width={600}
                      height={200}
                      style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </div>

                  {/* Get Tickets Button - positioned high in modal */}
                  <div
                    className={`modal-actions modal-actions--top ${isTicketSticky ? 'modal-actions--shifted' : ''}`}
                    ref={selectedCity === 'Dallas, TX' ? ticketButtonRef : null}
                  >
                    <a
                      href="https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn btn-primary ${isTicketSticky ? 'btn--hidden' : ''} ${isWiggling && selectedCity === 'Dallas, TX' ? 'wiggle' : ''}`}
                    >
                      Get Tickets
                    </a>
                  </div>
                </div>

                <div className="modal-details">
                  <div className="detail-section">
                    <h4>Event Information</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <strong>Dates:</strong> Thursday & Friday, September 18-19, 2025
                      </div>
                      <div className="detail-item">
                        <strong>Venue:</strong> Lofty Spaces
                      </div>
                      <div className="detail-item">
                        <strong>Address:</strong> 816 Montgomery St, Dallas, TX 75215
                      </div>
                      <div className="detail-item">
                        <strong>Age Requirement:</strong> 21+ (Valid ID Required)
                      </div>
                      <div className="detail-item">
                        <strong>Doors Open:</strong> 7:00 PM both nights
                      </div>
                      <div className="detail-item">
                        <strong>Last Entry:</strong> 12:30 AM
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>What to Expect</h4>
                    <p>An immersive evening where art meets chocolate. Experience live painting, body art performances, interactive installations, and artisan chocolate tastings in an intimate gallery setting.</p>
                  </div>

                  <div className="detail-section">
                    <h4>Important Notes</h4>
                    <ul>
                      <li>This is a 21+ event - Valid government-issued photo ID required</li>
                      <li>No re-entry once you leave the venue</li>
                      <li>Limited capacity - advance tickets strongly recommended</li>
                      <li>Creative attire encouraged</li>
                    </ul>
                  </div>

                  <div className="detail-section">
                    <h4>Featured Artists</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <strong>Visual Artists:</strong> Local Dallas painters, sculptors, and mixed media artists
                      </div>
                      <div className="detail-item">
                        <strong>Body Artists:</strong> Live body painting performances throughout the evening
                      </div>
                      <div className="detail-item">
                        <strong>Live Music:</strong> Curated DJ sets and live performances
                      </div>
                      <div className="detail-item">
                        <strong>Interactive Art:</strong> Hands-on installations and collaborative pieces
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>Chocolate Experience</h4>
                    <p>Indulge in artisan chocolate tastings from local chocolatiers, featuring unique flavors and artistic presentations that complement the visual art experience.</p>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <strong>Tasting Stations:</strong> Multiple chocolate vendors throughout the venue
                      </div>
                      <div className="detail-item">
                        <strong>Pairings:</strong> Chocolate and wine/cocktail pairings available
                      </div>
                      <div className="detail-item">
                        <strong>Purchase:</strong> Take home your favorite chocolates
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>Venue Details</h4>
                    <p>Lofty Spaces is a premier event venue in Dallas, featuring high ceilings, industrial charm, and flexible spaces perfect for immersive art experiences.</p>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <strong>Accessibility:</strong> ADA compliant with elevator access
                      </div>
                      <div className="detail-item">
                        <strong>Parking:</strong> Limited on-site parking, street parking available
                      </div>
                      <div className="detail-item">
                        <strong>Public Transit:</strong> Accessible via DART rail and bus lines
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {selectedCity === 'Houston, TX' && (
              <>
                <div className="modal-header">
                  <h3 className="modal-title">Chocolate and Art Show Houston</h3>
                  <div className="modal-image">
                    <Image
                      src="/images/gallery/dallas/webp/amazinggg.webp"
                      alt="Houston Chocolate and Art Show"
                      width={600}
                      height={200}
                      style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  </div>

                  {/* Get Tickets Button - positioned high in modal */}
                  <div
                    className={`modal-actions modal-actions--top ${isTicketSticky ? 'modal-actions--shifted' : ''}`}
                    ref={selectedCity === 'Houston, TX' ? ticketButtonRef : null}
                  >
                    <a
                      href="https://www.eventbrite.com/e/chocolate-and-art-show-houston-tickets-1564455190589"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn btn-primary ${isTicketSticky ? 'btn--hidden' : ''} ${isWiggling && selectedCity === 'Houston, TX' ? 'wiggle' : ''}`}
                    >
                      Get Tickets
                    </a>
                  </div>
                </div>

                <div className="modal-details">
                  <div className="detail-section">
                    <h4>Event Information</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <strong>Dates:</strong> Friday & Saturday, October 10-11, 2025
                      </div>
                      <div className="detail-item">
                        <strong>Venue:</strong> Garage HTX
                      </div>
                      <div className="detail-item">
                        <strong>Address:</strong> 1201 Oliver St #106, Houston, TX 77007
                      </div>
                      <div className="detail-item">
                        <strong>Age Requirement:</strong> 21+ (Valid ID Required)
                      </div>
                      <div className="detail-item">
                        <strong>Time:</strong> 7:00 PM - 1:00 AM both nights
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>What to Expect</h4>
                    <p>Houston&apos;s premier immersive art experience featuring local artists, live performances, interactive installations, and artisan chocolate in the heart of the city&apos;s arts district.</p>
                  </div>

                  <div className="detail-section">
                    <h4>Important Notes</h4>
                    <ul>
                      <li>This is a 21+ event - Valid government-issued photo ID required</li>
                      <li>No re-entry once you leave the venue</li>
                      <li>Limited capacity - advance tickets strongly recommended</li>
                      <li>Street parking and nearby lots available</li>
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
