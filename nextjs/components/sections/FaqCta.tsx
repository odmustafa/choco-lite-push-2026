import Link from 'next/link';

export default function FaqCta() {
  return (
    <section className="faq-cta">
      <h2>Still Have Questions?</h2>
      <p>Can't find the answer you're looking for? We're here to help!</p>
      <Link href="/contact" className="btn btn-primary">
        Contact Us
      </Link>
      <Link href="/events/dallas-tx-2025-09-18-19/" className="btn btn-secondary">
        Get Tickets
      </Link>
    </section>
  );
}
