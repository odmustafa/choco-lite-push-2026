'use client';

import { useState } from 'react';
import NotificationSignupModal from '@/components/modals/NotificationSignupModal';

export default function NotificationBanner() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <section className="notification-banner bg-gradient-to-r from-pink-500 to-purple-600 text-white py-6 px-4 rounded-lg mb-8">
        <div className="container mx-auto text-center">
          <p className="text-lg font-medium mb-2">
            Want to be notified when applications open for a specific city?{' '}
            <button
              onClick={() => setIsModalOpen(true)}
              className="underline hover:no-underline font-semibold transition-all duration-200 hover:text-pink-200"
            >
              Click here
            </button>
            {' '}to sign up for a reminder and we will notify you via email when the time comes.
          </p>
        </div>
      </section>

      <NotificationSignupModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
