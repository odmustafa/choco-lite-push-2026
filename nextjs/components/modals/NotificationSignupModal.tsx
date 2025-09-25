'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface NotificationSignupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationSignupModal({ isOpen, onClose }: NotificationSignupModalProps) {
  const [email, setEmail] = useState('');
  const [selectedCityId, setSelectedCityId] = useState<Id<"cities"> | ''>('');
  const [isArtist, setIsArtist] = useState(false);
  const [isVendor, setIsVendor] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const cities = useQuery(api.cities.getAll);
  const createNotification = useMutation(api.applicationNotifications.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !selectedCityId || (!isArtist && !isVendor)) {
      setSubmitMessage('Please fill in all fields and select at least one application type.');
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      await createNotification({
        email,
        cityId: selectedCityId as Id<"cities">,
        artist: isArtist,
        vendor: isVendor,
      });

      setSubmitMessage('Success! We\'ll notify you when applications open.');

      // Reset form after success
      setTimeout(() => {
        setEmail('');
        setSelectedCityId('');
        setIsArtist(false);
        setIsVendor(false);
        setSubmitMessage('');
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error submitting notification signup:', error);
      setSubmitMessage('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
          aria-label="Close modal"
        >
          ×
        </button>

        {/* Modal content */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Don&apos;t miss out!
          </h2>
          <p className="text-gray-600">
            We can let you know when applications open in your city.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="your@email.com"
              required
            />
          </div>

          {/* City dropdown */}
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City
            </label>
            <select
              id="city"
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value as Id<"cities"> | '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              required
            >
              <option value="">Select a city</option>
              {cities?.map((city: { _id: Id<'cities'>; name?: string; state?: string }) => (
                <option key={city._id} value={city._id}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </div>

          {/* Application type multi-select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Application Type
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isArtist}
                  onChange={(e) => setIsArtist(e.target.checked)}
                  className="mr-2 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">Artist</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isVendor}
                  onChange={(e) => setIsVendor(e.target.checked)}
                  className="mr-2 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">Vendor</span>
              </label>
            </div>
          </div>

          {/* Submit message */}
          {submitMessage && (
            <div className={`text-sm p-3 rounded ${submitMessage.includes('Success')
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
              }`}>
              {submitMessage}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-pink-600 text-white py-2 px-4 rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Submitting...' : 'Notify Me'}
          </button>
        </form>
      </div>
    </div>
  );
}
