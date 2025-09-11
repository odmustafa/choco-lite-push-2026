'use client';

import { useState } from 'react';
import { useMutation } from 'convex/react';
import { useUser } from '@clerk/nextjs';
import { api } from '@/convex/_generated/api';

interface ContactFormProps {
    defaultSubject?: string;
    defaultMessage?: string;
    className?: string;
}

export default function ContactForm({
    defaultSubject = '',
    defaultMessage = '',
    className = ''
}: ContactFormProps) {
    const { user } = useUser();
    const submitContactForm = useMutation(api.contactForms.submitContactForm);

    const [formData, setFormData] = useState({
        name: user?.fullName || '',
        email: user?.primaryEmailAddress?.emailAddress || '',
        subject: defaultSubject,
        message: defaultMessage,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus('idle');
        setErrorMessage('');

        try {
            // Get user IP and user agent for tracking
            const userAgent = navigator.userAgent;

            await submitContactForm({
                userId: user?.id ? undefined : undefined, // Will be set by Convex if user is logged in
                name: formData.name,
                email: formData.email,
                subject: formData.subject,
                message: formData.message,
                userAgent,
            });

            setSubmitStatus('success');

            // Reset form
            setFormData({
                name: user?.fullName || '',
                email: user?.primaryEmailAddress?.emailAddress || '',
                subject: '',
                message: '',
            });

        } catch (error) {
            console.error('Contact form submission error:', error);
            setSubmitStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Failed to submit form');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`contact-form-container ${className}`}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-gray-300 font-medium mb-2">
                            Name *
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            placeholder="Your full name"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-gray-300 font-medium mb-2">
                            Email *
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            placeholder="your.email@example.com"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="subject" className="block text-gray-300 font-medium mb-2">
                        Subject *
                    </label>
                    <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                    >
                        <option value="">Select a topic...</option>
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Artist Application Question">Artist Application Question</option>
                        <option value="Vendor Application Question">Vendor Application Question</option>
                        <option value="Ticket Purchase Help">Ticket Purchase Help</option>
                        <option value="Event Information">Event Information</option>
                        <option value="Technical Support">Technical Support</option>
                        <option value="Media/Press Inquiry">Media/Press Inquiry</option>
                        <option value="Partnership Opportunity">Partnership Opportunity</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="message" className="block text-gray-300 font-medium mb-2">
                        Message *
                    </label>
                    <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={6}
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        placeholder="Tell us how we can help you..."
                    />
                </div>

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
                    >
                        {isSubmitting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sending...
                            </>
                        ) : (
                            <>
                                Send Message
                                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </>
                        )}
                    </button>

                    {/* Status Messages */}
                    {submitStatus === 'success' && (
                        <div className="flex items-center text-green-400 text-sm">
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Message sent successfully! We&apos;ll get back to you soon.
                        </div>
                    )}

                    {submitStatus === 'error' && (
                        <div className="flex items-center text-red-400 text-sm">
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errorMessage || 'Failed to send message. Please try again.'}
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
}