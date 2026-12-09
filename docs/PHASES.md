# Phases — property-first redesign (spec: docs/spec/property-redesign.md)

| Phase | Scope | Status |
|---|---|---|
| P0 | Import live Vercel source + images into repo | done 2026-12-09 |
| P1 | Real listings (4), sample listings removed, gallery, card + detail redesign, type/budget filters, visit booking | done 2026-12-09 |
| P2 | Home page property-first hero, 64px bottom contact bar (replaces WhatsApp FAB), 56px privacy bar + anonymous page counts | done 2026-12-09 |
| P3 | Full-site redesign: LIC, Contact, Card, 404, Documents hub + guides, Corporator, About; locale-safe ButtonLink; localized 404 catch-all; perf pass (lazy GSAP, no font preload, LCP-safe hero) | done 2026-12-09, preview deployed, not in production |
| — | Swap area photos for owner's real property photos when shared | waiting on owner |
| — | Locale: unprefixed URLs auto-switch to English for English-language browsers (spec says Gujarati default) — decide in P2 | open |
| P4 | Lighthouse mobile Perf ≥90 (now 67–83 on local prod build; LCP 3.7–4.9 s). Remaining cost: React/Next runtime (~800 ms scripting at 4x CPU), style/layout ~1.6 s on home, 178 KB home HTML (RSC payload). Measure on production URL first | next |
| — | Brand saffron #e87c1e with white text fails WCAG contrast (2.9:1) on buttons; gold-600 small caps under the logo fails too. Tokens are locked by spec row 10, so needs owner/design OK to darken | open |
| — | Production promote of the preview + git push are owner actions (both were blocked for the agent) | waiting on owner |

## Now
- P3 done on branch `redesign/p0-live-source`; preview deployed; waiting on owner: `git push`, review the preview, promote to production.

## Next 3
1. P4 — Lighthouse mobile Perf ≥90 / LCP ≤2.5 s, measured on production.
2. Owner photos → replace area photos on the 4 listings.
3. Owner decisions: saffron contrast token, auto-English on unprefixed URLs, remove the seeded fake testimonials.
