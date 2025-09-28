'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import Link from 'next/link';
import { useUserSync } from '@/hooks/useUserSync';

// Temporary until Convex codegen includes new draft modules
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const apiAny = api as any;

export default function UserDashboard() {
    const { user, convexUser, isLoaded } = useUserSync();

    // Get user's applications
    const artistApplications = useQuery(api.artistApplications.getUserArtistApplications,
        convexUser ? { userId: convexUser._id } : "skip"
    );

    const vendorApplications = useQuery(api.vendorApplications.getUserVendorApplications,
        convexUser ? { userId: convexUser._id } : "skip"
    );

    // Drafts
    const artistDrafts = useQuery(apiAny.artistApplicationDrafts?.listMyDrafts,
        convexUser ? { userId: convexUser._id } : "skip"
    ) as unknown as { length: number } | "skip" | undefined;
    const vendorDrafts = useQuery(apiAny.vendorApplicationDrafts?.listMyDrafts,
        convexUser ? { userId: convexUser._id } : "skip"
    ) as unknown as { length: number } | "skip" | undefined;

    // Get user's badges
    const userBadges = useQuery(api.userBadges.getUserBadges,
        convexUser ? { userId: convexUser._id } : "skip"
    );

    // Loading state
    if (!isLoaded || !user || !convexUser) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
                    <p className="text-gray-300">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    const totalApplications = (artistApplications?.length || 0) + (vendorApplications?.length || 0);
    const pendingApplications = [
        ...(artistApplications?.filter((app: { status?: string }) => app.status === 'pending') || []),
        ...(vendorApplications?.filter((app: { status?: string }) => app.status === 'pending') || [])
    ].length;

    const approvedApplications = [
        ...(artistApplications?.filter((app: { status?: string }) => app.status === 'approved') || []),
        ...(vendorApplications?.filter((app: { status?: string }) => app.status === 'approved') || [])
    ].length;

    const totalDrafts = ((artistDrafts && artistDrafts !== "skip") ? artistDrafts.length : 0) + ((vendorDrafts && vendorDrafts !== "skip") ? vendorDrafts.length : 0);

    return (
        <div className="min-h-screen bg-black text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <section className="hero-section mb-8">
                        <div className="hero-content">
                            <h1 className="hero-title">My Dashboard</h1>
                            <p className="hero-subtitle">
                                Welcome back, {user.firstName || user.emailAddresses[0].emailAddress}
                            </p>
                        </div>
                    </section>

                    {/* User Stats */}
                    <section className="cities-grid mb-8">
                        <article className="city-card flex flex-col h-full">
                            <div className="city-card__header">
                                <h2 className="city-card__title">My Applications</h2>
                                <span className="city-card__status">{totalApplications}</span>
                            </div>
                            <div className="city-card__details" style={{ flexGrow: 1 }}>
                                <div className="city-card__detail">
                                    {pendingApplications} pending • {approvedApplications} approved
                                </div>
                            </div>
                            <div className="city-card__actions">
                                <Link href="/my-applications" className="btn btn-primary">
                                    View Applications
                                </Link>
                            </div>
                        </article>

                        <article className="city-card flex flex-col h-full">
                            <div className="city-card__header">
                                <h2 className="city-card__title">My Drafts</h2>
                                <span className="city-card__status">{totalDrafts}</span>
                            </div>
                            <div className="city-card__details" style={{ flexGrow: 1 }}>
                                <div className="city-card__detail">
                                    Save progress on applications and finish later
                                </div>
                            </div>
                            <div className="city-card__actions">
                                <div className="flex gap-2">
                                    <Link href="/artist-application" className="btn btn-primary">Artist</Link>
                                    <Link href="/vendor-application" className="btn btn-secondary">Vendor</Link>
                                </div>
                            </div>
                        </article>

                        <article className="city-card flex flex-col h-full">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Profile</h2>
                                <span className={`city-card__status ${convexUser.bio ? 'bg-success' : 'bg-warning'}`}>
                                    {convexUser.bio ? 'Complete' : 'Incomplete'}
                                </span>
                            </div>
                            <div className="city-card__details" style={{ flexGrow: 1 }}>
                                <div className="city-card__detail">
                                    Manage your profile and preferences
                                </div>
                            </div>
                            <div className="city-card__actions">
                                <Link href="/profile" className="btn btn-primary">
                                    Edit Profile
                                </Link>
                            </div>
                        </article>

                        <article className="city-card flex flex-col h-full">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Badges</h2>
                                <span className="city-card__status">{userBadges?.length || 0}</span>
                            </div>
                            <div className="city-card__details" style={{ flexGrow: 1 }}>
                                <div className="city-card__detail">
                                    Achievements and participation badges
                                </div>
                            </div>
                            <div className="city-card__actions">
                                <Link href="/profile#badges" className="btn btn-primary">
                                    View Badges
                                </Link>
                            </div>
                        </article>
                    </section>

                    {/* Quick Actions */}
                    <section className="mb-8">
                        <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <Link
                                href="/artist-application"
                                className="bg-gray-900 border-2 border-pink-500 rounded-lg p-6 hover:bg-gray-800 transition-all duration-300 group"
                            >
                                <div className="flex items-center mb-4">
                                    <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center mr-4">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-white">Submit Artwork</h3>
                                </div>
                                <p className="text-gray-300 group-hover:text-white transition-colors duration-300">
                                    Apply to showcase your art at upcoming shows
                                </p>
                            </Link>

                            <Link
                                href="/vendor-application"
                                className="bg-gray-900 border-2 border-gray-600 rounded-lg p-6 hover:bg-gray-800 hover:border-pink-500 transition-all duration-300 group"
                            >
                                <div className="flex items-center mb-4">
                                    <div className="w-12 h-12 bg-gray-600 group-hover:bg-pink-500 rounded-lg flex items-center justify-center mr-4 transition-colors duration-300">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-white">Vendor Application</h3>
                                </div>
                                <p className="text-gray-300 group-hover:text-white transition-colors duration-300">
                                    Apply to sell products at our events
                                </p>
                            </Link>

                            <Link
                                href="/contact"
                                className="bg-gray-900 border-2 border-gray-600 rounded-lg p-6 hover:bg-gray-800 hover:border-pink-500 transition-all duration-300 group"
                            >
                                <div className="flex items-center mb-4">
                                    <div className="w-12 h-12 bg-gray-600 group-hover:bg-pink-500 rounded-lg flex items-center justify-center mr-4 transition-colors duration-300">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-white">Contact Us</h3>
                                </div>
                                <p className="text-gray-300 group-hover:text-white transition-colors duration-300">
                                    Get in touch with questions or feedback
                                </p>
                            </Link>
                        </div>
                    </section>

                    {/* Recent Activity */}
                    {(artistApplications?.length || vendorApplications?.length) && (
                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-white mb-6">Recent Applications</h2>
                            <div className="space-y-4">
                                {artistApplications?.slice(0, 3).map((application: { _id: string; status?: string; submittedAt?: number; showId?: string; medium?: string; artistStatement?: string; show?: { title?: string } | null }) => (
                                    <div key={application._id} className="bg-gray-900 border border-gray-600 rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-medium text-white">Artist Application</h3>
                                                <p className="text-gray-300 text-sm">
                                                    {application.show?.title} • {application.medium}
                                                </p>
                                                <p className="text-gray-400 text-xs">
                                                    Submitted {new Date(application.submittedAt ?? 0).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${application.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                        application.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {(application.status ?? '').replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {vendorApplications?.slice(0, 3).map((application: { _id: string; status?: string; submittedAt?: number; showId?: string; businessName?: string; productDescription?: string; show?: { title?: string } | null }) => (
                                    <div key={application._id} className="bg-gray-900 border border-gray-600 rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-lg font-medium text-white">Vendor Application</h3>
                                                <p className="text-gray-300 text-sm">
                                                    {application.show?.title} • {application.businessName}
                                                </p>
                                                <p className="text-gray-400 text-xs">
                                                    Submitted {new Date(application.submittedAt ?? 0).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${application.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                        application.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {(application.status ?? '').replace('_', ' ')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}