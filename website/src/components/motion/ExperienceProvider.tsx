"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The experience core: Lenis butter scrolling driven by GSAP's ticker,
 * wired into ScrollTrigger. Mounted once in the locale layout.
 * No-ops entirely under prefers-reduced-motion.
 */
export function ExperienceProvider() {
  useEffect(() => {
    if (reducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.105,
      smoothWheel: true,
      syncTouch: false, // native touch scrolling stays native — no fighting the thumb
    });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("lenis-on");

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete window.__lenis;
      document.documentElement.classList.remove("lenis-on");
    };
  }, []);

  return null;
}
