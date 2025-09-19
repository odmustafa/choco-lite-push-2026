'use client';

export default function EventDetails() {
  const openCompose = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <section className="event-details">
      <article className="detail-card">
        <h3>📅 Event Details</h3>
        <p><strong>Dates:</strong> September 18-19, 2025 (Thursday & Friday)</p>
        <p><strong>Doors Open:</strong> 7:00 PM both nights</p>
        <p><strong>Last Entry:</strong> 12:30 AM</p>
        <p><strong>Age Requirement:</strong> 21+ (Valid ID Required)</p>
        <p><strong>Dress Code:</strong> Come as you are! Creative expression encouraged.</p>
      </article>

      <article className="detail-card">
        <h3>📍 Venue Information</h3>
        <p><strong>Lofty Spaces</strong></p>
        <p>816 Montgomery St<br />Dallas, TX 75215</p>
        <p><strong>Parking:</strong> Available at venue (limited spaces)</p>
        <p><strong>Rideshare:</strong> Uber/Lyft recommended</p>
        <p><strong>Public Transit:</strong> Check Dallas transit for routes</p>
      </article>

      <article className="detail-card">
        <h3>🎨 What to Expect</h3>
        <ul>
          <li>Live art creation and installations</li>
          <li>Body painting performances</li>
          <li>Curated local music and DJs</li>
          <li>Artisan chocolate tastings</li>
          <li>Interactive art experiences</li>
          <li>Immersive lighting and atmosphere</li>
        </ul>
      </article>

      <article className="detail-card">
        <h3>🎫 Ticket Information</h3>
        <p><strong>Capacity:</strong> Limited intimate setting</p>
        <p><strong>Advance Purchase:</strong> Strongly recommended</p>
        <p><strong>No Re-entry:</strong> Once you leave, re-entry not permitted</p>
        <p><strong>Refunds:</strong> See Eventbrite policy</p>
        <p>
          <strong>Questions:</strong>{' '}
          <button
            onClick={() => openCompose('info@chocolateandartshow.com', 'Dallas Event Question', 'I have a question about the Dallas Chocolate and Art Show...')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--pink-2)',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontSize: 'inherit',
              fontFamily: 'inherit'
            }}
          >
            Contact us
          </button>
        </p>
      </article>
    </section>
  );
}
