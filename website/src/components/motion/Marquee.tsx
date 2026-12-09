"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { reducedMotion } from "./ExperienceProvider";

/**
 * Infinite marquee whose speed reacts to scroll velocity (Lenis-fed) and
 * whose direction follows scroll direction. CSS-static under reduced motion.
 */
export function Marquee({
  children,
  baseSpeed = 60, // px/s
  className = "",
}: {
  children: ReactNode;
  baseSpeed?: number;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion()) return;

    let x = 0;
    let dir = -1;
    const tick = (_t: number, deltaMs: number) => {
      const half = track.scrollWidth / 2;
      if (!half) return;
      const v = window.__lenis?.velocity ?? 0;
      if (Math.abs(v) > 0.3) dir = v > 0 ? -1 : 1;
      const boost = Math.min(Math.abs(v) * 14, 480);
      x += (dir * (baseSpeed + boost) * deltaMs) / 1000;
      // wrap into [-half, 0)
      x = ((x % half) + half) % half - half;
      track.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [baseSpeed]);

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
