'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import AvatarCoverUploader from '@/components/upload/AvatarCoverUploader';
import { useRoleAccess } from '@/hooks/useRoleAccess';
// import { Id } from '@/convex/_generated/dataModel';
import BadgeDisplay from '@/components/badges/BadgeDisplay';

export default function UserProfile() {
  const { user, convexUser, isLoaded } = useRoleAccess();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    phone: '',
    avatarUrl: '' as string | undefined,
    coverUrl: '' as string | undefined,
  });
  const [cacheTag, setCacheTag] = useState<number>(Date.now());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const withCache = (url?: string) => (url ? `${url}${url.includes('?') ? '&' : '?'}v=${cacheTag}` : url);

  // Get user's badges
  const userBadges = useQuery(api.userBadges.getUserBadges,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  // Get user's artwork
  const userArtwork = useQuery(api.userArtwork.getUserArtwork,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  // Public profile (for URL)
  const effectiveRole: 'artist' | 'vendor' = (convexUser?.role === 'admin' ? 'artist' : (convexUser?.role as 'artist' | 'vendor')) || 'artist';
  const myPublicProfile = useQuery(api.profiles.getPublicProfileForUser,
    convexUser ? { userId: convexUser._id, role: effectiveRole } : "skip"
  );

  // Eventbrite connection status
  type EBLink = {
    linked: boolean;
    lastSyncAt: number | null;
    ordersCount: number | null; // CA-only orders
    accountEmail?: string | null;
    accountName?: string | null;
  };
  const ebLink = useQuery(api.eventbriteAccounts.getMyEventbriteLink, {}) as EBLink | undefined;
  const disconnectEb = useMutation(api.eventbriteAccounts.disconnectMyEventbrite);

  const syncMyOrders = useAction(api.eventbriteAccounts.syncMyOrders);

  // Mutations
  const updateUser = useMutation(api.users.updateUserProfile);
  const upsertPublic = useMutation(api.profiles.upsertMyProfile);

  // Initialize form data when convex user loads
  useEffect(() => {
    if (convexUser) {
      setFormData({
        firstName: convexUser.firstName || '',
        lastName: convexUser.lastName || '',
        bio: convexUser.bio || '',
        location: convexUser.location || '',
        phone: convexUser.phone || '',
        avatarUrl: convexUser.profileImage || myPublicProfile?.profile?.avatarUrl || undefined,
        coverUrl: myPublicProfile?.profile?.coverUrl || undefined,
      });
    }
  }, [convexUser, myPublicProfile]);

  // Copy-to-clipboard UI state (must be declared before any conditional returns)
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');
  useEffect(() => {
    if (typeof window !== 'undefined') setOrigin(window.location.origin);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convexUser) return;

    try {
      await updateUser({
        userId: convexUser._id,
        firstName: formData.firstName,
        lastName: formData.lastName,
        bio: formData.bio,
        location: formData.location,
        phone: formData.phone,
        profileImage: formData.avatarUrl,
      });

      // Keep public profile avatar/cover in sync (preserve username/role)
      const existingSlug = myPublicProfile && 'profile' in myPublicProfile ? myPublicProfile.profile.usernameSlug : undefined;
      const username = existingSlug || (convexUser.fullName || convexUser.firstName || 'user');
      await upsertPublic({
        role: (convexUser.role === 'vendor' ? 'vendor' : 'artist'),
        username,
        displayName: convexUser.fullName || `${formData.firstName} ${formData.lastName}`.trim(),
        bio: formData.bio,
        avatarUrl: formData.avatarUrl,
        coverUrl: formData.coverUrl,
      });

      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (!isLoaded || !user || !convexUser) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading profile...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <section className="hero-section mb-8">
            <div className="hero-content">
              <h1 className="hero-title">My Profile</h1>
              <p className="hero-subtitle">
                Manage your account information and preferences
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Information */}
            <div className="lg:col-span-2">
              <div className="bg-gray-900 rounded-lg p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Profile Information</h2>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="btn btn-primary"
                  >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>

                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Public Profile URL (read-only) */}
                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">Public Profile URL</label>
                      <div className="flex items-center gap-3">
                        {(() => {
                          const slug = myPublicProfile && 'profile' in myPublicProfile ? myPublicProfile.profile.usernameSlug : null;
                          const path = slug ? `/public/${effectiveRole}/${slug}` : '';
                          const value = slug ? `${origin}${path}` : 'No public profile yet';
                          return (
                            <>
                              <input
                                type="text"
                                readOnly
                                value={value}
                                className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none"
                              />
                              {slug && (
                                <>
                                  <a
                                    href={path}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm"
                                  >
                                    Open
                                  </a>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await navigator.clipboard.writeText(value);
                                        setCopied(true);
                                        setTimeout(() => setCopied(false), 750);
                                      } catch (e) {
                                        console.error(e);
                                      }
                                    }}
                                    className={`px-3 py-2 rounded-lg text-white text-sm ${copied ? 'bg-green-600' : 'bg-gray-700 hover:bg-gray-600'}`}
                                    aria-live="polite"
                                  >
                                    {copied ? 'Copied!' : 'Copy'}
                                  </button>
                                </>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Avatar & Cover uploaders (R2 + optional crop) */}
                    <div className="grid grid-cols-1 gap-4">
                      <AvatarCoverUploader
                        label="Profile Photo"
                        currentUrl={withCache(formData.avatarUrl)}
                        folder="profiles/avatars"
                        aspect={1}
                        onUploaded={async (url) => {
                          setFormData((p) => ({ ...p, avatarUrl: url }));
                          try {
                            if (convexUser) {
                              await updateUser({
                                userId: convexUser._id,
                                firstName: formData.firstName,
                                lastName: formData.lastName,
                                bio: formData.bio,
                                location: formData.location,
                                phone: formData.phone,
                                profileImage: url,
                              });
                              const existingSlug = myPublicProfile && 'profile' in myPublicProfile ? myPublicProfile.profile.usernameSlug : undefined;
                              const username = existingSlug || (convexUser.fullName || convexUser.firstName || 'user');
                              await upsertPublic({
                                role: (convexUser.role === 'vendor' ? 'vendor' : 'artist'),
                                username,
                                displayName: convexUser.fullName || `${formData.firstName} ${formData.lastName}`.trim(),
                                bio: formData.bio,
                                avatarUrl: url,
                                coverUrl: formData.coverUrl,
                              });
                              setCacheTag(Date.now());
                              setToastMsg('Profile photo saved');
                              setTimeout(() => setToastMsg(null), 1500);
                            }
                          } catch (e) {
                            console.error('Failed to save avatar to profile:', e);
                          }
                        }}
                      />
                      <AvatarCoverUploader
                        label="Cover Photo"
                        currentUrl={withCache(formData.coverUrl)}
                        folder="profiles/covers"
                        aspect={3}
                        onUploaded={async (url) => {
                          setFormData((p) => ({ ...p, coverUrl: url }));
                          try {
                            if (convexUser) {
                              const existingSlug = myPublicProfile && 'profile' in myPublicProfile ? myPublicProfile.profile.usernameSlug : undefined;
                              const username = existingSlug || (convexUser.fullName || convexUser.firstName || 'user');
                              await upsertPublic({
                                role: (convexUser.role === 'vendor' ? 'vendor' : 'artist'),
                                username,
                                displayName: convexUser.fullName || `${formData.firstName} ${formData.lastName}`.trim(),
                                bio: formData.bio,
                                avatarUrl: formData.avatarUrl,
                                coverUrl: url,
                              });
                              setCacheTag(Date.now());
                              setToastMsg('Cover photo saved');
                              setTimeout(() => setToastMsg(null), 1500);
                            }
                          } catch (e) {
                            console.error('Failed to save cover to profile:', e);
                          }
                        }}
                      />
                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          First Name
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Last Name
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="City, State"
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm font-medium mb-2">
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        placeholder="Tell us about yourself..."
                        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div className="flex space-x-4">
                      <button
                        type="submit"
                        className="btn btn-primary"
                      >
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center mb-6">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-700 mr-6 border border-gray-600 relative">
                        {(() => {
                          const baseUrl = formData.avatarUrl || (myPublicProfile && 'profile' in myPublicProfile && myPublicProfile.profile.avatarUrl) || user.imageUrl || convexUser.profileImage;
                          const displayUrl = withCache(baseUrl as string | undefined);
                          return displayUrl ? (
                            <Image src={displayUrl as string} alt="avatar" fill sizes="80px" className="object-cover" />
                          ) : (
                            <div className="w-full h-full bg-pink-500 flex items-center justify-center text-2xl font-bold text-white">
                              {convexUser.firstName ? convexUser.firstName.charAt(0).toUpperCase() : user.emailAddresses[0].emailAddress.charAt(0).toUpperCase()}
                            </div>
                          );
                        })()}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white">
                          {convexUser.fullName || `${convexUser.firstName} ${convexUser.lastName}`}
                        </h3>
                        <p className="text-gray-300">{user.emailAddresses[0].emailAddress}</p>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full mt-2 ${convexUser.role === 'admin' ? 'bg-red-100 text-red-800' :
                          convexUser.role === 'artist' ? 'bg-purple-100 text-purple-800' :
                            convexUser.role === 'vendor' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                          }`}>
                          {convexUser.role.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Phone
                        </label>
                        <p className="text-white">{convexUser.phone || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Location
                        </label>
                        <p className="text-white">{convexUser.location || 'Not provided'}</p>
                      </div>
                    </div>

                    {convexUser.bio && (
                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Bio
                        </label>
                        <p className="text-white">{convexUser.bio}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* User Badges */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">Badges</h3>
                <BadgeDisplay
                  userId={convexUser._id}
                  size="large"
                  showLabels={true}
                />
              </div>

              {/* Quick Stats */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Member since</span>
                    <span className="text-white">
                      {new Date(convexUser._creationTime).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Artwork pieces</span>
                    <span className="text-white">{userArtwork?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Badges earned</span>
                    <span className="text-white">{userBadges?.length || 0}</span>
                  </div>
                </div>
              </div>

              {/* Tickets & Connections */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-bold text-white mb-4">Tickets & Connections</h3>
                {ebLink && ebLink.linked ? (
                  <div className="space-y-3">
                    <p className="text-gray-300">Connected to Eventbrite</p>
                    <div className="text-sm text-gray-400">
                      {ebLink.accountName && <div>Name: <span className="text-white">{ebLink.accountName}</span></div>}
                      {ebLink.accountEmail && <div>Email: <span className="text-white">{ebLink.accountEmail}</span></div>}
                      {typeof ebLink.ordersCount === 'number' && <div>Chocolate and Art orders: <span className="text-white">{ebLink.ordersCount}</span></div>}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white border-2 border-pink-500"
                        onClick={async () => {
                          try {
                            const res = await syncMyOrders({});
                            setToastMsg(`Synced ${res?.totalOrders ?? 0} orders; matched ${res?.matchedShows ?? 0} shows`);
                            setTimeout(() => setToastMsg(null), 2000);
                          } catch (e) {
                            console.error(e);
                            setToastMsg('Sync failed');
                            setTimeout(() => setToastMsg(null), 2000);
                          }
                        }}
                      >
                        Sync tickets
                      </button>
                      <button
                        className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white border border-gray-600"
                        onClick={async () => {
                          if (!confirm('Disconnect Eventbrite from your account?')) return;
                          try {
                            await disconnectEb({});
                            setToastMsg('Disconnected Eventbrite');
                            setTimeout(() => setToastMsg(null), 1500);
                          } catch (e) {
                            console.error(e);
                            setToastMsg('Failed to disconnect');
                            setTimeout(() => setToastMsg(null), 2000);
                          }
                        }}
                      >
                        Disconnect
                      </button>
                      {ebLink?.lastSyncAt && (
                        <span className="text-xs text-gray-400">
                          Last sync: {new Date(ebLink.lastSyncAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-gray-300">
                      Link your Eventbrite account to recognize your tickets and earn the Attendee badge automatically.
                    </p>
                    <a
                      className="inline-flex px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white border border-gray-600"
                      href="/api/eventbrite/oauth/start"
                    >
                      Connect Eventbrite
                    </a>
                  </div>
                )}
              </div>

              {/* Toast notification */}
              {toastMsg && (
                <div className="fixed bottom-6 right-6 bg-gray-900/90 text-white px-4 py-2 rounded-lg border border-pink-500 shadow-lg z-50" role="status" aria-live="polite">
                  {toastMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
