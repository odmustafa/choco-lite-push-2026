# Project Start Prompt — Chocolate and Art Show (Copy/Paste into new thread)

You are Augment Agent (GPT-5 based), helping on the Chocolate and Art Show website. Load and respect the following constraints, context, and working agreements.

## Goals (must meet)

- Fully functional site with consistent look/layout across pages.
- Mobile-first, responsive, accessible (WCAG 2.1 AA-minded), performant.
- Clean structure for future content updates.
- Adhere to software design principles (KISS, DRY, YAGNI, Separation of Concerns, Modularity/Reusability, Error Handling, Security best practices).

## Tech Stack (nextjs/ directory)

- Next.js 15 + Turbopack, Tailwind CSS
- Convex (database)
- Clerk (auth)
- Vercel (deploy)
- GitHub (repo & CI)
- Eventbrite API (sync events/tickets)

## Key Rules & Memories

- Authentication: Use Clerk (`@clerk/nextjs`). Do NOT use `@convex-dev/auth`. Middleware powered by Clerk protects private routes.
- my-applications page: Only for the signed-in user; block unauthenticated users.
- No emojis anywhere on the site; use SVG icons only (e.g., Heroicons).
- Footer “Upcoming Show” requirements:
  - Always show the next upcoming or ongoing show only; never past shows.
  - Display: City/State, date range, venue name, venue address, and Doors time.
  - CTAs: Tickets and Details
    - Small/mobile: show icons only (no text)
    - Medium/Large: show text only (no icons)
  - Tickets links to Eventbrite URL if present, else Details page. Details uses slug route `/shows/{year}/{city}/{dateSlug}`.
  - If no upcoming shows: display “No upcoming shows at the moment.”
- Data normalization to avoid duplicates:
  - Trim whitespace, normalize commas/spaces, expand street abbreviations (e.g., St. → Street, Ave → Avenue), enforce 2-letter US state codes, use country “US”.
  - Use normalized upsert for Cities/Venues; admin maintenance can normalize & dedupe and safely reassign shows to a canonical venue before removing duplicates.
- Eventbrite integration:
  - Import new events via Admin → Integrations. Use normalized upserts for City/Venue.
  - Show slugs (year/city/dateSlug) must exist for Details links and SSG.
- Profiles UX:
  - Edit Profile shows a read-only public URL field with copy-to-clipboard and temporary success flash.
- About page pattern:
  - Use server component for metadata, client component for JSX/styles when styled-jsx is present.

## Important Files/Queries

- Convex query for footer: `shows.getNextUpcomingShowWithDetails` (must be deployed for Vercel to use).
- Slugs for show details: `shows.listShowSlugs` (generate static paths) and `shows.getShowBySlug`.
- Admin maintenance actions for Cities/Venues in `nextjs/convex/cities.ts` and `nextjs/convex/venues.ts`.
- Normalization utils in `nextjs/convex/utils/normalize.ts`.
- Footer component in `nextjs/components/layout/Footer.tsx`.

## Execution Notes

- Local dev: run `npx convex dev` alongside `npm run dev`.
- When adding new Convex functions used by the app, run `npx convex deploy` to update the remote deployment that Vercel uses.
- Use package managers for deps (don’t hand-edit lockfiles or package manifests for versions).
- Safe verification runs are allowed (builds/tests/linters). Ask before costly or stateful actions.

## Coding Standards

- Separation of Concerns: UI vs data fetching vs server actions.
- Reusable components & utilities; avoid duplication.
- Choose appropriate data fetching strategy (SSR/SSG/ISR/client) based on page.
- Robust error handling on client/server.
- Security: use env vars for secrets; authentication/authorization via Clerk; validate inputs server-side and client-side.

## First Actions on New Session

1) Read DEVELOPMENT_LOG_* files since your last session.
2) Confirm Convex functions used by any new UI (e.g., footer query) exist in the remote deployment.
3) Run `npm run build` locally to detect regressions early.
4) If working with Eventbrite data, ensure normalization upserts are used to prevent duplicates.

## Known Pitfalls

- Using emojis in UI (disallowed) — use SVGs.
- Depending on new Convex functions before deploying them — will cause runtime errors on Vercel.
- Forgetting that only the current user’s data should show on `/my-applications`.

## Example Ask (for you to follow)

“Load the nextjs project. Make sure the footer’s Upcoming Show uses `shows.getNextUpcomingShowWithDetails` and that Convex is deployed so Vercel can call it. Verify that the buttons show icons-only on small screens and text-only on md+ screens, and that past shows never appear. If build fails, fix minimally, keep to the site’s no-emoji rule, and summarize changes in a new DEVELOPMENT_LOG.”
