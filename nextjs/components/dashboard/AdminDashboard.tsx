'use client';

import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { Id, Doc } from '@/convex/_generated/dataModel';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { BadgeStats, BadgeLeaderboard } from '@/components/badges/BadgeDisplay';
import DataManagerCitiesForm from '@/components/admin/DataManagerCitiesForm';
import DataManagerVenues from '@/components/admin/DataManagerVenues';
import DataManagerShows from '@/components/admin/DataManagerShows';
import SpotlightPanel from '@/components/admin/SpotlightPanel';
import MusicSpotlightPanel from '@/components/admin/MusicSpotlightPanel';
import BadgesManagerPanel from '@/components/admin/BadgesManagerPanel';

import WindowModal from '@/components/ui/WindowModal';
import ModalDock from '@/components/ui/ModalDock';



function MigrateMediaPanel() {
    type Result = { summary: { total: number; ok: number; failed: number }; results: Array<{ type: string; id: string; ok: boolean; error?: string }> };
    type FnRef = Parameters<typeof useAction>[0];
    const runMigrate = useAction(((api as unknown as { migrations: Record<string, unknown> }).migrations as Record<string, unknown>)["migrateConvexImagesToR2"] as FnRef);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<Result | null>(null);
    const [error, setError] = useState<string | null>(null);

    const onRun = async () => {
        try {
            setBusy(true); setError(null);
            const siteOrigin = window.location.origin;
            const r = await runMigrate({ siteOrigin });
            setResult(r as unknown as Result);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Migration failed';
            setError(msg);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3">
                <button onClick={onRun} disabled={busy} className="px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white">
                    {busy ? 'Migrating…' : 'Run migration'}
                </button>
                {result && (
                    <div className="text-sm text-gray-300">Processed: {result.summary.total} • OK: {result.summary.ok} • Failed: {result.summary.failed}</div>
                )}
            </div>
            {error && <div className="text-sm text-red-500">{error}</div>}
            {result && result.summary.failed > 0 && (
                <details className="bg-gray-800 rounded p-3 text-sm">
                    <summary className="cursor-pointer text-white mb-2">Show failures ({result.summary.failed})</summary>
                    <ul className="list-disc pl-5 text-gray-300">
                        {result.results.filter(r => !r.ok).map((r, i) => (
                            <li key={i}>{r.type} • {String(r.id)} • {r.error}</li>
                        ))}
                    </ul>
                </details>
            )}
        </div>
    );
}

function EventbriteSyncPanel() {
    type CompareResult = { totalEb: number; totalDb: number; discrepancies: Array<{ type: string;[k: string]: unknown }>; };
    type FnRef = Parameters<typeof useAction>[0];
    const runCompare = useAction(((api as unknown as { integrations: Record<string, unknown> }).integrations as Record<string, unknown>)["compareDbWithEventbrite"] as FnRef);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<CompareResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const onRun = async () => {
        try {
            setBusy(true); setError(null);
            const r = await runCompare({});
            setResult(r as unknown as CompareResult);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Failed to compare';
            setError(msg);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <button onClick={onRun} disabled={busy} className="px-4 py-2 rounded bg-pink-600 hover:bg-pink-700 text-white">
                    {busy ? 'Comparing…' : 'Run comparison'}
                </button>
                {result && (
                    <div className="text-sm text-gray-300">Eventbrite: {result.totalEb} • Database: {result.totalDb} • Discrepancies: {result.discrepancies.length}</div>
                )}
            </div>
            {error && <div className="text-sm text-red-500">{error}</div>}
            {result && (
                <div className="bg-gray-800 rounded-lg p-4">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-300">
                                <th className="py-2">Type</th>
                                <th className="py-2">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.discrepancies.map((d, i) => (
                                <tr key={i} className="border-t border-gray-700">
                                    <td className="py-2 text-white">{d.type}</td>
                                    <td className="py-2 text-gray-300 whitespace-pre-wrap">
                                        {d.type === 'missing_in_db' && `EB ${d.ebId} • ${d.ebName ?? ''} • ${d.ebCity ?? ''} @ ${d.ebVenue ?? ''}`}
                                        {d.type === 'missing_in_eventbrite' && `DB show ${d.showId} references missing EB id ${d.eventbriteEventId}`}
                                        {d.type === 'date_mismatch' && `DB ${new Date(d.dbDate as number).toLocaleDateString()} vs EB ${new Date(d.ebDate as number).toLocaleDateString()} (EB ${String(d.ebId)})`}
                                        {d.type === 'possible_reschedule' && `Show ${String(d.showId)} -> Suggest ${new Date(d.suggestedDate as number).toLocaleDateString()} (EB ${String(d.suggestedEbId)})`}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}




export default function AdminDashboard() {
    const [dataMenuOpen, setDataMenuOpen] = useState(false);
    const [selectedDataSection, setSelectedDataSection] = useState<'cities' | 'venues' | 'shows'>('cities');

    const [selectedTab, setSelectedTab] = useState<'overview' | 'artists' | 'vendors' | 'contacts' | 'users' | 'badges' | 'data' | 'sync' | 'notifications' | 'settings'>('overview');

    // Role-based access control
    const { isLoaded, canViewAdminDashboard, userRole, convexUser } = useRoleAccess();

    // Get all data for admin dashboard
    const artistApplications = useQuery(api.artistApplications.getAllArtistApplications, {});
    const vendorApplications = useQuery(api.vendorApplications.getAllVendorApplications, {});
    const contactSubmissions = useQuery(api.contactForms.getAllContactSubmissions, {});
    const allUsers = useQuery(api.users.getAllUsers, {});
    const userStats = useQuery(api.users.getUserStats);
    const allCities = useQuery(api.cities.getAll);
    const notificationSignups = useQuery(api.applicationNotifications.getAll);
    const notificationStats = useQuery(api.applicationNotifications.getCountByCity);

    // Integrations
    const integrationStatus = useQuery(api.integrations.getEventbriteStatus, {});
    const setEventbriteSettings = useMutation(api.integrations.setEventbriteSettings);
    const [ebToken, setEbToken] = useState('');
    const [ebOrgId, setEbOrgId] = useState('');

    const updateUserRoleMutation = useMutation(api.users.updateUserRole);

    // Mutations for updating application status
    const updateArtistStatus = useMutation(api.artistApplications.updateApplicationStatus);
    const updateVendorStatus = useMutation(api.vendorApplications.updateVendorApplicationStatus);
    const updateContactStatus = useMutation(api.contactForms.updateContactStatus);
    const toggleCityApplications = useMutation(api.cities.toggleApplications);

    // Modal windows state for viewing full applications
    type ArtistAppDoc = Doc<'artistApplications'> & { user?: { fullName?: string; email?: string } | null };
    type VendorAppDoc = Doc<'vendorApplications'> & { user?: { fullName?: string; email?: string } | null };
    type AppWindow = { id: string; label: string; type: 'artist' | 'vendor'; app: ArtistAppDoc | VendorAppDoc; minimized: boolean };
    const [appWindows, setAppWindows] = useState<AppWindow[]>([]);

    const openAppWindow = (type: 'artist' | 'vendor', app: ArtistAppDoc | VendorAppDoc) => {
        const id = `${type}-${app._id}`;
        setAppWindows((prev) => {
            const idx = prev.findIndex((w) => w.id === id);
            if (idx >= 0) {
                const copy = prev.slice();
                const w = { ...copy[idx], minimized: false };
                copy.splice(idx, 1); copy.push(w);
                return copy;
            }
            const label = `${type === 'artist' ? 'Artist' : 'Vendor'}: ${app.user?.fullName || app._id}`;
            const next = [...prev, { id, label, type, app, minimized: false }];
            if (next.length > 10) next.shift();
            return next;
        });
    };

    const closeAppWindow = (id: string) => setAppWindows((prev) => prev.filter((w) => w.id !== id));
    const minimizeAppWindow = (id: string) => setAppWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
    const restoreAppWindow = (id: string) => setAppWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: false } : w)));

    const ArtistAppDetails = ({ app }: { app: ArtistAppDoc }) => (
        <div className="space-y-2 text-sm">
            <div><span className="text-gray-400">Name:</span> {app.user?.fullName}</div>
            <div><span className="text-gray-400">Email:</span> {app.user?.email}</div>
            <div><span className="text-gray-400">Medium:</span> {app.medium}</div>
            <div><span className="text-gray-400">Experience:</span> {app.experienceLevel}</div>
            {app.artistStatement && (
                <div>
                    <span className="text-gray-400">Statement:</span>
                    <div className="whitespace-pre-wrap mt-1">{app.artistStatement}</div>
                </div>
            )}
        </div>
    );

    const VendorAppDetails = ({ app }: { app: VendorAppDoc }) => (
        <div className="space-y-2 text-sm">
            <div><span className="text-gray-400">Name:</span> {app.user?.fullName}</div>
            <div><span className="text-gray-400">Email:</span> {app.user?.email}</div>
            <div><span className="text-gray-400">Business:</span> {app.businessName}</div>
            <div><span className="text-gray-400">Products:</span> {app.productDescription}</div>
            <div><span className="text-gray-400">Booth Size:</span> {app.boothSizeNeeded}</div>
        </div>
    );


    // Loading state
    if (!isLoaded || !artistApplications || !vendorApplications || !contactSubmissions || !userStats || !allCities) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
                    <p className="text-gray-300">Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    // Access control check
    if (!canViewAdminDashboard()) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-pink-500 mb-4">Access Denied</h1>
                    <p className="text-gray-300 mb-4">
                        You don&apos;t have permission to access the admin dashboard.
                    </p>
                    <p className="text-gray-400 text-sm">
                        Required role: admin | Your role: {userRole}
                    </p>
                </div>
            </div>
        );
    }

    // Calculate stats
    const totalArtistApplications = artistApplications.length;
    const pendingArtistApplications = artistApplications.filter((app: { status: string }) => app.status === 'pending').length;
    const approvedArtistApplications = artistApplications.filter((app: { status: string }) => app.status === 'approved').length;

    const totalVendorApplications = vendorApplications.length;
    const pendingVendorApplications = vendorApplications.filter((app: { status: string }) => app.status === 'pending').length;
    const approvedVendorApplications = vendorApplications.filter((app: { status: string }) => app.status === 'approved').length;

    const totalContactSubmissions = contactSubmissions.length;
    const unreadContactSubmissions = contactSubmissions.filter((sub: { status: string }) => sub.status === 'new').length;

    const totalUsers = userStats?.totalUsers || 0;
    const adminUsers = userStats?.usersByRole.admin || 0;

    const handleStatusUpdate = async (
        type: 'artist' | 'vendor' | 'contact',
        id: Id<'artistApplications'> | Id<'vendorApplications'> | Id<'contactForms'>,
        newStatus: string
    ) => {
        try {
            if (type === 'artist' && convexUser) {
                await updateArtistStatus({
                    applicationId: id as Id<'artistApplications'>,
                    status: newStatus as 'pending' | 'approved' | 'rejected' | 'under_review',
                    reviewedBy: convexUser._id
                });
            } else if (type === 'vendor' && convexUser) {
                await updateVendorStatus({
                    applicationId: id as Id<'vendorApplications'>,
                    status: newStatus as 'pending' | 'approved' | 'rejected' | 'under_review',
                    reviewedBy: convexUser._id
                });
            } else if (type === 'contact') {
                await updateContactStatus({
                    id: id as Id<'contactForms'>,
                    status: newStatus as 'new' | 'read' | 'responded'
                });
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };


    return (
        <div className="min-h-screen bg-black text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <section className="hero-section mb-8">
                        <div className="hero-content">
                            <h1 className="hero-title">Admin Dashboard</h1>
                            <p className="hero-subtitle">
                                Manage Chocolate and Art Show events, artists, and submissions
                            </p>
                        </div>
                    </section>

                    {/* Stats Overview */}
                    <section className="cities-grid mb-8">
                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Artist Applications</h2>
                                <span className="city-card__status">{totalArtistApplications}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {pendingArtistApplications} pending • {approvedArtistApplications} approved
                                </div>
                            </div>
                        </article>

                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Vendor Applications</h2>
                                <span className="city-card__status">{totalVendorApplications}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {pendingVendorApplications} pending • {approvedVendorApplications} approved
                                </div>
                            </div>
                        </article>

                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Contact Messages</h2>
                                <span className="city-card__status">{totalContactSubmissions}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {unreadContactSubmissions} unread messages
                                </div>
                            </div>
                        </article>
                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Total Users</h2>
                                <span className="city-card__status">{totalUsers}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {adminUsers} admin users
                                </div>
                            </div>
                        </article>
                    </section>

                    {/* Tab Navigation */}
                    <div className="mb-8">
                        <nav className="flex items-center gap-4 flex-wrap">
                            {[
                                { key: 'overview', label: 'Overview' },
                                { key: 'artists', label: 'Artist Applications' },
                                { key: 'vendors', label: 'Vendor Applications' },
                                { key: 'contacts', label: 'Contact Messages' },
                                { key: 'users', label: 'Users' },
                                { key: 'badges', label: 'Badges' },
                                { key: 'data', label: 'Data' },
                                { key: 'sync', label: 'Sync Eventbrite' },
                                { key: 'notifications', label: 'Notification Signups' },
                                { key: 'settings', label: 'Settings' }
                            ].map((tab) => (
                                <div key={tab.key} className="relative">
                                    <button
                                        onClick={() => {
                                            if (tab.key === 'data') setDataMenuOpen((v) => !v);
                                            else setSelectedTab(tab.key as typeof selectedTab);
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium transition-colors duration-300 ${selectedTab === tab.key
                                            ? 'bg-pink-500 text-white'
                                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                            }`}
                                        aria-haspopup={tab.key === 'data' ? 'menu' : undefined}
                                        aria-expanded={tab.key === 'data' ? dataMenuOpen : undefined}
                                    >
                                        {tab.label}
                                    </button>

                                    {/* Data dropdown - positioned directly below the Data button */}
                                    {tab.key === 'data' && dataMenuOpen && (
                                        <div className="absolute top-full mt-2 left-0 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-10 w-56">
                                            <button
                                                className={`w-full text-left px-4 py-2 hover:bg-gray-800 ${selectedDataSection === 'cities' ? 'text-pink-400' : 'text-gray-200'}`}
                                                onClick={() => { setSelectedTab('data'); setSelectedDataSection('cities'); setDataMenuOpen(false); }}
                                            >
                                                Cities
                                            </button>
                                            <button
                                                className={`w-full text-left px-4 py-2 hover:bg-gray-800 ${selectedDataSection === 'venues' ? 'text-pink-400' : 'text-gray-200'}`}
                                                onClick={() => { setSelectedTab('data'); setSelectedDataSection('venues'); setDataMenuOpen(false); }}
                                            >
                                                Venues
                                            </button>
                                            <button
                                                className={`w-full text-left px-4 py-2 hover:bg-gray-800 ${selectedDataSection === 'shows' ? 'text-pink-400' : 'text-gray-200'}`}
                                                onClick={() => { setSelectedTab('data'); setSelectedDataSection('shows'); setDataMenuOpen(false); }}
                                            >
                                                Shows
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <section className="bg-gray-900 rounded-lg p-6">
                        {selectedTab === 'overview' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-lg font-medium text-white mb-4">Recent Artist Applications</h3>
                                        <div className="space-y-3">
                                            {artistApplications.slice(0, 5).map((app: { _id: string; user?: { fullName?: string } | null; status?: string; medium?: string }) => (
                                                <div key={app._id} className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-white text-sm">{app.user?.fullName}</p>
                                                        <p className="text-gray-400 text-xs">{app.medium}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                            app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-lg font-medium text-white mb-4">Recent Contact Messages</h3>
                                        <div className="space-y-3">
                                            {contactSubmissions.slice(0, 5).map((contact: { _id: string; name?: string; email?: string; status?: string; subject?: string; message?: string }) => (
                                                <div key={contact._id} className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-white text-sm">{contact.name}</p>
                                                        <p className="text-gray-400 text-xs">{contact.subject}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${contact.status === 'responded' ? 'bg-green-100 text-green-800' :
                                                        contact.status === 'read' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {contact.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'artists' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Artist Applications</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Medium</th>
                                                <th className="pb-3 text-gray-300">Experience</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {artistApplications.map((app: ArtistAppDoc) => (
                                                <tr key={app._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{app.user?.fullName}</td>
                                                    <td className="py-3 text-gray-300">{app.user?.email}</td>
                                                    <td className="py-3 text-gray-300">{app.medium}</td>
                                                    <td className="py-3 text-gray-300">{app.experienceLevel}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => openAppWindow('artist', app)}
                                                                className="px-2 py-1 text-sm rounded border border-gray-600 bg-gray-800 hover:bg-gray-700 text-white"
                                                            >
                                                                View
                                                            </button>
                                                            <select
                                                                value={app.status}
                                                                onChange={(e) => handleStatusUpdate('artist', app._id as Id<'artistApplications'>, e.target.value)}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="pending">Pending</option>
                                                                <option value="under_review">Under Review</option>
                                                                <option value="approved">Approved</option>
                                                                <option value="rejected">Rejected</option>
                                                            </select>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'vendors' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Vendor Applications</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Business</th>
                                                <th className="pb-3 text-gray-300">Products</th>
                                                <th className="pb-3 text-gray-300">Booth Size</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {vendorApplications.map((app: VendorAppDoc) => (
                                                <tr key={app._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{app.user?.fullName}</td>
                                                    <td className="py-3 text-gray-300">{app.businessName}</td>
                                                    <td className="py-3 text-gray-300">{app.productDescription}</td>
                                                    <td className="py-3 text-gray-300">{app.boothSizeNeeded}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => openAppWindow('vendor', app)}
                                                                className="px-2 py-1 text-sm rounded border border-gray-600 bg-gray-800 hover:bg-gray-700 text-white"
                                                            >
                                                                View
                                                            </button>
                                                            <select
                                                                value={app.status}
                                                                onChange={(e) => handleStatusUpdate('vendor', app._id as Id<'vendorApplications'>, e.target.value)}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="pending">Pending</option>
                                                                <option value="under_review">Under Review</option>
                                                                <option value="approved">Approved</option>
                                                                <option value="rejected">Rejected</option>
                                                            </select>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'contacts' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Contact Messages</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Subject</th>
                                                <th className="pb-3 text-gray-300">Message</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {contactSubmissions.map((contact: { _id: string; name?: string; email?: string; status?: string; subject?: string; message?: string }) => (
                                                <tr key={contact._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{contact.name}</td>
                                                    <td className="py-3 text-gray-300">{contact.email}</td>
                                                    <td className="py-3 text-gray-300">{contact.subject}</td>
                                                    <td className="py-3 text-gray-300 max-w-xs truncate">{contact.message}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${contact.status === 'responded' ? 'bg-green-100 text-green-800' :
                                                            contact.status === 'read' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {contact.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <select
                                                            value={contact.status}
                                                            onChange={(e) => handleStatusUpdate('contact', contact._id as Id<'contactForms'>, e.target.value)}
                                                            className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                        >
                                                            <option value="new">New</option>
                                                            <option value="read">Read</option>
                                                            <option value="responded">Responded</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'users' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Role</th>
                                                <th className="pb-3 text-gray-300">Joined</th>
                                                <th className="pb-3 text-gray-300">Applications</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {allUsers?.page?.map((user: { _id: Id<'users'>; clerkId?: string; fullName?: string; email?: string; phone?: string; createdAt?: number; role?: string }) => {
                                                const userArtistApps = artistApplications?.filter((app: { userId: Id<'users'> }) => app.userId === user._id).length || 0;
                                                const userVendorApps = vendorApplications?.filter((app: { userId: Id<'users'> }) => app.userId === user._id).length || 0;

                                                return (
                                                    <tr key={user._id} className="border-b border-gray-800">
                                                        <td className="py-3 text-white">{user.fullName}</td>
                                                        <td className="py-3 text-gray-300">{user.email}</td>
                                                        <td className="py-3">
                                                            <select
                                                                value={user.role}
                                                                onChange={async (e) => {
                                                                    const newRole = e.target.value as 'user' | 'attendee' | 'artist' | 'vendor' | 'crew' | 'staff' | 'admin'
                                                                    try {
                                                                        await updateUserRoleMutation({ userId: user._id, newRole })
                                                                        // Mirror numeric level to Clerk publicMetadata for UI consumption
                                                                        const roleLevel = newRole === 'admin' ? 5 : (newRole === 'crew' || newRole === 'staff') ? 4 : (newRole === 'artist' || newRole === 'vendor') ? 3 : (newRole === 'attendee') ? 2 : 1
                                                                        const clerkUserId = user.clerkId
                                                                        if (clerkUserId) {
                                                                            await fetch('/api/clerk/set-role-level', {
                                                                                method: 'POST',
                                                                                headers: { 'Content-Type': 'application/json' },
                                                                                body: JSON.stringify({ clerkUserId, roleLevel })
                                                                            })
                                                                        }
                                                                    } catch (err) {
                                                                        console.error('Failed to update role', err)
                                                                    }
                                                                }}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="user">user</option>
                                                                <option value="attendee">attendee</option>
                                                                <option value="artist">artist</option>
                                                                <option value="vendor">vendor</option>
                                                                <option value="crew">crew</option>
                                                                <option value="staff">staff</option>
                                                                <option value="admin">admin</option>
                                                            </select>
                                                        </td>
                                                        <td className="py-3 text-gray-300">
                                                            {new Date(user.createdAt ?? 0).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-3 text-gray-300">
                                                            {userArtistApps + userVendorApps} total
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'badges' && (
                            <div>



                                <h2 className="text-2xl font-bold text-white mb-6">Badge Management</h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <BadgeStats />
                                    <BadgeLeaderboard limit={15} />
                                </div>

                                <div className="mt-6">
                                    <BadgesManagerPanel />
                                </div>

                            </div>
                        )}

                        {selectedTab === 'data' && (
                            <div>
                                {selectedDataSection === 'cities' && (
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-6">Manage Cities</h2>
                                        <p className="text-gray-300 mb-6">
                                            Control which cities are currently accepting applications. When enabled, the city will appear on the Apply page.
                                        </p>

                                        <DataManagerCitiesForm />

                                        <div className="bg-gray-800 rounded-lg p-6">
                                            <div className="grid gap-4">
                                                {allCities?.map((city: { _id: string; name?: string; state?: string; venueCount?: number; showsPerYear?: number; isActive?: boolean; acceptingApplications?: boolean }) => (
                                                    <div key={city._id} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                                                        <div>
                                                            <h3 className="text-white font-medium">{city.name}, {city.state}</h3>
                                                            <p className="text-gray-400 text-sm">
                                                                {city.showsPerYear} shows per year • {city.isActive ? 'Active' : 'Inactive'}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center space-x-4">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${city.acceptingApplications
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-red-100 text-red-800'
                                                                }`}>
                                                                {city.acceptingApplications ? 'Accepting Applications' : 'Not Accepting'}
                                                            </span>
                                                            <button
                                                                onClick={() => toggleCityApplications({
                                                                    cityId: city._id as Id<'cities'>,
                                                                    acceptingApplications: !city.acceptingApplications
                                                                })}
                                                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${city.acceptingApplications
                                                                    ? 'bg-red-600 hover:bg-red-700 text-white'
                                                                    : 'bg-green-600 hover:bg-green-700 text-white'
                                                                    }`}
                                                            >
                                                                {city.acceptingApplications ? 'Disable' : 'Enable'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {selectedDataSection === 'venues' && (
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-6">Manage Venues</h2>
                                        <DataManagerVenues />
                                    </div>
                                )}

                                {selectedDataSection === 'shows' && (
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-6">Manage Shows</h2>
                                        <DataManagerShows />
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedTab === 'sync' && (
                            <div className="space-y-8">
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-4">Sync Eventbrite</h2>
                                    <EventbriteSyncPanel />
                                </div>
                                <div className="pt-6 border-t border-gray-800">
                                    <h2 className="text-2xl font-bold text-white mb-2">Media Migration</h2>
                                    <p className="text-gray-300 mb-4 text-sm">Move legacy convex.cloud images to R2 and update references.</p>
                                    <MigrateMediaPanel />
                                </div>
                            </div>
                        )}


                        {selectedTab === 'notifications' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Notification Signups</h2>

                                {/* Stats Overview */}
                                {notificationStats && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                                        {notificationStats.map((stat: { cityId: string; city?: string; total?: number; artist?: number; vendor?: number; notified?: number }) => (
                                            <div key={stat.cityId} className="bg-gray-800 rounded-lg p-6">
                                                <h3 className="text-white font-medium mb-2">{stat.city}</h3>
                                                <div className="space-y-1 text-sm">
                                                    <p className="text-gray-300">Total: {stat.total}</p>
                                                    <p className="text-blue-400">Artists: {stat.artist}</p>
                                                    <p className="text-purple-400">Vendors: {stat.vendor}</p>
                                                    <p className="text-green-400">Notified: {stat.notified}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* All Signups Table */}
                                <div className="bg-gray-800 rounded-lg p-6">
                                    <h3 className="text-white font-medium mb-4">All Notification Signups</h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="border-b border-gray-700">
                                                    <th className="text-gray-300 font-medium py-3 px-4">Email</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">City</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Type</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Submitted</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {notificationSignups?.map((signup: { _id: string; email?: string; city?: string; createdAt?: number; artist?: boolean; vendor?: boolean; submittedAt?: number; notified?: boolean }) => (
                                                    <tr key={signup._id} className="border-b border-gray-700 hover:bg-gray-700">
                                                        <td className="py-3 px-4 text-white">{signup.email}</td>
                                                        <td className="py-3 px-4 text-gray-300">{signup.city}</td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex space-x-2">
                                                                {signup.artist && (
                                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Artist</span>
                                                                )}
                                                                {signup.vendor && (
                                                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">Vendor</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-gray-300">
                                                            {new Date(signup.submittedAt ?? 0).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <span className={`px-2 py-1 text-xs rounded ${signup.notified
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {signup.notified ? 'Notified' : 'Pending'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'settings' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Settings</h2>
                                <div className="bg-gray-800 rounded-lg p-6 max-w-2xl">
                                    <h3 className="text-white font-medium mb-2">Eventbrite Integration</h3>
                                    <p className="text-gray-400 text-sm mb-4">Configure your Eventbrite Personal OAuth token for server-side syncing. The token is stored securely and never sent back to clients.</p>

                                    <div className="mb-4">
                                        <span className="text-sm text-gray-300">Status: </span>
                                        <span className={`text-sm font-medium ${integrationStatus?.configured ? 'text-green-400' : 'text-red-400'}`}>
                                            {integrationStatus?.configured ? 'Configured' : 'Not Configured'}
                                        </span>
                                        {integrationStatus?.updatedAt && (
                                            <span className="text-xs text-gray-400 ml-2">(updated {new Date(integrationStatus.updatedAt).toLocaleString()})</span>
                                        )}
                                    </div>

                                    <form
                                        onSubmit={async (e) => {
                                            e.preventDefault();
                                            try {
                                                await setEventbriteSettings({ token: ebToken, organizationId: ebOrgId || undefined });
                                                setEbToken('');
                                                setEbOrgId('');
                                                alert('Eventbrite settings saved');
                                            } catch (e) {
                                                console.error(e);
                                                alert('Failed to save settings');
                                            }
                                        }}
                                        className="space-y-4"
                                    >
                                        <div>
                                            <label className="block text-sm text-gray-300 mb-1">Personal OAuth Token</label>
                                            <input
                                                type="password"
                                                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
                                                placeholder="EB Personal OAuth token"
                                                value={ebToken}
                                                onChange={(e) => setEbToken(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-300 mb-1">Organization ID (optional)</label>
                                            <input
                                                type="text"
                                                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
                                                placeholder="e.g. 1234567890"
                                                value={ebOrgId}
                                                onChange={(e) => setEbOrgId(e.target.value)}
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button type="submit" className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-medium">Save</button>
                                            {integrationStatus?.configured && (
                                                <span className="text-xs text-gray-400">A token is already configured; saving will replace it.</span>
                                            )}
                                        </div>
                                    </form>
                                </div>
                                <div className="mt-8 border-t border-gray-800 pt-6">
                                    <h3 className="text-white font-medium mb-3">Homepage Spotlight</h3>
                                    {/* Admin-managed spotlight editor */}
                                    <div className="max-w-3xl space-y-8">
                                        {/* Artist Featured Spotlight */}
                                        <SpotlightPanel />
                                        {/* Music Spotlight */}
                                        <MusicSpotlightPanel />
                                    </div>
                                </div>

                            </div>
                        )}
                    </section>

                    {/* Modal Dock */}
                    <ModalDock
                        items={appWindows
                            .filter((w) => w.minimized)
                            .map((w) => ({ id: w.id, label: w.label, onRestore: () => restoreAppWindow(w.id) }))}
                    />

                    {/* Open Modals */}
                    {appWindows
                        .filter((w) => !w.minimized)
                        .map((w) => (
                            <WindowModal
                                key={w.id}
                                open
                                title={w.label}
                                onClose={() => closeAppWindow(w.id)}
                                onMinimize={() => minimizeAppWindow(w.id)}
                            >
                                {w.type === 'artist' ? (
                                    <ArtistAppDetails app={w.app as ArtistAppDoc} />
                                ) : (
                                    <VendorAppDetails app={w.app as VendorAppDoc} />
                                )}
                            </WindowModal>
                        ))}

                </div>
            </div>
        </div>
    );
}