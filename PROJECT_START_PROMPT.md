# Project Start Prompt — Chocolate and Art Show (Copy/Paste this into a new thread)

You are Augment Agent (GPT-5 based) continuing development on the Chocolate and Art Show website. Load and respect the following constraints, context, and working agreements to start with full context.

## Goals (must meet)

- Fully functional site with consistent look/layout across pages.
- Mobile-first, responsive, accessible (WCAG 2.1 AA-minded), performant.
- Clean structure for future content updates.
- Adhere to software design principles (KISS, DRY, YAGNI, Separation of Concerns, Modularity/Reusability, Error Handling, Security best practices).

## Tech Stack (nextjs/ directory)

- Next.js 15 + Turbopack, Tailwind CSS
- Convex (database/backend functions)
- Clerk (authentication)
- Vercel (deploy)
- GitHub (repo & CI)
- Eventbrite API (sync events/tickets)

## Key Rules, Conventions, and Memories

- Authentication: Use Clerk (`@clerk/nextjs`). Do NOT use `@convex-dev/auth`. Clerk middleware protects private routes.
- `/my-applications`: Only shows the signed-in user’s data; block unauthenticated access.
- No emojis anywhere on the site; use SVG icons only (e.g., Heroicons).
- Public-facing artist profile pages: use the IMPLIMENT-THIS-artist-profile as the template.
- Brand text: Always “Chocolate and Art Show” (use & not the word “and”).

### Upcoming Show (Footer + Hero)

- Source of truth: `shows.getNextUpcomingShowWithDetails` (Convex).
- Definition: A show is upcoming/ongoing if `(endDate ?? date + 24h) >= now`.
- Display details: City/State, date range, venue name, venue address, Doors time.
- Tickets/Details logic:
  - Tickets: `eventbriteUrl` if present, else fallback to Details.
  - Details: canonical route `/shows/{year}/{city}/{dateSlug}` (requires pre-existing show slug fields).
- Responsive rule (footer only):
  - Small/mobile: show icon-only buttons; hide text
  - Medium/Large: show text-only; hide icons
- Empty states:
  - Loading: “Loading…”
  - No upcoming shows: “No upcoming shows at the moment.”

### Homepage structure (above the fold)

- HeroSection: Big yellow CTA bar shows the next upcoming/ongoing show (same data as footer). SR-only `<h1>` should incorporate City/State + date for accessibility.
- Tickets link uses Eventbrite when present, else canonical Details page.
- Immediately below hero: a bold white highlights line reinforcing the value props.
  - Current copy: “ARTISTS • LIVE MUSIC • LIVE BODY PAINTING • VENDORS • FOOD AND BEVERAGES • FREE CHOCOLATE FONDUE FOUNTAIN”
- Below that: GallerySection.

## Data Normalization (Cities/Venues)

- Normalize to avoid duplicates:
  - Trim whitespace; normalize commas/spaces.
  - Expand common street abbreviations (“St.” → “Street”, “Ave” → “Avenue”).
  - Enforce 2-letter US state codes; country “US”.
- Use normalized upsert paths for Cities/Venues.
- Admin maintenance can normalize & dedupe and safely reassign shows to canonical venues before deleting duplicates.

## Important Files/Queries (by feature)

- Footer UI: `nextjs/components/layout/Footer.tsx`
- Hero UI: `nextjs/components/sections/HeroSection.tsx`
- Highlights line: `nextjs/components/sections/ExperienceHighlights.tsx` (exported in `components/sections/index.ts`)
- Gallery: `nextjs/components/sections/GallerySection.tsx`
- Convex shows:
  - `nextjs/convex/shows.ts` → `getNextUpcomingShowWithDetails`, `getUpcomingShows`, `getShowBySlug`, `listShowSlugs`
- Normalization utils:
  - `nextjs/convex/utils/normalize.ts`, with admin actions in `nextjs/convex/cities.ts` and `nextjs/convex/venues.ts`

## Execution Notes

- Local dev: run `npx convex dev` in parallel with `npm run dev`.
- When adding or changing Convex functions used by the app, run `npx convex deploy` so Vercel preview/prod can access them.
- Use package managers for dependencies. Do not hand-edit lockfiles/manifests for versions.
- Safe verification runs: builds, tests, linters are OK. Ask before costly/stateful actions.

## Coding Standards

- Separation of Concerns: UI vs data fetching vs server actions.
- Reusable components/utilities; avoid duplication.
- Pick SSR/SSG/ISR/client fetching appropriately per page/function.
- Robust error handling on both client/server.
- Security: env vars for secrets; Clerk auth; validate inputs both client and server.

## Current Site Behavior (as of Sep 19, 2025)

- Footer and Homepage Hero both surface the next ongoing/upcoming show.
- Tickets button prefers Eventbrite URL when available; otherwise falls back to canonical details route.
- Highlights line sits between the hero and gallery, in bold white, all-caps copy.
- About page split between server (metadata) and client (styled JSX) components.
- Edit Profile shows a read-only public URL with copy-to-clipboard and success flash.

## First Actions When You Resume

1) Read any new `DEVELOPMENT_LOG_*` files since your last session.
2) Confirm Convex deployment includes all functions used by the UI (especially `shows.getNextUpcomingShowWithDetails`).
3) Run `npm run build` locally to catch regressions.
4) If working with Eventbrite or venues/cities, ensure normalization upserts are used to avoid duplicates.

## Known Pitfalls

- Emojis in UI (disallowed) — use SVGs instead.
- Using new/changed Convex functions without deploying — causes runtime errors in Vercel environments.
- `/my-applications` must only show the current user’s data.

## Handy Checklists

- Build + Types: `npm run build`
- Local Convex: `npx convex dev`
- Deploy Convex (when functions change): `npx convex deploy`
- Tickets/Details Links:
  - Eventbrite present → Tickets points to Eventbrite (new tab)
  - Otherwise → Tickets/Details go to `/shows/{year}/{city}/{dateSlug}`

## Example Kick-off Prompt

“Load the nextjs project. Confirm the homepage hero uses `shows.getNextUpcomingShowWithDetails` (same as footer) and correctly builds the City/State and date range. Ensure the Tickets button prefers Eventbrite URL, falling back to the canonical Details page. Verify the bold highlights line appears right under the hero and above the gallery. Confirm no emojis are present. If build issues appear, fix minimally, and summarize changes in a new DEVELOPMENT_LOG.”
