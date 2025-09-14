'use client';

import Link from 'next/link';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { RoleGate } from '@/components/auth/RoleGate';
import { PERMISSIONS } from '@/utils/roles';

/**
 * Navigation component that shows different links based on user role
 */
export default function RoleBasedNavigation() {
  const { userRole, isLoaded } = useRoleAccess();

  if (!isLoaded) {
    return null;
  }

  return (
    <nav className="bg-gray-900 border-b border-gray-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            {/* Always visible links */}
            <Link href="/" className="text-white hover:text-pink-500 transition-colors">
              Home
            </Link>
            <Link href="/gallery" className="text-white hover:text-pink-500 transition-colors">
              Gallery
            </Link>
            <Link href="/events" className="text-white hover:text-pink-500 transition-colors">
              Events
            </Link>

            {/* Role-based links */}
            <RoleGate requiredPermission={PERMISSIONS.SUBMIT_APPLICATIONS}>
              <Link href="/submit-art" className="text-white hover:text-pink-500 transition-colors">
                Submit Art
              </Link>
            </RoleGate>

            <RoleGate requiredPermission={PERMISSIONS.VIEW_OWN_SUBMISSIONS}>
              <Link href="/my-applications" className="text-white hover:text-pink-500 transition-colors">
                My Applications
              </Link>
            </RoleGate>

            <RoleGate requiredPermission={PERMISSIONS.VIEW_ARTIST_DASHBOARD}>
              <Link href="/artist-dashboard" className="text-white hover:text-pink-500 transition-colors">
                Artist Dashboard
              </Link>
            </RoleGate>

            <RoleGate requiredPermission={PERMISSIONS.VIEW_CREW_DASHBOARD}>
              <Link href="/crew-dashboard" className="text-white hover:text-pink-500 transition-colors">
                Crew Dashboard
              </Link>
            </RoleGate>

            <RoleGate requiredPermission={PERMISSIONS.VIEW_ADMIN_DASHBOARD}>
              <Link href="/admin" className="text-white hover:text-pink-500 transition-colors">
                Admin
              </Link>
            </RoleGate>
          </div>

          <div className="flex items-center space-x-4">
            {/* User role indicator */}
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              userRole === 'admin' ? 'bg-red-100 text-red-800' :
              userRole === 'crew' ? 'bg-orange-100 text-orange-800' :
              userRole === 'artist' ? 'bg-purple-100 text-purple-800' :
              userRole === 'vendor' ? 'bg-blue-100 text-blue-800' :
              userRole === 'attendee' ? 'bg-green-100 text-green-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {userRole.toUpperCase()}
            </span>

            <Link href="/dashboard" className="text-white hover:text-pink-500 transition-colors">
              Dashboard
            </Link>
            <Link href="/profile" className="text-white hover:text-pink-500 transition-colors">
              Profile
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

/**
 * Quick action buttons based on user role
 */
export function RoleBasedQuickActions() {
  const { isLoaded } = useRoleAccess();

  if (!isLoaded) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <RoleGate requiredPermission={PERMISSIONS.SUBMIT_APPLICATIONS}>
        <Link
          href="/submit-art"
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
      </RoleGate>

      <RoleGate requiredPermission={PERMISSIONS.MANAGE_VENDOR_PRODUCTS}>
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
      </RoleGate>

      <RoleGate requiredPermission={PERMISSIONS.VIEW_ADMIN_DASHBOARD}>
        <Link
          href="/admin"
          className="bg-gray-900 border-2 border-red-600 rounded-lg p-6 hover:bg-gray-800 hover:border-red-500 transition-all duration-300 group"
        >
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-red-600 group-hover:bg-red-500 rounded-lg flex items-center justify-center mr-4 transition-colors duration-300">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-white">Admin Dashboard</h3>
          </div>
          <p className="text-gray-300 group-hover:text-white transition-colors duration-300">
            Manage applications, users, and system settings
          </p>
        </Link>
      </RoleGate>
    </div>
  );
}
