import type { Metadata } from 'next';
import ContactHeader from '@/components/sections/ContactHeader';
import ContactGrid from '@/components/sections/ContactGrid';
import TransportationSection from '@/components/sections/TransportationSection';
import ImportantNotesSection from '@/components/sections/ImportantNotesSection';
import ContactCta from '@/components/sections/ContactCta';

export const metadata: Metadata = {
  title: 'Contact — Chocolate & Art Show Dallas | September 18-19, 2025',
  description: 'Contact Chocolate & Art Show Dallas. Get directions to Lofty Spaces, parking information, and reach out with questions.',
  openGraph: {
    title: 'Contact — Chocolate & Art Show Dallas',
    description: 'Contact Chocolate & Art Show Dallas. Get directions to Lofty Spaces, parking information, and reach out with questions.',
    url: 'https://chocolateandartshow.com/contact',
  },
};

export default function ContactPage() {
  return (
    <main id="main-content">
      <div className="container">
        <ContactHeader />
        <ContactGrid />
        <TransportationSection />
        <ImportantNotesSection />
        <ContactCta />
      </div>
    </main>
  );
}
