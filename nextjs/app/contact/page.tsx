import type { Metadata } from 'next';
import ContactHeader from '@/components/sections/ContactHeader';
import ContactGrid from '@/components/sections/ContactGrid';
import ContactCta from '@/components/sections/ContactCta';

export const metadata: Metadata = {
  title: 'Contact — Chocolate & Art Show Dallas | September 18-19, 2025',
  description: 'Contact Chocolate & Art Show Dallas. Get in touch with questions about the event, artist submissions, and vendor applications.',
  openGraph: {
    title: 'Contact — Chocolate & Art Show Dallas',
    description: 'Contact Chocolate & Art Show Dallas. Get in touch with questions about the event, artist submissions, and vendor applications.',
    url: 'https://chocolateandartshow.com/contact',
  },
};

export default function ContactPage() {
  return (
    <main id="main-content">
      <div className="container">
        <ContactHeader />
        <ContactGrid />
        {/* <ContactCta /> */}
      </div>
    </main>
  );
}
