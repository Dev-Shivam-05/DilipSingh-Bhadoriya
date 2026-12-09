import type { ReactNode } from "react";

/**
 * Disabled in the 2026-12 redesign: tilt, parallax and magnetic pull are off-spec motion
 * (docs/spec/property-redesign.md row 8). Plain wrapper so old imports still compile; delete once unused.
 */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string; [key: string]: unknown }) {
  return <div className={className}>{children}</div>;
}
