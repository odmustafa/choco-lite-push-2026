'use client';

import { MapPinIcon, EnvelopeIcon } from '@heroicons/react/24/outline';

export default function ContactGrid() {
  const openCompose = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <div className="contact-grid">
      {/* Venue Information */}
      <section className="venue-info">
        <h2>
          <MapPinIcon className="section-icon" />
          Venue
        </h2>
        <div className="venue-card city-card">
          <div className="city-card__header">
            <h3 className="city-card__title">Lofty Spaces</h3>
          </div>
          <div className="city-card__details">
            <address className="city-card__detail">
              816 Montgomery St<br />
              Dallas, TX 75215<br />
              United States
            </address>
            <div className="city-card__detail"><strong>Event Dates:</strong> September 18-19, 2025</div>
            <div className="city-card__detail"><strong>Doors Open:</strong> 7:00 PM</div>
            <div className="city-card__detail"><strong>Last Entry:</strong> 12:30 AM</div>
            <div className="city-card__detail"><strong>Age Requirement:</strong> 21+ (ID Required)</div>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="contact-info">
        <h2>
          <EnvelopeIcon className="section-icon" />
          Get in Touch
        </h2>
        <div className="contact-methods">
          <div className="contact-method city-card">
            <div className="city-card__header">
              <h3 className="city-card__title">General Inquiries</h3>
            </div>
            <div className="city-card__actions">
              <button
                onClick={() => openCompose('info@chocolateandartshow.com', 'General Inquiry', 'Hello, I have a question about the Chocolate & Art Show...')}
                className="btn btn-primary"
              >
                info@chocolateandartshow.com
              </button>
            </div>
          </div>
          <div className="contact-method city-card">
            <div className="city-card__header">
              <h3 className="city-card__title">Artist Submissions</h3>
            </div>
            <div className="city-card__actions">
              <button
                onClick={() => openCompose('info@chocolateandartshow.com', 'Artist Submission — Dallas/September', 'Links + portfolio + dimensions')}
                className="btn btn-primary"
              >
                Submit Your Work
              </button>
            </div>
          </div>
          <div className="contact-method city-card">
            <div className="city-card__header">
              <h3 className="city-card__title">Vendor Applications</h3>
            </div>
            <div className="city-card__actions">
              <button
                onClick={() => openCompose('info@chocolateandartshow.com', 'Vendor Application — Dallas/September', 'Line sheet + power needs')}
                className="btn btn-primary"
              >
                Apply to Sell
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
