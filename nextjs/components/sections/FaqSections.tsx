'use client';

import { useState } from 'react';
import {
  TicketIcon,
  MapPinIcon,
  PaintBrushIcon
} from '@heroicons/react/24/outline';

interface FaqItem {
  question: string;
  answer: string | React.ReactElement;
}

interface FaqSection {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: FaqItem[];
}

export default function FaqSections() {
  const [activeItems, setActiveItems] = useState<Set<string>>(new Set());

  const toggleFAQ = (sectionIndex: number, itemIndex: number) => {
    const key = `${sectionIndex}-${itemIndex}`;
    const newActiveItems = new Set(activeItems);

    if (activeItems.has(key)) {
      newActiveItems.delete(key);
    } else {
      newActiveItems.add(key);
    }

    setActiveItems(newActiveItems);
  };

  const faqSections: FaqSection[] = [
    {
      title: 'General Information',
      icon: TicketIcon,
      items: [
        {
          question: 'What is Chocolate and Art Show?',
          answer: 'Chocolate and Art Show is an immersive experience combining visual art, live music, body painting, and artisan chocolate. It\'s a 21+ event featuring local artists, live performances, and interactive art experiences in an intimate gallery setting.'
        },
        {
          question: 'When and where is the Dallas event?',
          answer: (
            <>
              <p><strong>Dates:</strong> September 18-19, 2025 (Thursday & Friday)</p>
              <p><strong>Time:</strong> Doors open at 7:00 PM, last entry at 12:30 AM</p>
              <p><strong>Venue:</strong> Lofty Spaces, 816 Montgomery St, Dallas, TX 75215</p>
            </>
          )
        },
        {
          question: 'Is this event 21+ only?',
          answer: (
            <p><strong>Yes, this is strictly a 21+ event.</strong> Valid government-issued photo ID is required for entry. No exceptions will be made.</p>
          )
        },
        {
          question: 'What should I expect at the event?',
          answer: (
            <>
              <p>You&apos;ll experience:</p>
              <p>• Live art creation and body painting performances<br />
                • Curated gallery of local artists&apos; work<br />
                • Live music and DJ sets<br />
                • Artisan chocolate tastings<br />
                • Interactive art installations<br />
                • Opportunity to purchase original artwork</p>
            </>
          )
        }
      ]
    },
    {
      title: 'Tickets & Entry',
      icon: TicketIcon,
      items: [
        {
          question: 'How do I buy tickets?',
          answer: 'Tickets are available through Eventbrite. You can purchase them on our website or directly through the Eventbrite link. We recommend buying in advance as this is a limited capacity event.'
        },
        {
          question: 'Are tickets different for Thursday vs Friday?',
          answer: 'Each night is a separate event with different artists and performances. You need separate tickets for each night you want to attend. Many guests choose to attend both nights for the full experience.'
        },
        {
          question: 'Can I get a refund if I can\'t attend?',
          answer: 'Tickets are generally non-refundable. However, if the event is cancelled or postponed, full refunds will be issued. Please check our refund policy on Eventbrite for specific terms.'
        },
        {
          question: 'Is re-entry allowed?',
          answer: (
            <p><strong>No, re-entry is not permitted.</strong> Once you leave the venue, you cannot return. Please plan accordingly and make sure you have everything you need before leaving.</p>
          )
        }
      ]
    },
    {
      title: 'Venue & Logistics',
      icon: MapPinIcon,
      items: [
        {
          question: 'Is parking available?',
          answer: 'Yes, parking is available at the venue, but spaces are limited. We recommend arriving early or using rideshare services like Uber or Lyft for convenience.'
        },
        {
          question: 'Is the venue accessible?',
          answer: 'Yes, Lofty Spaces is ADA accessible. If you have specific accessibility needs, please contact us in advance so we can ensure the best possible experience.'
        },
        {
          question: 'What\'s the dress code?',
          answer: 'Come as you are! We encourage creative expression and comfortable attire. Many guests dress up for the occasion, but there\'s no strict dress code. Just be prepared for an evening of art and music.'
        },
        {
          question: 'Can I bring a bag or purse?',
          answer: 'Small bags and purses are allowed, but large bags or backpacks may be subject to search. We recommend bringing only essentials for the evening.'
        }
      ]
    },
    {
      title: 'Art & Purchases',
      icon: PaintBrushIcon,
      items: [
        {
          question: 'Can I buy artwork at the event?',
          answer: 'Yes! Most artwork displayed is available for purchase. We handle all transactions and provide secure payment processing. You can take smaller pieces home the same night or arrange pickup/delivery for larger works.'
        },
        {
          question: 'How do I participate as an artist?',
          answer: 'We\'re always looking for talented local artists! Visit our Artists page to apply. We accept visual artists, live painters, body artists, and performance artists. Applications are reviewed on a rolling basis.'
        },
        {
          question: 'Can I take photos at the event?',
          answer: 'Personal photography is welcome! We encourage sharing your experience on social media. However, please be respectful of other guests and ask permission before photographing people. Professional photography requires prior approval.'
        }
      ]
    }
  ];

  return (
    <div className="faq-sections">
      {faqSections.map((section, sectionIndex) => (
        <section key={sectionIndex} className="faq-section">
          <h2>
            <section.icon className="faq-section-icon" />
            {section.title}
          </h2>
          <div className="faq-grid">
            {section.items.map((item, itemIndex) => {
              const key = `${sectionIndex}-${itemIndex}`;
              const isActive = activeItems.has(key);

              return (
                <div key={itemIndex} className="faq-item">
                  <button
                    className={`faq-question ${isActive ? 'active' : ''}`}
                    onClick={() => toggleFAQ(sectionIndex, itemIndex)}
                    aria-expanded={isActive}
                    aria-controls={`faq-answer-${key}`}
                    id={`faq-question-${key}`}
                  >
                    {item.question}
                  </button>
                  <div
                    className={`faq-answer ${isActive ? 'active' : ''}`}
                    id={`faq-answer-${key}`}
                    aria-labelledby={`faq-question-${key}`}
                    role="region"
                  >
                    {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
