# Spec — Property-first redesign (approved 2026-12-09, reply "go")

Source of truth for the redesign. Do not introduce a value that is not written here; add a row and get approval first.

## Locked decisions

| # | Topic | Locked value |
|---|---|---|
| 1 | Main goal | Home page leads with properties. On a 390px phone the first screen shows the owner's photo, name, a WhatsApp button and a Call button, with nothing covering them. |
| 2 | Privacy bar | One-line bar, 56px high, replaces the large consent sheet. Anonymous page counts (path, referrer domain, device type) are recorded for every visitor; section/scroll/CTA tracking only after "Okay". |
| 3 | Fake listings | The 8 `isSample` listings are deleted from the live database; the 4 real listings below are added. |
| 4 | Photos | Up to 10 photos per listing (new `images` text-array column on `Listing`, added with an additive `ALTER TABLE`, never `prisma db push` — see RISK.md). Swipeable gallery on the detail page. Until the owner's photos arrive, listings may show licensed area photos (Wikimedia Commons, CC/PD) labelled "Area photo — not the actual property", with credit. Never photos of a different building presented as the property. |
| 5 | Property card | Photo 4:3, short price ("₹18 L", "₹1.05 Cr"), BHK and size chips, WhatsApp + Call buttons on every card. |
| 6 | Contact bar | 64px bar fixed to the bottom of the screen on phones on every public page: Call · WhatsApp · Properties. Replaces the floating WhatsApp button. |
| 7 | Filters | Type chips + budget chips: under 20L, 20–40L, 40L–1Cr, above 1Cr. |
| 8 | Motion | Hero entrance 600ms; scroll reveal 500ms `cubic-bezier(0.2,0.7,0.3,1)`; card hover translateY(-4px) 200ms; swipe gallery. All disabled under `prefers-reduced-motion`. |
| 9 | Look | Keep existing ink / gold / saffron tokens and Baloo + Hind fonts. |
| 10 | Speed | Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, LCP ≤ 2.5s, CLS ≤ 0.1. |
| 11 | Visit booking | "Book a visit" form on each listing (name, phone, preferred day) → existing `Inquiry` table, `kind = "property"`. |

Out of scope: new features on LIC / Documents / Corporator pages (visual touch-up only). Gujarati stays the default language.

## The 4 real listings (owner-supplied, locations confirmed by owner 2026-12-09)

| Listing | Price (₹) | Type | Locality | Notes |
|---|---|---|---|---|
| 3 bigha land | 1,05,00,000 (final) | plot | Shahu village, Navsari taluka | Area shown as "3 Bigha"; `areaSqft` left empty (bigha size differs by source). |
| Sentosa Residency 2BHK | 18,00,000 | flat | Eru, Vijalpore | — |
| KK Plaza 3BHK | 35,00,000 | flat | Lunsikui | — |
| Shop + house above | 43,00,000 | commercial | Opposite Radheshyam Bungalows | Shop on ground floor, house above. |

## Phases
- P0 — bring the live (Vercel) source and images into the repo. Repo before this was older than production.
- P1 — listings data, gallery, card + detail redesign, filters, visit booking.
- P2 — home page, bottom contact bar, privacy bar.
- P3 — visual touch-up of the other pages.
