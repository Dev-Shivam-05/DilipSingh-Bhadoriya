"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { Seal } from "@/components/brand/Seal";
import { site } from "@/lib/site";
import { reducedMotion } from "./ExperienceProvider";
import { openGate } from "./gate";

/**
 * First-visit curtain: the seal draws itself on ink, then the curtain lifts.
 * Runs once per browser session; skipped entirely under reduced motion.
 */
export function Preloader() {
  const [active, setActive] = useState<boolean | null>(null);

  useEffect(() => {
    // Skip in hidden tabs: rAF is frozen there, and the curtain deserves eyes.
    const skip =
      Boolean(sessionStorage.getItem("dsb-curtain")) ||
      reducedMotion() ||
      document.visibilityState === "hidden";
    if (skip) openGate();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time environment read; SSR renders nothing
    setActive(!skip);
  }, []);

  useEffect(() => {
    if (!active) return;
    document.documentElement.style.overflow = "hidden";
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      sessionStorage.setItem("dsb-curtain", "1");
      document.documentElement.style.overflow = "";
      openGate();
      setActive(false);
    };

    const tl = gsap.timeline({ onComplete: finish });
    tl.to("#dsb-preloader-name", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.55 })
      .to("#dsb-preloader-rule", { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, "<0.15")
      .to("#dsb-preloader", { yPercent: -100, duration: 0.85, ease: "power4.inOut", delay: 0.55 });

    // Wall-clock failsafe: if rAF ever stalls (backgrounded tab, odd devices),
    // the scroll lock is still released.
    const failsafe = setTimeout(finish, 4500);

    return () => {
      clearTimeout(failsafe);
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, [active]);

  if (active !== true) return null;

  return (
    <div
      id="dsb-preloader"
      aria-hidden
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink-950"
    >
      <Seal size={108} tone="gold" animated />
      <p
        id="dsb-preloader-name"
        className="mt-6 translate-y-3 font-display text-2xl font-bold tracking-wide text-paper opacity-0"
      >
        {site.name}
      </p>
      <div
        id="dsb-preloader-rule"
        className="mt-4 h-px w-40 origin-center scale-x-0 bg-gradient-to-r from-transparent via-gold-500 to-transparent"
      />
    </div>
  );
}
