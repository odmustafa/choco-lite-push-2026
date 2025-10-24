# Next Session Tasks — 2025-10-02

## 1) Eventbrite Integration Polishing

- Add `disconnectMyEventbrite` mutation + UI button in Profile.
- Display connected Eventbrite account name/email in Profile.
- Sync logic: only show ticket count for Chocolate and Art Show events (not entire history).
- Ensure Admin Sync tab includes 3-retry matching, alert logging, reschedule/venue change heuristics.

## 2) Spotlight Hardening

- Server-side validation: length caps, sanitize URLs, limit galleryUrls <= 3 strictly.
- Admin audit log entry on save (existing Admin Log Console pipeline).
- Preview inline in panel with live rendering.

## 3) Design & Accessibility

- Confirm overlay z-index layering across pages; maintain mobile-first breakpoints.
- Add focus trap to Changelog panel when open.

## 4) Testing

- Unit/integration tests for spotlight query/mutation.
- Quick visual checks on mobile + desktop; screen reader labels.

## 5) Docs

- Update README/Admin guide with Spotlight flow.
