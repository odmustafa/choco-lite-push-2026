# Chocolate and Art Show - Development Log

## 📅 September 13, 2025 - Navigation, Error UX, and Polish

### Summary

Focused on site-wide navigation consistency, improved resilience with a global error boundary featuring randomized witty banter (Convex-backed), and performance polish by replacing remaining <img> usages with Next.js <Image /> where appropriate. Verified with a clean production build.

---

## Changes Since September 11, 2025

### 1) Navigation and Routing Consistency

- Replaced internal anchors with Next.js `Link` where appropriate
  - Footer: internal nav items now use `Link` (external/mailto remain `<a>` with proper `rel`/`target`)
  - Layout: preserved the skip link as `<a href="#main-content">` for instant hash navigation and a11y
- Terminology + route updates
  - "My Submissions" → "My Applications"
  - Canonical route: `/my-applications` (legacy `/my-submissions` retained and forwarded at page level)
  - Added new canonical application pages and details/edit routes
- Middleware protections
  - Ensured `clerkMiddleware` protects both new and legacy patterns:
    - `/artist-application(.*)`, `/vendor-application(.*)`
    - `/my-applications(.*)`, `/my-submissions(.*)`

Files touched (high level):

- nextjs/components/layout/Footer.tsx (use `Link` for internal nav)
- nextjs/components/layout/Layout.tsx (kept a11y hash link as `<a>`)
- nextjs/app/my-applications/page.tsx (+ child routes)
- nextjs/app/my-submissions/page.tsx (redirect page to canonical)
- nextjs/app/submit-art/page.tsx (redirect page to canonical)
- nextjs/middleware.ts (protected routes update)

Notes:

- Optional Next.js config redirects can be added later for stronger guarantees:
  - `/submit-art` → `/artist-application`
  - `/my-submissions` → `/my-applications`

### 2) Global Error Handling with Witty Banter

- Implemented a top-level global error boundary that shows a friendly message and randomized witty banter each time it appears
- Built Convex-backed pools of messages per error type with index support and an API route to fetch a random active message
- Safe fallback pools included for resiliency if the API is down

Files added/updated:

- nextjs/app/global-error.tsx (client error boundary UI)
- nextjs/app/api/witty-message/route.ts (API route to fetch random witty message per type)
- nextjs/convex/schema.ts (added wittyMessages table + indices)
- nextjs/convex/wittyMessages.ts (query/mutation helpers, getRandomMessageByType)

Behavior highlights:

- Derives a coarse error type (e.g., `global`, `runtime`, `not_found`) and fetches a random message per render
- Provides actions: "Try again" (calls `reset()`) + "Go to homepage"
- Dev-only debug panel shows error details (hidden in production)

### 3) Image Optimization Polish

- Replaced remaining React `<img>` usages with `next/image` where suitable:
  - nextjs/components/upload/ApplicationPhotoUpload.tsx
    - Existing photo preview switched to `<Image />` with `fill` + `unoptimized` for external/variable sources
  - nextjs/components/upload/FileUpload.tsx
    - Local preview thumbnails now use `<Image />` with `fill` + `unoptimized` (supports blob/object URLs)
  - IMPLIMENT-THIS-artist-profile/components/artist-profile.tsx (reference/example component)
    - Carousel image switched to `<Image />` with `fill`

Rationale:

- Improves LCP and bandwidth when possible while keeping previews robust. `unoptimized` avoids requiring remotePatterns/loader for dynamic blob/Convex URLs.

### 4) Dev Stability Note

- Investigated ENOENT Turbopack dev-time errors (`_buildManifest.js.tmp`) causing intermittent "Internal Server Error" in dev; confirmed as a known Turbopack race in dev
- Workaround: stop dev → `rm -rf .next` → `NEXT_PRIVATE_TURBOPACK=0 npx next dev` (Webpack dev for stability)
- Production builds continue to use Turbopack

---

## Architecture Decisions

- Navigation: Prefer Next.js `Link` for internal navigation; retain raw anchors for hash jumps and external links
- Error UX: Centralized global error page to maintain consistent brand/tone; server-backed randomization with local fallbacks
- Image strategy: Use `next/image` for app-rendered assets; for dynamic/preview sources, employ `fill` + `unoptimized` to avoid loader constraints

---

## Performance & Accessibility

- Image optimizations where feasible; kept accessible alt text across components
- Skip-to-content maintained for WCAG 2.1 AA-minded a11y
- Mobile-first layouts retained across updated components

---

## Validation

- Production build: PASS (Next.js 15.5.3)
- Type check: PASS
- ESLint: Only minor unused-var warnings in API/global-error; image warnings resolved

Build summary (key routes):

- Static pages prerendered; dynamic routes for dashboard, profile, applications
- Middleware active and sized appropriately

---

## Next Priorities

- Consider adding Next.js config redirects for legacy routes (`/submit-art`, `/my-submissions`)
- Admin UI to manage witty banter pools (CRUD, toggle active, type segmentation)
- Expand typed error categories and segment-level error pages where useful
- Continue optimizing assets with `next/image` where safe to do so without `unoptimized`

---

> Last Updated: September 13, 2025
