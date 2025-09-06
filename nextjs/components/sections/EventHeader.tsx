export default function EventHeader() {
  return (
    <section className="event-header">
      <div className="container">
        <h1>Chocolate & Art Show</h1>
        <div className="event-subtitle">Dallas, Texas</div>
        <div className="event-description">
          An immersive experience celebrating art, live music, body painting, and artisan chocolate.
          Two unforgettable nights at Lofty Spaces in the heart of Dallas.
        </div>

        {/* Cialdini-framed ticket CTAs */}
        <div className="ticket-section">
          <a 
            href="https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
            className="ticket-btn" 
            target="_blank" 
            rel="noopener"
          >
            Lock your spot — Thursday & Friday only, 21+
          </a>
        </div>
        <div className="urgency-text">
          Limited capacity • Advance purchase strongly recommended
        </div>
      </div>
    </section>
  );
}
