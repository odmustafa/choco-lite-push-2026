# Development Log — 2025-10-02

Branch 1: features/changelog-cone
- Added Changelog Traffic Cone overlay on Home (fixed, top-right under navbar). Panel animates width then height; blur/dim backdrop; ESC/outside click to close; session-only hide.
- Reads from /public/changelog-read.md to allow quick updates via push/auto-deploy.
- Added assets: traffic-cone.svg and initial changelog-read.md.

Branch 2: features/admin-spotlight
- Convex: Added table `siteSpotlight`; query `spotlight.getCurrent`; mutation `spotlight.upsertCurrent`.
- Admin Dashboard: Settings tab now includes `SpotlightPanel` (R2-backed uploads for headshot + up to 3 gallery images; form for name/city/state/blurb/profile URL).
- Home: Replaced placeholder with `HomeSpotlightLoader` which fetches spotlight via Convex and renders `ArtistSpotlight` when available.
- Ran Convex codegen.

Other
- Fixed Vercel build error for empty API route by adding GET handler to /api/migrate/convex-to-r2.
- Cleaned stray backtick in .env.local EVENTBRITE_REDIRECT_URI.

Notes
- Styling adheres to dark neon palette and WCAG-minded contrast.
- Overlay modal uses a separate layer; no layout shifts.
- Admin panel uses existing R2 uploader pathways.

Next
- Eventbrite disconnect button + show connected account name and C&A-only ticket counts.
- Spotlight: server-side validation, basic length limits, and admin audit log entry.

