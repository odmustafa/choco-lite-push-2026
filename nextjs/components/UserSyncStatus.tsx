'use client';

import { useUserSync } from '@/hooks/useUserSync';

/**
 * Component to display user sync status - useful for debugging
 * Can be added to any page to verify user sync is working
 */
export default function UserSyncStatus() {
  const { user, convexUser, isLoaded, isSynced } = useUserSync();

  if (!isLoaded) {
    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg p-4 mb-4">
        <p className="text-gray-300">Loading user data...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg p-4 mb-4">
        <p className="text-gray-300">No user logged in</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 border border-gray-600 rounded-lg p-4 mb-4">
      <h3 className="text-white font-medium mb-2">User Sync Status</h3>
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Clerk User:</span>
          <span className={`px-2 py-1 rounded text-xs ${
            user ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {user ? 'Connected' : 'Not Connected'}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Convex User:</span>
          <span className={`px-2 py-1 rounded text-xs ${
            isSynced ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {isSynced ? 'Synced' : 'Syncing...'}
          </span>
        </div>
        {user && (
          <div className="text-gray-400 text-xs mt-2">
            <p>Clerk ID: {user.id}</p>
            <p>Email: {user.emailAddresses[0]?.emailAddress}</p>
            {convexUser && (
              <p>Convex Role: {convexUser.role}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
