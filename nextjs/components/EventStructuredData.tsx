export default function EventStructuredData() {
  const eventSchema = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": "Chocolate and Art Show Dallas",
    "description": "Two nights of immersive art, live music, body painting, and artisan chocolate. A 21+ experience featuring local Dallas artists, live performances, interactive art, and a curated marketplace.",
    "url": "https://chocolateandartshow.com/events/dallas-tx-2025-09-18-19/",
    "startDate": "2025-09-18T19:00:00-05:00",
    "endDate": "2025-09-20T01:00:00-05:00",
    "eventStatus": "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "location": {
      "@type": "Place",
      "name": "Lofty Spaces",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "816 Montgomery St",
        "addressLocality": "Dallas",
        "addressRegion": "TX",
        "postalCode": "75215",
        "addressCountry": "US"
      }
    },
    "organizer": {
      "@type": "Organization",
      "name": "Chocolate and Art Show",
      "url": "https://chocolateandartshow.com",
      "email": "info@chocolateandartshow.com"
    },
    "offers": [
      {
        "@type": "Offer",
        "name": "General Admission - Single Night",
        "price": "35.00",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
        "url": "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
      },
      {
        "@type": "Offer",
        "name": "VIP Experience - Single Night",
        "price": "75.00",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
        "url": "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
      }
    ],
    "audience": {
      "@type": "Audience",
      "audienceType": "Adults 21+",
      "requiredMinAge": 21
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(eventSchema),
      }}
    />
  );
}
