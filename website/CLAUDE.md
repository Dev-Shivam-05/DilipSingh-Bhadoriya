@AGENTS.md

# Project traps (keep short)
- The Neon DB is shared with another app: never `prisma db push`; schema changes are additive `ALTER` only, and need the owner's OK.
- Screenshots and Lighthouse must block `/api/track` (Playwright `ctx.route`, Lighthouse `--blocked-url-patterns="*api/track*"`), or they write to the real analytics.
- Internal links: use `Link` from `@/i18n/navigation`, never `next/link`. `next/link` drops /hi and /en.
- A "redesign" request means the whole site in one pass unless the owner says otherwise (corrected 2026-12-09).
- Git Bash + Playwright paths: prefix with `MSYS_NO_PATHCONV=1`. `next start` must be stopped before `next build` on Windows.
- Previews are behind Vercel login; production promote and git push are owner actions.
