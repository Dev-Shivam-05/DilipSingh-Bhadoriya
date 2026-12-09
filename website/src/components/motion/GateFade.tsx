"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { reducedMotion } from "./ExperienceProvider";
import { gate } from "./gate";

/** Fades content up after the preloader gate opens (hero elements). */
export function GateFade({
  children,
  delay = 0,
  y = 26,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) {
      el.style.opacity = "1";
      return;
    }
    gsap.set(el, { opacity: 0, y });
    let cancelled = false;
    gate.then(() => {
      if (cancelled) return;
      gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay });
    });
    return () => {
      cancelled = true;
    };
  }, [delay, y]);

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}
