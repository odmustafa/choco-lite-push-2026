'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { useUser } from '@clerk/nextjs';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import ApplicationPhotoUpload from '@/components/upload/ApplicationPhotoUpload';

interface ArtistApplicationFormProps {
    showId?: Id<"shows">;
    className?: string;
}

export default function ArtistApplicationForm({
    showId,
    className = ''
}: ArtistApplicationFormProps) {
    const { user } = useUser();
    const submitApplication = useMutation(api.artistApplications.submitArtistApplication);

    // Get current user from Convex
    const convexUser = useQuery(api.users.getUserByClerkId,
        user?.id ? { clerkId: user.id } : "skip"
    );

    // Get available shows if no showId provided
    const shows = useQuery(api.shows.getAllShows, {});
    const currentShow = shows?.page?.find(show => show.status === "early_bird" || show.status === "regular_sale") || shows?.page?.[0];

    const [formData, setFormData] = useState({
        artistStatement: '',
        medium: '',
        experienceLevel: 'intermediate' as 'beginner' | 'intermediate' | 'advanced' | 'professional',
        specialRequirements: '',
        portfolioUrl: '',
        instagramHandle: '',
        artworkTitle: '',
        artworkDescription: '',
        dimensions: '',
        priceRange: '',
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [submittedApplicationId, setSubmittedApplicationId] = useState<Id<'artistApplications'> | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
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
            const applicationId = await submitApplication({
                userId: convexUser._id,
                showId: targetShowId,
                artistStatement: formData.artistStatement,
                medium: formData.medium,
                experienceLevel: formData.experienceLevel,
                specialRequirements: formData.specialRequirements || undefined,
            });

            setSubmittedApplicationId(applicationId);
            setSubmitStatus('success');

            // Reset form
            setFormData({
                artistStatement: '',
                medium: '',
                experienceLevel: 'intermediate',
                specialRequirements: '',
                portfolioUrl: '',
                instagramHandle: '',
                artworkTitle: '',
                artworkDescription: '',
                dimensions: '',
                priceRange: '',
            });

        } catch (error) {
            console.error('Artist application submission error:', error);
            setSubmitStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Failed to submit application');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitStatus === 'success') {
        return (
            <div className={`artist-application-success ${className}`}>
                <div className="bg-gray-900 border-2 border-green-500 rounded-lg p-8 text-center mb-8">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
                    <p className="text-gray-300 mb-6">
                        Thank you for your artist application. We&apos;ll review your submission and get back to you within 5-7 business days.
                    </p>
                </div>

                {/* Photo Upload Section */}
                {submittedApplicationId && (
                    <div className="bg-gray-900 border-2 border-gray-600 rounded-lg p-8 mb-8">
                        <h3 className="text-xl font-bold text-white mb-4 text-center">Upload Your Artwork Photos</h3>
                        <p className="text-gray-300 mb-6 text-center">
                            Add up to 3 photos of your artwork to strengthen your application. At least one photo is required.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <ApplicationPhotoUpload
                                artistApplicationId={submittedApplicationId}
                                uploadOrder={1}
                                onUploadComplete={() => { }}
                                onUploadError={(error) => console.error('Photo upload error:', error)}
                            />
                            <ApplicationPhotoUpload
                                artistApplicationId={submittedApplicationId}
                                uploadOrder={2}
                                onUploadComplete={() => { }}
                                onUploadError={(error) => console.error('Photo upload error:', error)}
                            />
                            <ApplicationPhotoUpload
                                artistApplicationId={submittedApplicationId}
                                uploadOrder={3}
                                onUploadComplete={() => { }}
                                onUploadError={(error) => console.error('Photo upload error:', error)}
                            />
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="bg-gray-900 border-2 border-gray-600 rounded-lg p-8 text-center">
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => {
                                setSubmitStatus('idle');
                                setSubmittedApplicationId(null);
                            }}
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
        <div className={`artist-application-form ${className}`}>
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

                {/* Artist Statement */}
                <div>
                    <h3 className="text-xl font-bold text-white mb-4">Artist Statement</h3>
                    <div>
                        <label htmlFor="artistStatement" className="block text-gray-300 font-medium mb-2">
                            Tell us about your artistic practice and vision *
                        </label>
                        <textarea
                            id="artistStatement"
                            name="artistStatement"
                            value={formData.artistStatement}
                            onChange={handleChange}
                            required
                            rows={6}
                            className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            placeholder="Describe your artistic style, influences, and what drives your creative work..."
                        />
                    </div>
                </div>

                {/* Artwork Details */}
                <div>
                    <h3 className="text-xl font-bold text-white mb-4">Artwork Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="medium" className="block text-gray-300 font-medium mb-2">
                                Primary Medium *
                            </label>
                            <select
                                id="medium"
                                name="medium"
                                value={formData.medium}
                                onChange={handleChange}
                                required
                                className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            >
                                <option value="">Select medium...</option>
                                <option value="Painting">Painting</option>
                                <option value="Drawing">Drawing</option>
                                <option value="Sculpture">Sculpture</option>
                                <option value="Photography">Photography</option>
                                <option value="Digital Art">Digital Art</option>
                                <option value="Mixed Media">Mixed Media</option>
                                <option value="Installation">Installation</option>
                                <option value="Performance">Performance</option>
                                <option value="Video Art">Video Art</option>
                                <option value="Textile/Fiber">Textile/Fiber</option>
                                <option value="Ceramics">Ceramics</option>
                                <option value="Printmaking">Printmaking</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="experienceLevel" className="block text-gray-300 font-medium mb-2">
                                Experience Level *
                            </label>
                            <select
                                id="experienceLevel"
                                name="experienceLevel"
                                value={formData.experienceLevel}
                                onChange={handleChange}
                                required
                                className="w-full bg-gray-800 border-2 border-gray-600 text-white rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                            >
                                <option value="beginner">Beginner (0-2 years)</option>
                                <option value="intermediate">Intermediate (2-5 years)</option>
                                <option value="advanced">Advanced (5-10 years)</option>
                                <option value="professional">Professional (10+ years)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Special Requirements */}
                <div>
                    <label htmlFor="specialRequirements" className="block text-gray-300 font-medium mb-2">
                        Special Requirements or Setup Needs
                    </label>
                    <textarea
                        id="specialRequirements"
                        name="specialRequirements"
                        value={formData.specialRequirements}
                        onChange={handleChange}
                        rows={3}
                        className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                        placeholder="Any special lighting, electrical, or space requirements for your artwork..."
                    />
                </div>

                {/* Portfolio Information (Optional) */}
                <div>
                    <h3 className="text-xl font-bold text-white mb-4">Portfolio Information (Optional)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="portfolioUrl" className="block text-gray-300 font-medium mb-2">
                                Portfolio Website or Online Gallery
                            </label>
                            <input
                                type="url"
                                id="portfolioUrl"
                                name="portfolioUrl"
                                value={formData.portfolioUrl}
                                onChange={handleChange}
                                className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                                placeholder="https://yourportfolio.com"
                            />
                        </div>

                        <div>
                            <label htmlFor="instagramHandle" className="block text-gray-300 font-medium mb-2">
                                Instagram Handle
                            </label>
                            <input
                                type="text"
                                id="instagramHandle"
                                name="instagramHandle"
                                value={formData.instagramHandle}
                                onChange={handleChange}
                                className="w-full bg-gray-800 border-2 border-gray-600 text-white placeholder-gray-400 rounded-lg p-3 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all duration-300"
                                placeholder="@yourusername"
                            />
                        </div>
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