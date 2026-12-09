"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "./ExperienceProvider";

/**
 * Cinematic hero exit: as you scroll past, the hero content gently recedes
 * (scale + drift + fade) — scrubbed, so it tracks the thumb perfectly.
 */
export function HeroScrub({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.to(el, {
      opacity: 0.25,
      scale: 0.955,
      yPercent: -6,
      ease: "none",
      scrollTrigger: {
        trigger: el.parentElement ?? el,
        start: "top top",
        end: "bottom 20%",
        scrub: 0.5,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
