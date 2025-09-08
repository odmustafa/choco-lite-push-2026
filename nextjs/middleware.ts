import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define protected routes that require authentication
const protectedRoutes = [
    '/dashboard',
    '/admin',
    '/profile',
    '/submit-art',
    '/artist-submissions',
    '/my-submissions'
]

export function middleware(request: NextRequest) {
    // Check if Clerk is configured
    const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
    const clerkSecretKey = process.env.CLERK_SECRET_KEY

    // If Clerk is not configured, allow all routes to pass through
    if (!clerkPublishableKey || !clerkSecretKey) {
        return NextResponse.next()
    }

    // Check if the current path is a protected route
    const isProtectedRoute = protectedRoutes.some(route =>
        request.nextUrl.pathname.startsWith(route)
    )

    if (isProtectedRoute) {
        // For now, redirect to sign-in page if accessing protected routes
        // This will be enhanced when Clerk is properly configured
        const signInUrl = new URL('/sign-in', request.url)
        return NextResponse.redirect(signInUrl)
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
}