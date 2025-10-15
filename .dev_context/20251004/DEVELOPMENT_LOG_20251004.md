# Chocolate and Art Show — Choco‑Lite Development Log

## Session: 2025‑10‑04

### Summary

Today’s session focused on polishing the Houston Lite site’s header, hero, footer, FAQ content, and media behavior, plus ensuring admin‑managed sections and data render dynamically.

Key outcomes

- Header: brand logo image added and enlarged; right‑aligned nav next to a neon‑pink Get Tickets button with glow hover; sticky across pages.
- Hero: City/date line fixed to “Houston, TX — NOVEMBER 21–22, 2025”; ticket CTA text updated to “HOUSTON TICKETS - 2 NIGHTS ONLY (FRI + SAT) @ Garage HTX”.
- Featured Artist: full‑bleed banner preserved; added auto‑advance loop every 6s (pauses during fullscreen modal).
- Music Spotlight: background video remains autoplay, muted, playsInline; height‑fixed and cropped (object-cover).
- FAQ: replaced placeholder with a full page using accessible details/summary.
- Footer: implemented Mailchimp newsletter (email + consent checkbox + pink subscribe on same row), social icons, copyright text, and an Upcoming Show card (dates corrected, wider centered Tickets button, no Details button).
- Dynamic homepage rendering to always reflect latest D1 and Eventbrite data.

### Files changed (key)

- app/layout.tsx — header logo size, nav alignment, pink button.
- app/page.tsx — fixed Houston dates, long CTA text, dynamic page, badge rendering.
- components/FeaturedArtistClient.tsx — auto‑advance loop with pause on modal.
- components/MilestoneBannerLite.tsx — left‑aligned heading with pink “16”.
- components/ExperienceHighlights.tsx — single bold bullet line.
- components/SiteFooter.tsx — newsletter, social icons, Upcoming Show card.
- app/faq/page.tsx — built out full FAQ content and structure.
- public/images/brand/choco-logo.png — copied from full site.
- public/images/brand/ico/* — copied social svg icons from full site.

### Commits (today)

- feat(header): brand logo image, right-aligned nav next to pink Get Tickets with glow hover; feat(home): force-dynamic ...; feat(copy): add logo; feat(content): Milestone left-align with pink '16'; ExperienceHighlights single line
- ui(header): larger logo + verify pink Get Tickets; content(faq): add full-page FAQ sections; hero: fixed dates + long ticket CTA; footer: newsletter + social icons + Upcoming Show card; carousel: auto-advance; assets: copy social svg icons

### Verifications

- Local production build passed: `npm run build` (Next.js 15.5.4) — no type errors.
- Visual checks for header/hero/footer behavior and Tailwind v4 utilities (via globals.css @import "tailwindcss").

### Known issues / Observations

- Eventbrite date/time may differ for Houston if the wrong event ID is configured upstream. We overrode hero/footer display per spec; still advisable to validate the D1 `site_settings.eventbrite_event_id` against the actual Houston event.
- Mailchimp form requires a proper `NEXT_PUBLIC_MAILCHIMP_ACTION` URL to submit to the correct list.

### Next steps (proposed)

1) Footer content adminization
   - Add Houston card fields to a settings table (dates/venue/address/doors) and wire /admin to edit.
2) Eventbrite verification
   - Confirm event ID and timezone handling; add “display date override” in admin as fallback.
3) Music Spotlight
   - Optional “Play” overlay to open YouTube embed in a modal; keep background as ambient video.
4) Featured Artist
   - Add swipe support (touch) and optional autoplay speed control in admin.
5) Sponsors admin
   - Reordering (move up/down) and inline edit for names/links.
6) Global polish
   - Ensure header/footer parity and responsiveness on FAQ and any new pages.

---

## Appendix: Quick references

- Dev: `npm run dev`
- Build: `npm run build`
- Repo: <https://github.com/odmustafa/choco-lite>
- Deploy target: Cloudflare Workers via OpenNext (already configured in this repo)

End of log.
