import { Roles } from '@/types/globals'

// Role hierarchy - higher numbers have more permissions
export const ROLE_HIERARCHY: Record<Roles, number> = {
    'user': 1,
    'attendee': 2,
    'artist': 3,
    'vendor': 3,
    'crew': 4,
    'staff': 4,
    'admin': 5,
}

// Permission definitions
export const PERMISSIONS = {
    // User permissions
    VIEW_PROFILE: 'view_profile',
    EDIT_PROFILE: 'edit_profile',
    SUBMIT_APPLICATIONS: 'submit_applications',
    VIEW_OWN_SUBMISSIONS: 'view_own_submissions',

    // Artist/Vendor permissions
    MANAGE_ARTWORK: 'manage_artwork',
    VIEW_ARTIST_DASHBOARD: 'view_artist_dashboard',
    MANAGE_VENDOR_PRODUCTS: 'manage_vendor_products',

    // Crew permissions
    VIEW_CREW_DASHBOARD: 'view_crew_dashboard',
    MANAGE_EVENT_SETUP: 'manage_event_setup',

    // Admin permissions
    VIEW_ADMIN_DASHBOARD: 'view_admin_dashboard',
    MANAGE_APPLICATIONS: 'manage_applications',
    MANAGE_USERS: 'manage_users',
    MANAGE_SHOWS: 'manage_shows',
    MANAGE_SYSTEM: 'manage_system',
} as const

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS]

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<Roles, Permission[]> = {
    user: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.SUBMIT_APPLICATIONS,
        PERMISSIONS.VIEW_OWN_SUBMISSIONS,
    ],
    attendee: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.SUBMIT_APPLICATIONS,
        PERMISSIONS.VIEW_OWN_SUBMISSIONS,
    ],
    artist: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.SUBMIT_APPLICATIONS,
        PERMISSIONS.VIEW_OWN_SUBMISSIONS,
        PERMISSIONS.MANAGE_ARTWORK,
        PERMISSIONS.VIEW_ARTIST_DASHBOARD,
    ],
    vendor: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.SUBMIT_APPLICATIONS,
        PERMISSIONS.VIEW_OWN_SUBMISSIONS,
        PERMISSIONS.MANAGE_VENDOR_PRODUCTS,
    ],
    crew: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.VIEW_CREW_DASHBOARD,
        PERMISSIONS.MANAGE_EVENT_SETUP,
    ],
    staff: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.VIEW_CREW_DASHBOARD,
        PERMISSIONS.MANAGE_EVENT_SETUP,
        PERMISSIONS.MANAGE_APPLICATIONS,
    ],
    admin: [
        PERMISSIONS.VIEW_PROFILE,
        PERMISSIONS.EDIT_PROFILE,
        PERMISSIONS.SUBMIT_APPLICATIONS,
        PERMISSIONS.VIEW_OWN_SUBMISSIONS,
        PERMISSIONS.MANAGE_ARTWORK,
        PERMISSIONS.VIEW_ARTIST_DASHBOARD,
        PERMISSIONS.MANAGE_VENDOR_PRODUCTS,
        PERMISSIONS.VIEW_CREW_DASHBOARD,
        PERMISSIONS.MANAGE_EVENT_SETUP,
        PERMISSIONS.VIEW_ADMIN_DASHBOARD,
        PERMISSIONS.MANAGE_APPLICATIONS,
        PERMISSIONS.MANAGE_USERS,
        PERMISSIONS.MANAGE_SHOWS,
        PERMISSIONS.MANAGE_SYSTEM,
    ],
}

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Roles, permission: Permission): boolean {
    return ROLE_PERMISSIONS[role].includes(permission)
}

/**
 * Check if a role has at least the minimum required role level
 */
export function hasMinimumRole(userRole: Roles, requiredRole: Roles): boolean {
    return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Roles): Permission[] {
    return ROLE_PERMISSIONS[role]
}