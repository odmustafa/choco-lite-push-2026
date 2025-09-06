'use client';

export default function CtaBar() {
  const openCompose = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <section className="cta-bar" aria-label="Apply to participate">
      <div className="cta-bar-container">
        <h2 className="cta-bar-title">Join the Show</h2>
        <div className="cta-buttons">
          {/* Artists CTA (Authority + Commitment) */}
          <button 
            className="cta-btn cta-btn--artists"
            onClick={() => openCompose('info@chocolateandartshow.com', 'Artist Submission — Dallas/September', 'Links + portfolio + dimensions')}
            aria-label="Submit your artwork"
          >
            <div className="cta-btn__content">
              <h3 className="cta-btn__title">Show Your Work</h3>
              <p className="cta-btn__subtitle">Early submissions get priority placement.</p>
            </div>
          </button>

          {/* Vendors CTA (Social Proof + Reciprocity) */}
          <button 
            className="cta-btn cta-btn--vendors"
            onClick={() => openCompose('info@chocolateandartshow.com', 'Vendor Application — Dallas/September', 'Line sheet + power needs')}
            aria-label="Apply to sell with us"
          >
            <div className="cta-btn__content">
              <h3 className="cta-btn__title">Sell With Us</h3>
              <p className="cta-btn__subtitle">Average 3k+ attendees per night.</p>
            </div>
          </button>

          {/* Music CTA (Authority + Commitment) */}
          <button 
            className="cta-btn cta-btn--music"
            onClick={() => openCompose('info@chocolateandartshow.com', 'Music/DJ Submission — Dallas/September', 'Links + tech rider')}
            aria-label="Apply to perform"
          >
            <div className="cta-btn__content">
              <h3 className="cta-btn__title">Play Our Stage</h3>
              <p className="cta-btn__subtitle">Curated local lineup; limited slots.</p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
