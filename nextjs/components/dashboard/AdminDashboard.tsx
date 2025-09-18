'use client';

import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { Id } from '@/convex/_generated/dataModel';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { BadgeStats, BadgeLeaderboard } from '@/components/badges/BadgeDisplay';
import DataManagerCitiesForm from '@/components/admin/DataManagerCitiesForm';
import DataManagerVenues from '@/components/admin/DataManagerVenues';
import DataManagerShows from '@/components/admin/DataManagerShows';
import BadgesManagerPanel from '@/components/admin/BadgesManagerPanel';


export default function AdminDashboard() {
    const [selectedTab, setSelectedTab] = useState<'overview' | 'artists' | 'vendors' | 'contacts' | 'users' | 'badges' | 'cities' | 'venues' | 'shows' | 'notifications' | 'sync' | 'maintenance' | 'settings'>('overview');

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

    const listOrgEvents = useAction(api.integrations.listEventbriteOrgEvents);
    const syncNewEvents = useAction(api.integrations.syncEventbriteNewEvents);
    const [eventsPreview, setEventsPreview] = useState<{ id: string; name: string | null; venue: { city: string | null } | null }[] | null>(null);
    const [checking, setChecking] = useState(false);
    const [syncing, setSyncing] = useState(false);

    // Maintenance mutations
    const normalizeCities = useMutation(api.cities.adminNormalizeAndDeduplicateCities);
    const normalizeVenues = useMutation(api.venues.adminNormalizeAndDeduplicateVenues);
    const [maintainingCities, setMaintainingCities] = useState(false);
    const [maintainingVenues, setMaintainingVenues] = useState(false);

    const updateUserRoleMutation = useMutation(api.users.updateUserRole);

    // Mutations for updating application status
    const updateArtistStatus = useMutation(api.artistApplications.updateApplicationStatus);
    const updateVendorStatus = useMutation(api.vendorApplications.updateVendorApplicationStatus);
    const updateContactStatus = useMutation(api.contactForms.updateContactStatus);
    const toggleCityApplications = useMutation(api.cities.toggleApplications);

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
    const pendingArtistApplications = artistApplications.filter(app => app.status === 'pending').length;
    const approvedArtistApplications = artistApplications.filter(app => app.status === 'approved').length;

    const totalVendorApplications = vendorApplications.length;
    const pendingVendorApplications = vendorApplications.filter(app => app.status === 'pending').length;
    const approvedVendorApplications = vendorApplications.filter(app => app.status === 'approved').length;

    const totalContactSubmissions = contactSubmissions.length;
    const unreadContactSubmissions = contactSubmissions.filter(sub => sub.status === 'new').length;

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
                                Manage Chocolate & Art Show events, artists, and submissions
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
                        <nav className="flex space-x-4">
                            {[
                                { key: 'overview', label: 'Overview' },
                                { key: 'artists', label: 'Artist Applications' },
                                { key: 'vendors', label: 'Vendor Applications' },
                                { key: 'contacts', label: 'Contact Messages' },
                                { key: 'users', label: 'Users' },
                                { key: 'badges', label: 'Badges' },
                                { key: 'cities', label: 'Data: Cities' },
                                { key: 'venues', label: 'Data: Venues' },
                                { key: 'shows', label: 'Data: Shows' },
                                { key: 'notifications', label: 'Notification Signups' },
                                { key: 'sync', label: 'Sync Eventbrite' },
                                { key: 'maintenance', label: 'Maintenance' },
                                { key: 'settings', label: 'Settings' }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setSelectedTab(tab.key as typeof selectedTab)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-300 ${selectedTab === tab.key
                                        ? 'bg-pink-500 text-white'
                                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                        }`}
                                >
                                    {tab.label}
                                </button>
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
                                            {artistApplications.slice(0, 5).map((app) => (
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
                                            {contactSubmissions.slice(0, 5).map((contact) => (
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
                                            {artistApplications.map((app) => (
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
                                                        <select
                                                            value={app.status}
                                                            onChange={(e) => handleStatusUpdate('artist', app._id, e.target.value)}
                                                            className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="under_review">Under Review</option>
                                                            <option value="approved">Approved</option>
                                                            <option value="rejected">Rejected</option>
                                                        </select>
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
                                            {vendorApplications.map((app) => (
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
                                                        <select
                                                            value={app.status}
                                                            onChange={(e) => handleStatusUpdate('vendor', app._id, e.target.value)}
                                                            className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="under_review">Under Review</option>
                                                            <option value="approved">Approved</option>
                                                            <option value="rejected">Rejected</option>
                                                        </select>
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
                                            {contactSubmissions.map((contact) => (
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
                                                            onChange={(e) => handleStatusUpdate('contact', contact._id, e.target.value)}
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
                                            {allUsers?.page?.map((user) => {
                                                const userArtistApps = artistApplications?.filter(app => app.userId === user._id).length || 0;
                                                const userVendorApps = vendorApplications?.filter(app => app.userId === user._id).length || 0;

                                                return (
                                                    <tr key={user._id} className="border-b border-gray-800">
                                                        <td className="py-3 text-white">{user.fullName}</td>
                                                        <td className="py-3 text-gray-300">{user.email}</td>
                                                        <td className="py-3">
                                                            <select
                                                                value={user.role}
                                                                onChange={(e) => updateUserRoleMutation({ userId: user._id, newRole: e.target.value as 'user' | 'attendee' | 'artist' | 'vendor' | 'crew' | 'staff' | 'admin' })}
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
                                                            {new Date(user._creationTime).toLocaleDateString()}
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

                        {selectedTab === 'cities' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Cities</h2>
                                <p className="text-gray-300 mb-6">
                                    Control which cities are currently accepting applications. When enabled, the city will appear on the Apply page.
                                </p>


                                <DataManagerCitiesForm />

                                <div className="bg-gray-800 rounded-lg p-6">
                                    <div className="grid gap-4">
                                        {allCities?.map((city) => (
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
                                                            cityId: city._id,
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


                        {selectedTab === 'venues' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Venues</h2>
                                <DataManagerVenues />
                            </div>
                        )}

                        {selectedTab === 'shows' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Shows</h2>
                                <DataManagerShows />
                            </div>
                        )}

                        {selectedTab === 'notifications' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Notification Signups</h2>

                                {/* Stats Overview */}
                                {notificationStats && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                                        {notificationStats.map((stat) => (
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
                                                {notificationSignups?.map((signup) => (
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
                                                            {new Date(signup.submittedAt).toLocaleDateString()}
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

                        {selectedTab === 'sync' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Sync Eventbrite</h2>
                                {!integrationStatus?.configured && (
                                    <p className="text-yellow-400 text-sm mb-4">Add your Eventbrite token in Settings first.</p>
                                )}
                                <div className="flex items-center gap-3 mb-6">
                                    <button
                                        disabled={!integrationStatus?.configured || checking}
                                        onClick={async () => {
                                            try {
                                                setChecking(true);
                                                const data = await listOrgEvents({});
                                                setEventsPreview(data.events ?? []);
                                            } finally {
                                                setChecking(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${checking ? 'bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                                    >
                                        {checking ? 'Checking…' : 'Check for Org Events'}
                                    </button>
                                    <button
                                        disabled={!integrationStatus?.configured || syncing}
                                        onClick={async () => {
                                            try {
                                                setSyncing(true);
                                                const res = await syncNewEvents({});
                                                alert(`Imported ${res.createdCount} new events`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('Sync failed');
                                            } finally {
                                                setSyncing(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${syncing ? 'bg-gray-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
                                    >
                                        {syncing ? 'Syncing…' : 'Import New Events'}
                                    </button>
                                </div>
                                {eventsPreview && (
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-white font-medium mb-2">Organization Events Preview</h3>
                                        <p className="text-gray-400 text-sm mb-3">Found {eventsPreview.length} events from Eventbrite.</p>
                                        <ul className="space-y-2 max-h-64 overflow-auto pr-2">
                                            {eventsPreview.map((ev: { id: string; name: string | null; venue: { city: string | null } | null }) => (
                                                <li key={ev.id} className="text-sm text-gray-300 flex justify-between gap-4">
                                                    <span className="truncate">{ev.name || ev.id}</span>
                                                    <span className="text-gray-500">{ev.venue?.city ?? 'Unknown City'}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedTab === 'maintenance' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Maintenance</h2>
                                <p className="text-gray-400 text-sm mb-4">Normalize and merge duplicate Cities and Venues. This operation reassigns references safely before deleting duplicates.</p>
                                <div className="flex items-center gap-3 mb-6">
                                    <button
                                        disabled={maintainingCities}
                                        onClick={async () => {
                                            if (!confirm('Normalize & deduplicate Cities? This will merge duplicates and update references.')) return;
                                            try {
                                                setMaintainingCities(true);
                                                const res = await normalizeCities({});
                                                alert(`Cities: patched=${res.patched ?? 0}, reassigned=${res.reassigned ?? 0}, removed=${res.removed ?? 0}`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('City maintenance failed');
                                            } finally {
                                                setMaintainingCities(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${maintainingCities ? 'bg-gray-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white`}
                                    >
                                        {maintainingCities ? 'Working…' : 'Normalize & Deduplicate Cities'}
                                    </button>

                                    <button
                                        disabled={maintainingVenues}
                                        onClick={async () => {
                                            if (!confirm('Normalize & deduplicate Venues? This will merge duplicates and update references.')) return;
                                            try {
                                                setMaintainingVenues(true);
                                                const res = await normalizeVenues({});
                                                alert(`Venues: normalized=${res.normalized ?? 0}, reassignedShows=${res.reassignedShows ?? 0}, removedDuplicates=${res.removedDuplicates ?? 0}`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('Venue maintenance failed');
                                            } finally {
                                                setMaintainingVenues(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${maintainingVenues ? 'bg-gray-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}
                                    >
                                        {maintainingVenues ? 'Working…' : 'Normalize & Deduplicate Venues'}
                                    </button>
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
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}