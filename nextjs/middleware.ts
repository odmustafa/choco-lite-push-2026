import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Define protected routes that require authentication
const isProtectedRoute = createRouteMatcher([
    '/dashboard(.*)',
    '/admin(.*)',
    '/profile(.*)',
    '/submit-art(.*)',
    '/artist-application(.*)',
    '/artist-submissions(.*)',
    '/my-submissions(.*)',
    '/my-applications(.*)',
    '/vendor-application(.*)',
    '/artist-dashboard(.*)',
    '/crew-dashboard(.*)'
])

// Note: Admin-only route protection is handled in components using useRoleAccess hook

export default clerkMiddleware(async (auth, req) => {
    // Protect all defined routes using auth.protect() for automatic redirect handling
    if (isProtectedRoute(req)) {
        await auth.protect()
    }

    // Note: Role-based access control for admin routes is handled in the components
    // using the useRoleAccess hook for better integration with Convex user data
})

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
}