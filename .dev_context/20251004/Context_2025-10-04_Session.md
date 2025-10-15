# Choco‑Lite — Session Context (2025‑10‑04)

This document gives you everything needed to quickly regain working context for the Houston Lite site.

## 1) Purpose
A slimmed‑down site (separate from the full app) to promote the Houston show. Stack intentionally minimal: Next.js + Tailwind; Cloudflare Workers (OpenNext); Cloudflare D1 (data) + R2 (media); Eventbrite API for tickets; no Clerk/Convex here.

Live (Workers): choco-lite-workers.omnet.workers.dev (dev/staging)
Repo: https://github.com/odmustafa/choco-lite

## 2) Tech stack
- Next.js 15.5.4 (App Router, Turbopack)
- Tailwind CSS v4 (globals.css uses `@import "tailwindcss"`)
- OpenNext Cloudflare adapter (`@opennextjs/cloudflare`)
- Cloudflare Workers runtime
- Cloudflare D1 (SQLite) — content/config
- Cloudflare R2 — media storage (public domain e.g., https://choco-lite.omnet.dev)
- TypeScript strict

## 3) Data model (D1)
Schema file: `choco-lite/db/schema.sql`
Tables:
- site_settings(id TEXT PK, city TEXT, state TEXT, eventbrite_event_id TEXT, eventbrite_ticket_url TEXT, updated_at INTEGER)
  - Seed row id='default', event id = 1564455190589 (verify matches Houston)
- featured_artist(id INTEGER PK, name, city, state, blurb, headshot_url, gallery_urls(JSON), profile_url, updated_at)
  - Admin writes to id=1
- music_spotlight(id INTEGER PK, name, city, state, blurb, video_embed_url, bg_video_r2_key, loop_start_ms, loop_end_ms, profile_url, updated_at)
  - Admin writes to id=1
- sponsors(id INTEGER PK, name, logo_url, website, sort_order)
- analytics_cache(id TEXT PK, payload JSON, cached_at)
- admin_config(id TEXT PK, value TEXT) — used for PIN hash

## 4) Environment / bindings (Cloudflare Workers)
- DB: D1 binding accessible via `getCloudflareContext().env.DB`
- R2 public base: `R2_PUBLIC_BASE` (e.g., https://choco-lite.omnet.dev)
- Admin PIN: `ADMIN_PIN_HASH` (bcrypt hash) — runtime verified with bcrypt‑ts
- Eventbrite:
  - `EVENTBRITE_TOKEN` (OAuth token)
  - `EVENTBRITE_EVENT_ID` (optional override to D1 setting)
- Mailchimp:
  - `NEXT_PUBLIC_MAILCHIMP_ACTION` (form action URL for newsletter signup)

## 5) Routing + pages
- `/` Home (dynamic rendering):
  - Hero: fixed copy — “Houston, TX — NOVEMBER 21–22, 2025”; button text “HOUSTON TICKETS - 2 NIGHTS ONLY (FRI + SAT) @ Garage HTX”
  - Featured Artist: full‑bleed carousel banner + info card below
  - Music Spotlight: optional full‑bleed background video banner + content card
  - Milestone banner (pink “16”); Experience highlights (single bold line)
  - Sponsors grid; Footer with newsletter/socials/upcoming show card
- `/faq` FAQ page with details/summary groups (General, Tickets & Entry, Venue & Logistics)
- `/admin` (PIN gate) with tabs for Featured Artist, Music Spotlight, Sponsors; R2 upload helper; session cookie valid 2h.

## 6) Media and Images
- Always use Next `<Image />`
- next.config.ts allows remote patterns: cdn.brandfetch.io, choco-lite.omnet.dev, pub-0de8c...r2.dev
- Brand logo path (local): `/public/images/brand/choco-logo.png`
- Social icons copied to: `/public/images/brand/ico/*.svg`

## 7) Tailwind / Styling
- v4 import in globals.css: `@import "tailwindcss";`
- Design: dark theme with neon pink accents (#ff2ebd, #ff7ad6); 2px borders; 0px radius; mobile‑first; accessibility minded.
- Header: sticky, logo left, nav right, pink Get Tickets with glow.
- Footer: newsletter (email + consent checkbox), social icon row, copyright, Upcoming Show card.

## 8) Eventbrite integration (Lite)
- Data helpers in `@/lib/eventbrite` (cached fetches in D1 for 5m).
- Status badges: Primary Upcoming/Completed. Secondary: SOLD OUT (capacity), Early Bird (any class name contains “Early Bird” and >48h to start), else On Sale/Unavailable.
- Hero currently displays fixed date string per Houston spec; still keep Eventbrite for ticket URL and badges.

## 9) Admin notes
- PIN is verified with bcrypt‑ts (Worker compatible). Session cookie: `admin_ok=1`, HttpOnly, ~2h TTL.
- Featured Artist form expects `gallery_urls` as JSON array (max 3 strings).
- Music Spotlight supports `video_embed_url` (iframe) and optional `bg_video_r2_key` (full‑bleed banner video).
- Sponsors admin creates rows with optional `website`; grid displays 3 per row desktop, 1 per row mobile.

## 10) Open tasks / follow‑ups
- Mailchimp: supply `NEXT_PUBLIC_MAILCHIMP_ACTION` (list embed action URL) and validate submission.
- Eventbrite: verify `site_settings.eventbrite_event_id` truly refers to Houston Nov 21–22, 2025. If mismatch, update D1 or add Admin override for display dates.
- Footer adminization: move Upcoming Show card copy into `site_settings` or a new `footer_settings` table; add /admin editor.
- Featured Artist: add swipe gestures (touch) and autoplay speed control via admin.
- Music Spotlight: add Play overlay to open YouTube embed in centered modal; keep banner video autoplay.
- Sponsors: add sort order controls and inline edits.

## 11) Dev & build commands
```bash
# From choco-lite/
npm run dev      # start dev
npm run build    # production build
```

## 12) What changed today (high level)
- Larger logo; pink header CTA; fixed hero dates + CTA text; FAQ built out; footer newsletter/socials/upcoming card; carousel auto‑advance; icons copied.

## 13) Risks & mitigations
- Eventbrite date drift: show explicit dates until upstream verified; consider admin override.
- Mailchimp embed: submissions wont work until action URL provided.

End of context.

