'use client';

export default function EventCta() {
  const openCompose = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <section style={{ textAlign: 'center', margin: '4rem 0' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem', color: 'var(--white)' }}>
        Ready to Experience Dallas?
      </h2>
      <div className="ticket-section">
        <a 
          href="https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
          className="ticket-btn" 
          target="_blank" 
          rel="noopener"
        >
          Get Your Tickets Now
        </a>
      </div>
      <p style={{ color: 'var(--fg)', marginTop: '1rem' }}>
        Questions?{' '}
        <button
          onClick={() => openCompose('info@chocolateandartshow.com', 'Dallas Event Question', 'I have a question about the Dallas Chocolate & Art Show...')}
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
    </section>
  );
}
