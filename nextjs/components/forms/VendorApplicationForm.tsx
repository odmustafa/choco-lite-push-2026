'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { useUser } from '@clerk/nextjs';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface VendorApplicationFormProps {
    showId?: Id<"shows">;
    className?: string;
}

export default function VendorApplicationForm({
    showId,
    className = ''
}: VendorApplicationFormProps) {
    const { user } = useUser();
    const submitApplication = useMutation(api.vendorApplications.submitVendorApplication);

    // Get current user from Convex
    const convexUser = useQuery(api.users.getUserByClerkId,
        user?.id ? { clerkId: user.id } : "skip"
    );

    // Get available shows if no showId provided
    const shows = useQuery(api.shows.getAllShows, {});
    const currentShow = shows?.page?.find(show => show.status === "early_bird" || show.status === "regular_sale") || shows?.page?.[0];

    const [formData, setFormData] = useState({
        businessName: '',
        productDescription: '',
        boothSizeNeeded: 'medium' as 'small' | 'medium' | 'large' | 'custom',
        electricalNeeded: false,
        specialRequirements: '',
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({
                ...prev,
                [name]: checked
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!convexUser) {
            setErrorMessage('User not found. Please try refreshing the page.');
            setSubmitStatus('error');
            return;
        }

        const targetShowId = showId || currentShow?._id;
        if (!targetShowId) {
            setErrorMessage('No show available for applications.');
            setSubmitStatus('error');
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus('idle');
        setErrorMessage('');

        try {
            await submitApplication({
                userId: convexUser._id,
                showId: targetShowId,
                businessName: formData.businessName,
                productDescription: formData.productDescription,
                boothSizeNeeded: formData.boothSizeNeeded,
                electricalNeeded: formData.electricalNeeded,
                specialRequirements: formData.specialRequirements || undefined,
            });

            setSubmitStatus('success');

            // Reset form
            setFormData({
                businessName: '',
                productDescription: '',
                boothSizeNeeded: 'medium',
                electricalNeeded: false,
                specialRequirements: '',
            });

        } catch (error) {
            console.error('Vendor application submission error:', error);
            setSubmitStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Failed to submit application');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitStatus === 'success') {
        return (
            <div className={`vendor-application-success ${className}`}>
                <div className="bg-gray-900 border-2 border-green-500 rounded-lg p-8 text-center">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
                    <p className="text-gray-300 mb-6">
                        Thank you for your vendor application. We&apos;ll review your submission and get back to you within 5-7 business days.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => setSubmitStatus('idle')}
                            className="inline-flex items-center px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-all duration-300"
                        >
                            Submit Another Application
                        </button>
                        <a
                            href="/my-submissions"
                            className="inline-flex items-center px-6 py-3 border-2 border-gray-600 text-gray-300 hover:text-white hover:border-gray-500 rounded-lg transition-all duration-300"
                        >
                            View My Submissions
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`vendor-application-form ${className}`}>
            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Show Information */}
                {currentShow && (
                    <div className="bg-gray-800 border border-gray-600 rounded-lg p-6">
                        <h3 className="text-lg font-bold text-white mb-2">Applying for:</h3>
                        <p className="text-pink-400 font-medium">{currentShow.title}</p>
                        <p className="text-gray-300 text-sm">
                            {new Date(currentShow.date).toLocaleDateString()}
                        </p>
                    </div>
                )}

                {/* Business Information */}
                <div>
                    <h3 className="text-xl font-bold text-white mb-4">Business Information</h3>
                    <div>
                        <label htmlFor="businessName" className="block text-gray-300 font-medium mb-2">
                            Business Name *
                        </label>
                        <input
                            type="text"
                            id="businessName"
                            name="businessName"
                            value={formData.businessName}
                            onChange={handleChange}
                            required
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            placeholder="Your business or brand name"
                        />
                    </div>
                </div>

                {/* Product Description */}
                <div>
                    <label htmlFor="productDescription" className="block text-gray-300 font-medium mb-2">
                        Product/Service Description *
                    </label>
                    <textarea
                        id="productDescription"
                        name="productDescription"
                        value={formData.productDescription}
                        onChange={handleChange}
                        required
                        rows={4}
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        placeholder="Describe what you'll be selling or offering at the show..."
                    />
                </div>

                {/* Booth Requirements */}
                <div>
                    <h3 className="text-xl font-bold text-white mb-4">Booth Requirements</h3>

                    <div className="mb-6">
                        <label htmlFor="boothSizeNeeded" className="block text-gray-300 font-medium mb-2">
                            Booth Size Needed *
                        </label>
                        <select
                            id="boothSizeNeeded"
                            name="boothSizeNeeded"
                            value={formData.boothSizeNeeded}
                            onChange={handleChange}
                            required
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        >
                            <option value="small">Small (6x6 ft)</option>
                            <option value="medium">Medium (8x8 ft)</option>
                            <option value="large">Large (10x10 ft)</option>
                            <option value="custom">Custom size (please specify in requirements)</option>
                        </select>
                    </div>

                    <div className="mb-6">
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="electricalNeeded"
                                name="electricalNeeded"
                                checked={formData.electricalNeeded}
                                onChange={handleChange}
                                className="h-4 w-4 text-pink-500 focus:ring-pink-500 border-gray-600 rounded bg-gray-800"
                            />
                            <label htmlFor="electricalNeeded" className="ml-3 text-gray-300">
                                I need electrical power for my booth
                            </label>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="specialRequirements" className="block text-gray-300 font-medium mb-2">
                            Special Requirements
                        </label>
                        <textarea
                            id="specialRequirements"
                            name="specialRequirements"
                            value={formData.specialRequirements}
                            onChange={handleChange}
                            rows={4}
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            placeholder="Any special setup needs, accessibility requirements, custom booth size details, etc."
                        />
                    </div>
                </div>

                {/* Error Message */}
                {submitStatus === 'error' && (
                    <div className="bg-red-900 border border-red-500 rounded-lg p-4">
                        <div className="flex items-center text-red-400">
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errorMessage || 'Failed to submit application. Please try again.'}
                        </div>
                    </div>
                )}

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="text-gray-400 text-sm">
                        * Required fields
                    </div>

                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="inline-flex items-center px-6 py-3 border-2 border-gray-600 text-gray-300 hover:text-white hover:border-gray-500 rounded-lg transition-all duration-300"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex items-center px-8 py-3 bg-pink-500 hover:bg-pink-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-pink-500/50"
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Application
                                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}