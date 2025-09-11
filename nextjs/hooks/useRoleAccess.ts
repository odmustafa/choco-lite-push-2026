'use client';

import { useUserSync } from './useUserSync';
import { Roles } from '@/types/globals';
import { hasPermission, hasMinimumRole, getRolePermissions, Permission } from '@/utils/roles';

/**
 * Hook for role-based access control using Convex user data
 */
export function useRoleAccess() {
  const { user, convexUser, isLoaded } = useUserSync();

  const userRole: Roles = convexUser?.role || 'user';

  return {
    // User data
    user,
    convexUser,
    userRole,
    isLoaded,

    // Role checks
    isUser: userRole === 'user',
    isAttendee: userRole === 'attendee',
    isArtist: userRole === 'artist',
    isVendor: userRole === 'vendor',
    isCrew: userRole === 'crew',
    isAdmin: userRole === 'admin',

    // Permission checks
    hasPermission: (permission: Permission) => hasPermission(userRole, permission),
    hasMinimumRole: (requiredRole: Roles) => hasMinimumRole(userRole, requiredRole),
    getUserPermissions: () => getRolePermissions(userRole),

    // Convenience methods for common checks
    canViewAdminDashboard: () => hasPermission(userRole, 'view_admin_dashboard'),
    canManageApplications: () => hasPermission(userRole, 'manage_applications'),
    canManageUsers: () => hasPermission(userRole, 'manage_users'),
    canSubmitApplications: () => hasPermission(userRole, 'submit_applications'),
    canManageArtwork: () => hasPermission(userRole, 'manage_artwork'),
    canViewArtistDashboard: () => hasPermission(userRole, 'view_artist_dashboard'),
  };
}
