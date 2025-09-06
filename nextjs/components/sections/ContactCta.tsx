import Link from 'next/link';

export default function ContactCta() {
  return (
    <section className="contact-cta">
      <h2>Ready to Join Us?</h2>
      <p>Secure your spot at Dallas&apos;s most immersive art experience.</p>
      <div className="cta-buttons">
        <Link href="/events/dallas-tx-2025-09-18-19/" className="btn btn-primary">
          Get Tickets
        </Link>
        <Link href="/artists" className="btn btn-secondary">
          Apply to Participate
        </Link>
      </div>
    </section>
  );
}
