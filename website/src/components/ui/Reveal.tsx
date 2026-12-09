import type { ReactNode } from "react";

/**
 * Formerly a scroll fade-in. Content now renders visible at once: fading every card in on scroll
 * hid content from fast scrollers and slow phones (redesign spec, motion row 8).
 * Kept as a plain wrapper so existing imports keep working; remove when no page uses it.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
