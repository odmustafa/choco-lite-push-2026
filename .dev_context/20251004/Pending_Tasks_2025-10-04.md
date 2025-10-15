# Choco-Lite — Pending Tasks (as of 2025-10-04)

## High Priority
- Mailchimp: Provide and configure `NEXT_PUBLIC_MAILCHIMP_ACTION` so newsletter submissions reach the correct list.
- Eventbrite date check: Validate the D1 `site_settings.eventbrite_event_id` corresponds to Houston Nov 21–22, 2025; fix if mismatched.
- Admin date override (optional): Add a display-date override in /admin to guard against API drift.

## UX / UI
- Featured Artist: Add swipe gestures (touch), optional autoplay toggle and interval control in admin.
- Music Spotlight: Add Play overlay that opens the YouTube embed in a centered modal; keep background video autoplay (muted).
- Sponsors: Add reordering (move up/down or drag) and inline edits; persist to `sort_order`.
- Footer: Adminize Upcoming Show card fields (date, venue, address, doors, ticket URL) in D1.

## Integration / Data
- Eventbrite: Confirm SOLD OUT detection with per-class availability; consider waitlist badge.
- Image domains: If new media sources are used, update `next.config.ts images.remotePatterns` accordingly.

## Testing / QA
- Mobile: Verify sticky header, footer spacing, carousel swipes (when added), video behavior.
- Accessibility: Check keyboard focus order for header, FAQ details/summary, footer form; verify color contrast.
- Performance: Confirm Next/Image usage everywhere; ensure no large LCP regressions.

## Deployment
- Workers env vars: Ensure `ADMIN_PIN_HASH`, `EVENTBRITE_TOKEN`, `R2_PUBLIC_BASE`, `NEXT_PUBLIC_MAILCHIMP_ACTION` set for the environment.
- Smoke after deploy: Load `/`, `/faq`, `/admin` (with PIN), and verify Featured Artist + Sponsors render.

## Nice-to-haves
- Toasts for admin save success/failure.
- Daily log export for sync tasks (if added later).

End of list.

