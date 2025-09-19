export default function StructuredData() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Chocolate and Art Show",
    "description": "An immersive experience combining visual art, live music, body painting, and artisan chocolate. A 21+ event featuring local artists, live performances, and interactive art experiences.",
    "url": "https://chocolateandartshow.com",
    "logo": {
      "@type": "ImageObject",
      "url": "https://chocolateandartshow.com/images/brand/choco-logo.png"
    },
    "sameAs": [
      "https://www.facebook.com/ChocolateAndArtShowDallas",
      "https://www.instagram.com/chocolateandartshow/",
      "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "info@chocolateandartshow.com",
      "contactType": "customer service"
    },
    "event": {
      "@type": "Event",
      "name": "Chocolate and Art Show Dallas",
      "startDate": "2025-09-18T19:00:00-05:00",
      "endDate": "2025-09-20T01:00:00-05:00",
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
      "offers": {
        "@type": "Offer",
        "price": "35.00",
        "priceCurrency": "USD",
        "url": "https://www.eventbrite.com/e/chocolate-and-art-show-dallas-tickets-1354176742089"
      }
    }
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Chocolate and Art Show",
    "url": "https://chocolateandartshow.com",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://chocolateandartshow.com/search?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
    </>
  );
}
