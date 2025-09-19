'use client';

export default function InfoSection() {
  const openCompose = () => {
    const mailtoUrl = `mailto:ChocolateAndArt@gmail.com?subject=${encodeURIComponent('Artist Application Question')}&body=${encodeURIComponent('Hi! I have a question about applying to participate in Chocolate and Art Show Dallas...')}`;
    window.location.href = mailtoUrl;
  };

  return (
    <section className="info-section">
      <div className="container">
        <h2>Application Information</h2>
        <div className="info-grid">
          <div className="info-card">
            <h3 className="underline">Important Dates</h3>
            <p>
              <strong>Application Deadline:</strong> August 15, 2025<br />
              <strong>Artist Notifications:</strong> August 25, 2025<br />
              <strong>Setup:</strong> September 17, 2025<br />
              <strong>Event:</strong> September 18-19, 2025
            </p>
          </div>

          <div className="info-card">
            <h3>Compensation & Sales</h3>
            <p>
              Selected artists receive performance fees plus the opportunity to sell work
              directly to attendees. We provide payment processing and handle all transactions
              with a small commission.
            </p>
          </div>

          <div className="info-card">
            <h3>Venue Details</h3>
            <p>
              <strong>Lofty Spaces</strong><br />
              816 Montgomery St, Dallas, TX<br />
              Professional gallery lighting, climate controlled, accessible venue with
              dedicated artist areas.
            </p>
          </div>

          <div className="info-card">
            <h3>What We&apos;re Looking For</h3>
            <p>
              Original, engaging artwork that complements our immersive chocolate and art theme.
              We prioritize local Dallas artists and unique, interactive experiences.
            </p>
          </div>

          <div className="info-card">
            <h3>Application Requirements</h3>
            <p>
              Portfolio samples, artist statement, availability confirmation, and social media
              links. Professional references preferred but not required.
            </p>
          </div>

          <div className="info-card">
            <h3>Questions?</h3>
            <p>
              <button className="btn btn-secondary" onClick={openCompose}>
                Contact Artist Coordinator
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
