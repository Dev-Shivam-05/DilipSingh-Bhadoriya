"use client";

import { useEffect, useRef, type ElementType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "./ExperienceProvider";
import { gate } from "./gate";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  mode?: "chars" | "words";
  /** "load" plays after the preloader gate opens; "scroll" plays on enter */
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
};

/**
 * Split-text reveal that is SAFE for Gujarati/Devanagari: characters are
 * split with Intl.Segmenter grapheme clusters, so conjuncts and matras
 * (ક્ષ, દ્દ, િ...) never break apart. Server renders plain text (SEO/no-JS);
 * the split + animation happens purely on the client.
 */
export function SplitReveal({
  text,
  as: Tag = "span",
  className = "",
  mode = "chars",
  trigger = "scroll",
  delay = 0,
  stagger = 0.024,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;

    // Build split spans (grapheme-aware)
    const frag = document.createDocumentFragment();
    const units: HTMLElement[] = [];
    const pushUnit = (content: string) => {
      const span = document.createElement("span");
      span.textContent = content;
      span.style.display = "inline-block";
      span.style.willChange = "transform, opacity";
      units.push(span);
      frag.appendChild(span);
    };

    for (const word of text.split(/(\s+)/)) {
      if (/^\s+$/.test(word)) {
        frag.appendChild(document.createTextNode(word));
      } else if (mode === "words") {
        pushUnit(word);
      } else {
        // keep the word unbreakable, split graphemes inside it
        const wordWrap = document.createElement("span");
        wordWrap.style.display = "inline-block";
        wordWrap.style.whiteSpace = "nowrap";
        for (const seg of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)) {
          const span = document.createElement("span");
          span.textContent = seg.segment;
          span.style.display = "inline-block";
          span.style.willChange = "transform, opacity";
          units.push(span);
          wordWrap.appendChild(span);
        }
        frag.appendChild(wordWrap);
      }
    }

    el.textContent = "";
    el.appendChild(frag);
    gsap.set(units, { yPercent: 70, opacity: 0 });

    let tween: gsap.core.Tween | undefined;
    let cancelled = false;
    const play = () => {
      if (cancelled) return;
      tween = gsap.to(units, {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger,
        delay,
        ...(trigger === "scroll"
          ? { scrollTrigger: { trigger: el, start: "top 88%", once: true } }
          : {}),
      });
    };

    if (trigger === "load") {
      gate.then(play);
    } else {
      play();
    }

    return () => {
      cancelled = true;
      tween?.scrollTrigger?.kill();
      tween?.kill();
      el.textContent = text; // restore plain text for the next mount
      ScrollTrigger.refresh();
    };
  }, [text, mode, trigger, delay, stagger]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Tag ref={ref as any} className={className}>{text}</Tag>;
}
