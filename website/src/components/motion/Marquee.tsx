import type { ReactNode } from "react";

/** Disabled in the 2026-12 redesign (endless decorative motion). Plain wrapper; delete once unused. */
export function Marquee({ children }: { children: ReactNode; baseSpeed?: number }) {
  return <div className="overflow-hidden whitespace-nowrap">{children}</div>;
}
