# HANDOFF — Dilipsingh Bhadoriya website — Phase P3 — 2026-12-09

## Done
- Every public page is redesigned on branch `redesign/p0-live-source`: Home, Property list/detail, LIC, Contact, Card, Documents hub + 39 guide pages, Corporator, About, 404. Each has a photo-led hero that enters once, flat section grounds, 44px tap targets, and a 64px Call / WhatsApp / Property bar on phones.
- 4 real listings are live in the DB (8 sample listings deleted). Area photos are labelled "Area photo — not the actual property", with credits. Type + budget filters work, the count is pluralised ("1 property").
- Internal buttons keep the visitor's language (/hi, /en). Unknown URLs (/nope, /en/nope, /hi/nope) show the site's own localized 404 with header, footer and service links.
- tsc clean, eslint 0 errors (1 old warning was fixed), vitest 12/12, `next build` passes.
- Lighthouse mobile on the local prod build: Accessibility 96, SEO 100, CLS ≤0.009 on all pages tested. Performance 67–83, LCP 3.7–4.9 s (spec target ≥90 / ≤2.5 s not met yet).
- Vercel preview deployed (Ready): https://dilipsingh-bhadoriya-epx7q0ges-shivam-bhadoriyas-projects.vercel.app. It sits behind Vercel login, so it's only visible to a logged-in account. It is not in production.

## Files changed
- website/src/components/ui/index.tsx — ButtonLink uses the next-intl Link (fixes the locale bug); PageHero photo uses `.enter-photo`
- website/src/app/[locale]/[...rest]/page.tsx — new catch-all → localized not-found
- website/src/app/[locale]/{lic,contact,card,not-found}.tsx, components/lic/LicTools.tsx — redesign (agent A)
- website/src/app/[locale]/{documents,documents/[slug],corporator,about}, components/{documents,corporator}/* — redesign (agent B)
- website/messages/{en,gu,hi}.json — merged both agents' strings; `property.count` is now ICU plural `{n}`
- website/src/app/[locale]/layout.tsx — ExperienceProvider removed; fonts `preload: false`
- website/src/app/[locale]/template.tsx — page-wide fade removed (it held LCP at opacity 0)
- website/src/components/motion/WordsScrub.tsx — imports GSAP lazily; the only GSAP user now
- website/src/components/motion/{ExperienceProvider,gate,GateFade,Magnetic,Marquee,Parallax,SplitReveal,TiltCard}.tsx, ui/Reveal.tsx — deleted (unused)
- website/src/app/globals.css — `.enter-photo` (scale 1.06 → 1, no opacity) for hero photos
- website/src/components/property/ListingCard.tsx — `priority` prop; first card on /property loads eagerly
- website/src/components/layout/Header.tsx — logo link's aria-label removed (it didn't match the visible text)
- website/src/app/[locale]/property/page.tsx — result count is an h2 (heading order)
- website/public/images/portrait-hero.webp — portrait with its white top border cropped off, for the LIC hero
- docs/PHASES.md — board updated

## Decisions made
- GSAP loads only where WordsScrub is used (Home, About) — it cost ~110 KB of main-thread work on every page.
- No font preload — preloading 12 font files (~370 KB) for all three families delayed the hero on slow phones.
- Hero photos settle by scale instead of fading in — an opacity-0 start delays LCP.
- Brand saffron/gold contrast failures are not fixed — tokens are locked by spec row 10; needs owner approval.
- victory.webp / namaste.webp not used — agent B couldn't confirm the man in them is Dilipsingh.

## Known broken / deliberately skipped
- Lighthouse Perf <90 / LCP >2.5 s — the remaining cost is the React/Next runtime, layout work (~1.6 s on home) and a 178 KB home HTML. Needs a measurement on the real production URL before more cutting.
- White text on saffron buttons is 2.9:1 contrast (fails WCAG AA) — token change needs owner approval.
- Consent bar shows over the open mobile menu — minor, not fixed.
- Preview not checked in a browser — it's behind Vercel login (`vercel curl` returned nothing).
- Unprefixed URLs switch to English/Hindi from the browser language or the NEXT_LOCALE cookie — open question for the owner.
- Seeded fake testimonials are still approved in the DB; the unanswered lead from 2026-10-11 ("I want to negotiate on this deal") still needs a reply — owner action.
- My local Lighthouse runs before 2026-12-09 ~11:45 added about 4 anonymous pageviews (path /en, /en/property, /en/lic, /en/documents; mobile; no referrer) to the shared production analytics DB. Later runs blocked /api/track.
- `git push` and `vercel promote` were blocked for the agent — the owner has to run them.

## Next session starts here
- Phase P4: get Lighthouse mobile Performance ≥90 and LCP ≤2.5 s, measured on production after the owner promotes.
- First command: `cd website && npx -y lighthouse@12 https://dilipsinghbhadoriya.com/ --blocked-url-patterns="*api/track*" --only-categories=performance --chrome-flags="--headless=new"`
- Watch out for: the DB is shared with another app — never `prisma db push`, and block `/api/track` in every screenshot or Lighthouse run, or you pollute real analytics.
