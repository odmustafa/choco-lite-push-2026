import Link from 'next/link';

export default function FaqCta() {
  return (
    <section className="faq-cta">
      <h2>Still Have Questions?</h2>
      <p>Can&apos;t find the answer you&apos;re looking for? We&apos;re here to help!</p>
      <Link href="/contact" className="btn btn-primary">
        Contact Us
      </Link>
    </section>
  );
}
