import { notFound } from "next/navigation";

// Unknown paths under a locale (e.g. /en/old-page) must render [locale]/not-found.tsx,
// which has the header, footer and the four service doors. Without this catch-all,
// Next falls back to its bare built-in 404 and the visitor has no way back.
export default function CatchAll() {
  notFound();
}
