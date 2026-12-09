"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { reducedMotion } from "./ExperienceProvider";

/**
 * 3D tilt + spotlight wrapper. Sets --mx/--my (percent) on the element so
 * children can paint a cursor-following spotlight. Pointer-fine devices only.
 */
export function TiltCard({
  children,
  className = "",
  max = 7,
  spotlight = true,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  spotlight?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    gsap.to(el, {
      rotateY: (px - 0.5) * max * 2,
      rotateX: (0.5 - py) * max * 2,
      duration: 0.5,
      ease: "power2.out",
      transformPerspective: 900,
    });
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.7, ease: "elastic.out(1, 0.55)" });
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`${spotlight ? "spotlight-host" : ""} ${className}`}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}
    </div>
  );
}
