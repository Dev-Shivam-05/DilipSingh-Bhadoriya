"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { openGate } from "./gate";

declare global {
  interface Window {
    /** Lenis smooth scrolling was removed in the redesign; kept optional for old callers. */
    __lenis?: { scrollTo: (y: number, o?: { immediate?: boolean }) => void };
  }
}

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Motion core, mounted once in the locale layout. Native scrolling only (no scroll-jacking).
 * Opens the reveal gate right away: the preloader curtain that used to open it is gone, and
 * load-triggered animations must not wait for it.
 */
export function ExperienceProvider() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    openGate();
  }, []);
  return null;
}
