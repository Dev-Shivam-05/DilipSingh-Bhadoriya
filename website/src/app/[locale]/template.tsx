"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Remounts on every navigation, so each new page starts at the top.
 * No page-wide fade: it held the hero photo (the LCP element) at opacity 0 for 550ms.
 * Each hero has its own one-time .enter animation instead.
 */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <>{children}</>;
}
