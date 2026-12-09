"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Remounts on every navigation → page-enter transition + scroll reset.
 * Pure CSS animation (see .page-enter) so it costs nothing.
 */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
  }, []);

  return <div className="page-enter">{children}</div>;
}
