"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "./ExperienceProvider";

/**
 * Manifesto effect: words ignite from 12% to full opacity, one by one,
 * scrubbed by scroll position.
 */
export function WordsScrub({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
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

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      el.textContent = text;
    };
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {text}
    </p>
  );
}
