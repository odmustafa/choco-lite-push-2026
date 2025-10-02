# Context  2025-10-02

## High-level
- Next.js 15.5.3 App Router; Tailwind CSS; Convex; Clerk; R2; Eventbrite API.
- Visual rules: dark theme, neon pink accents (#ff2ebd/#ff7ad6), Monoton for hero, no layout changes.
- Role system L0-L5; Eventbrite OAuth elevates to Attendee.

## Changes Today
- Home: Added MilestoneBanner ("16 Years  Strong").
- Home: Added ArtistSpotlight scaffolding; now wired to Convex via HomeSpotlightLoader.
- Admin: Settings tab includes SpotlightPanel for managing homepage spotlight (R2 headshot + 3 gallery images, text fields, profile URL).
- Convex: Added `siteSpotlight` table; `spotlight.getCurrent`, `spotlight.upsertCurrent`.
- UI: Changelog Traffic Cone overlay on Home that reads /public/changelog-read.md.
- Build: Fixed empty API route; env minor fix.

## Spotlight Data Contract
- name: string
- city: string
- state: string
- blurb: string (short)
- headshotUrl: string (R2)
- galleryUrls: string[<=3] (R2)
- profileUrl: string (/exhibitors or artist profile)

## Admin Workflow
- Admin -> Settings -> Homepage Spotlight.
- Upload images to R2; paste/edit text; Save.
- Home auto-renders spotlight when doc exists.

## Eventbrite Next
- Disconnect button + account name display.
- Only count C&A tickets, not all Eventbrite history.

## QA Reminders
- Modal overlay accessibility: aria-modal, ESC close, focus.
- Use <Image /> everywhere.
- Gallery Rule: max 3 columns.

