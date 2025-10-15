# Quick Reference — Choco-Lite

## Paths
- Root: choco-lite/
- Schema: choco-lite/db/schema.sql
- Header: choco-lite/app/layout.tsx
- Home: choco-lite/app/page.tsx (dynamic)
- FAQ: choco-lite/app/faq/page.tsx
- Featured Artist UI: choco-lite/components/{HomeFeaturedArtist.tsx, FeaturedArtistClient.tsx}
- Music Spotlight UI: choco-lite/components/HomeMusicSpotlight.tsx
- Footer: choco-lite/components/SiteFooter.tsx
- Eventbrite helpers: choco-lite/lib/eventbrite.ts (and related)

## Commands
```bash
# dev/build
npm run dev
npm run build

# lint/typecheck (if configured via package.json scripts)
npm run lint
npm run typecheck
```

## Environment (Workers bindings)
- DB (D1): env.DB via getCloudflareContext()
- R2 public base: R2_PUBLIC_BASE, e.g. https://choco-lite.omnet.dev
- Admin PIN hash: ADMIN_PIN_HASH (bcrypt)
- Eventbrite: EVENTBRITE_TOKEN, optional EVENTBRITE_EVENT_ID
- Mailchimp: NEXT_PUBLIC_MAILCHIMP_ACTION

## Notes
- Tailwind v4 in globals.css: `@import "tailwindcss";` (not @tailwind directives)
- Next/Image only; update next.config.ts `images.remotePatterns` when using new external domains.
- Home is `force-dynamic` to ensure D1 + Eventbrite data are fresh.
- Carousel auto-advances every 6s; pauses in modal.

