# Chocolate and Art Show - Development Log

## 📅 September 18, 2025 - Footer “Upcoming Show”, Data Cleanup, Profiles UX

### Summary

- Implemented dynamic “Upcoming Show” in footer powered by Convex (never shows past shows; rolls to the next upcoming/ongoing show automatically).
- Replaced the “21+ event” footer line with the venue address.
- Added responsive CTAs in the footer’s “Upcoming Show”:
  - Small/mobile: icon-only buttons (Ticket + Info SVGs)
  - Medium/Large: text-only buttons (no icons)
- Added Convex query for next upcoming show with city/venue details.
- Built data normalization + deduplication maintenance for Cities/Venues (with Admin UI + confirmation dialogs).
- Edit Profile: added read-only public profile URL with “copy to clipboard” and visual feedback.
- Fixed About page build issue by splitting server/client components.
- Fixed minor InfoSection issues: use `className`, removed emojis (site guideline).

---

## Changes Since September 13, 2025

### 1) Footer: Dynamic “Upcoming Show”

- Convex query `shows.getNextUpcomingShowWithDetails`
  - A show is considered upcoming/ongoing if `(endDate ?? date + 24h) >= now`.
  - Returns enriched show with `city` and `venue` attached.
- Footer UI pulls from this query and renders:
  - City + State, Date range, Venue name, Venue address, and Doors time.
  - “Tickets” links to `eventbriteUrl` when present, otherwise falls back to Details.
  - “Details” links to the SEO slug route `/shows/{year}/{city}/{dateSlug}`.
- Responsive rule (Footer only):
  - Small screens: show icons, hide text
  - Medium/Large: show text, hide icons
- Empty states:
  - Loading: “Loading…”
  - No upcoming shows: “No upcoming shows at the moment.”

Files:

- nextjs/convex/shows.ts (+ `getNextUpcomingShowWithDetails`)
- nextjs/components/layout/Footer.tsx (UI + responsive behavior)

### 2) Data Normalization & Deduplication (Cities/Venues)

- Normalize rules: trim whitespace, normalize commas/spaces, 2-letter US state codes, country “US”, expand common street abbreviations (e.g., “St.” → “Street”, “Ave” → “Avenue”).
- City/Venue upsert paths honor normalization to prevent duplicates from Eventbrite sync.
- Admin Dashboard → Maintenance: buttons with confirmation dialogs to run cleanup safely:
  - Normalize and deduplicate Cities
  - Normalize and deduplicate Venues (reassigns shows from duplicate venues to canonical before delete)

Files:

- nextjs/convex/utils/normalize.ts (normalization helpers)
- nextjs/convex/cities.ts (normalized upsert + admin maintenance)
- nextjs/convex/venues.ts (normalized upsert + admin maintenance)
- nextjs/components/dashboard/AdminDashboard.tsx (Maintenance UI)

### 3) Edit Profile: Public URL Copy

- Shows a non-editable field with the public-facing profile URL (artist/vendor).
- Copy-to-clipboard button + 750ms visual feedback (text flashes “Copied to Clipboard!”; icon flashes a checkmark).
- Fixed hooks to comply with React Rules of Hooks.

Files:

- nextjs/components/profile/UserProfile.tsx
- nextjs/convex/profiles.ts

### 4) About Page Build Fix

- Issue: styled-jsx in a Server Component caused build error.
- Fix: split into server page (metadata) + client component for JSX/styles.

Files:

- nextjs/app/about/page.tsx
- nextjs/app/about/AboutClient.tsx

### 5) Minor Fix: InfoSection

- Replace `class` with `className`; remove emoji characters per site guideline (SVG icons only).

Files:

- nextjs/components/sections/InfoSection.tsx

---

## Validation

- Next.js build: PASS (15.5.3, Turbopack).
- Type check: PASS.
- ESLint: Only minor unused-var warnings (non-blocking).
- Local Convex dev: running and serving new query.

Note: For Vercel preview/production to resolve new Convex functions, deploy Convex as well (`npx convex deploy`) so backend has `shows.getNextUpcomingShowWithDetails`.

---

## Next Steps

- Seed Dallas & Houston via Eventbrite Import (Admin → Integrations) if needed.
- Wire Mailchimp footer form once we have the form action URL.
- Optional: add Next.js redirects for legacy routes if desired.

> Last Updated: September 18, 2025
