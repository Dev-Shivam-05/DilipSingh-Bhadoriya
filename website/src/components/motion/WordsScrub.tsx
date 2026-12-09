"use client";

import { useEffect, useRef } from "react";

/**
 * Manifesto effect: words ignite from 12% to full opacity, one by one,
 * scrubbed by scroll position.
 * GSAP is imported lazily here (not in the layout) so pages without this moment
 * never download or parse it; it was ~110 KB of main-thread work on every page.
 */
export function WordsScrub({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const frag = document.createDocumentFragment();
      const words: HTMLElement[] = [];
      for (const part of text.split(/(\s+)/)) {
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement("span");
          span.textContent = part;
          span.style.opacity = "0.12";
          words.push(span);
          frag.appendChild(span);
        }
      }
      el.textContent = "";
      el.appendChild(frag);

      const tween = gsap.to(words, {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 78%", end: "top 32%", scrub: 0.4 },
      });
      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        el.textContent = text;
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {text}
    </p>
  );
}
