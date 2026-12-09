// One-off production data change (approved 2026-12-09, spec row 3 + 4):
//   1. add Listing.images as an additive column (never `prisma db push`: the DB holds other apps' tables)
//   2. delete the 8 sample listings
//   3. upsert the owner's 4 real listings
// Safe to re-run. Usage (from website/): node scripts/apply-real-listings.mjs [--dry]
import { PrismaClient } from "@prisma/client";
import { realListings } from "../prisma/real-listings.mjs";

const dry = process.argv.includes("--dry");
const db = new PrismaClient();

try {
  const samples = await db.$queryRaw`SELECT slug FROM "Listing" WHERE "isSample" = true`;
  console.log("sample listings to delete:", samples.map((s) => s.slug));
  if (dry) process.exit(0);

  await db.$executeRawUnsafe(`ALTER TABLE "Listing" ADD COLUMN IF NOT EXISTS "images" TEXT[] DEFAULT ARRAY[]::TEXT[]`);
  // Inquiries keep their row; Prisma's onDelete: SetNull only clears the listing link.
  const del = await db.listing.deleteMany({ where: { isSample: true } });
  console.log("deleted samples:", del.count);

  for (const l of realListings) {
    await db.listing.upsert({ where: { slug: l.slug }, update: l, create: l });
    console.log("upserted:", l.slug);
  }
} finally {
  await db.$disconnect();
}
