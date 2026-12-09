# Decisions (append-only)

## 2026-12-09
- Full-site redesign shipped in one pass at the owner's request ("completely redesign the whole site"), not phase by phase.
- Area photos from Wikimedia Commons stand in for property photos until the owner sends real ones; every one is labelled "not the actual property" and credited.
- Anonymous page counts (path, referrer domain, device; marker browser="(anonymous)") are recorded without consent; detailed analytics still need "Okay".
- GSAP is loaded lazily, only by WordsScrub. No other scroll or motion libraries. Lenis was removed.
- next/font families use `preload: false`; the browser fetches only the weights and scripts a page uses.
- Hero photos animate by scale (`.enter-photo`), never from opacity 0, because they are the LCP element.
- Brand tokens stay as they are despite the saffron/white contrast failure, until the owner approves a darker value.
