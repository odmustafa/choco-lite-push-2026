'use client';

import { useRoleAccess } from '@/hooks/useRoleAccess';
import { Roles } from '@/types/globals';
import { Permission } from '@/utils/roles';

/**
 * Component for conditionally rendering content based on permissions
 */
interface RoleGateProps {
  children: React.ReactNode;
  requiredRole?: Roles;
  requiredPermission?: Permission;
  fallback?: React.ReactNode;
}

export function RoleGate({ 
  children, 
  requiredRole, 
  requiredPermission, 
  fallback = null 
}: RoleGateProps) {
  const { hasMinimumRole, hasPermission: checkPermission, isLoaded } = useRoleAccess();

  if (!isLoaded) {
    return null;
  }

  let hasAccess = true;

  if (requiredRole) {
    hasAccess = hasAccess && hasMinimumRole(requiredRole);
  }

  if (requiredPermission) {
    hasAccess = hasAccess && checkPermission(requiredPermission);
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Higher-order component for protecting routes based on roles
 */
export function withRoleProtection<T extends object>(
  Component: React.ComponentType<T>,
  requiredRole: Roles,
  fallbackComponent?: React.ComponentType
) {
  return function ProtectedComponent(props: T) {
    const { hasMinimumRole, isLoaded, userRole } = useRoleAccess();

    if (!isLoaded) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading...</p>
          </div>
        </div>
      );
    }

    if (!hasMinimumRole(requiredRole)) {
      if (fallbackComponent) {
        const FallbackComponent = fallbackComponent;
        return <FallbackComponent {...props} />;
      }

      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-pink-500 mb-4">Access Denied</h1>
            <p className="text-gray-300 mb-4">
              You don&apos;t have permission to access this page.
            </p>
            <p className="text-gray-400 text-sm">
              Required role: {requiredRole} | Your role: {userRole}
            </p>
          </div>
        </div>
      );
    }

    return <Component {...props} />;
  };
}
