'use client';

import { useState } from 'react';
import ContactForm from '@/components/forms/ContactForm';
import Link from 'next/link';

export default function ContactGrid() {
  const [selectedContactType, setSelectedContactType] = useState<string | null>(null);

  const contactTypes = [
    {
      id: 'general',
      title: 'GENERAL INQUIRIES',
      description: 'Questions about the event, tickets, or general information',
      defaultSubject: 'General Inquiry',
      defaultMessage: 'Hello, I have a question about the Chocolate & Art Show...',
    },
    {
      id: 'artist',
      title: 'ARTIST SUBMISSIONS',
      description: 'Questions about artist applications and submissions',
      defaultSubject: 'Artist Application Question',
      defaultMessage: 'Hi, I have a question about applying as an artist for the Dallas show...',
    },
    {
      id: 'vendor',
      title: 'VENDOR APPLICATIONS',
      description: 'Questions about vendor applications and booth requirements',
      defaultSubject: 'Vendor Application Question',
      defaultMessage: 'Hi, I have a question about applying as a vendor for the Dallas show...',
    },
  ];

  if (selectedContactType) {
    const contactType = contactTypes.find(ct => ct.id === selectedContactType);

    return (
      <section className="contact-info">
        <div className="mb-6">
          <button
            onClick={() => setSelectedContactType(null)}
            className="inline-flex items-center text-pink-500 hover:text-pink-400 transition-colors duration-300"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to contact options
          </button>
        </div>

        <div className="bg-gray-900 border-2 border-pink-500 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-white mb-2">{contactType?.title}</h3>
          <p className="text-gray-300 mb-6">{contactType?.description}</p>

          <ContactForm
            defaultSubject={contactType?.defaultSubject}
            defaultMessage={contactType?.defaultMessage}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="contact-info">
      <div className="contact-methods">
        {contactTypes.map((contactType) => (
          <div key={contactType.id} className="contact-method city-card">
            <div className="city-card__header">
              <h3 className="city-card__title">{contactType.title}</h3>
              <p className="text-gray-300 text-sm mt-2">{contactType.description}</p>
            </div>
            <div className="city-card__actions">
              <button
                onClick={() => setSelectedContactType(contactType.id)}
                className="btn btn-primary"
              >
                SEND MESSAGE
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="mt-8 text-center">
        <p className="text-gray-300 mb-4">
          Looking to apply as an artist or vendor? Use our dedicated application forms:
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/submit-art"
            className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
          >
            Artist Application
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <Link
            href="/vendor-application"
            className="inline-flex items-center px-6 py-3 border-2 border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-white font-bold rounded-lg transition-all duration-300"
          >
            Vendor Application
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
