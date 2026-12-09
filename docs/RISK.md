# Risks — read before changing data or deploying

| Risk | Why it bites | Rule |
|---|---|---|
| **Shared Postgres database** | The Neon DB behind this site also holds tables of another app (`users`, `drafts`, `deployments`, `ai_generations`, `project_generations`). `prisma db push` makes the DB match `schema.prisma` and can drop those tables. | Never run `prisma db push` / `npm run setup` / `npm run db:push` against this DB. Make schema changes with additive SQL (`ALTER TABLE … ADD COLUMN IF NOT EXISTS`), as in `scripts/apply-real-listings.mjs`. |
| **Deploys come from the CLI, not GitHub** | Production was deployed with `vercel` from a local folder; GitHub was months behind until 2026-12-09. | Deploy only from this repo after committing. Never deploy from an uncommitted folder. |
| **Same DB for Preview and Production** | Preview deployments read and write live data. | Test data changes with `--dry` first. |
| **Seeded testimonials** | The 6 approved testimonials in the DB came from `prisma/seed.mjs`, not from real clients. | Replace with real ones or unapprove them in `/admin/testimonials`. |
| **Consent-gated analytics** | Only visitors who press "Okay" are recorded (10 sessions Jul–Oct 2026), so real traffic is unknown. | Fixed in P2 (spec row 2). |
| **Area photos are CC BY-SA** | Credit + licence must stay visible next to the photo. | Credits live in `src/content/listingPhotos.ts`; do not remove the caption. |
