export default function FaqStructuredData() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "name": "Chocolate and Art Show FAQ",
    "description": "Frequently asked questions about Chocolate and Art Show Dallas - event details, tickets, venue information, and more.",
    "url": "https://chocolateandartshow.com/faq",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Chocolate and Art Show?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Chocolate and Art Show is an immersive 21+ experience combining visual art, live music, body painting, and artisan chocolate. It's a curated event featuring local Dallas artists, live performances, and interactive art experiences in a gallery-style setting."
        }
      },
      {
        "@type": "Question",
        "name": "When and where is the Dallas event?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The Dallas event takes place September 18-19, 2025, from 7:00 PM to 1:00 AM both nights at Lofty Spaces (816 Montgomery St, Dallas, TX 75215)."
        }
      },
      {
        "@type": "Question",
        "name": "How much are tickets?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Early bird tickets (before September 17): $15 per night or $30 for both nights. Regular admission (after September 17 or at the door): $25 per night. VIP packages: $55 per night, including priority entry, complimentary drinks, and exclusive artist meet & greets. All prices subject to additional taxes and fees."
        }
      },
      {
        "@type": "Question",
        "name": "Is this event 21+ only?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, this is a 21+ event. Valid government-issued photo ID is required for entry."
        }
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(faqSchema),
      }}
    />
  );
}
