"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AREA_PHOTOS } from "@/content/listingPhotos";
import type { Locale } from "@/i18n/routing";

/**
 * Swipeable photo gallery. Uses native CSS scroll-snap (no library) so swiping works on every
 * phone browser and with reduced-motion users get instant jumps instead of smooth scrolling.
 */
export function ListingGallery({ photos, title }: { photos: string[]; title: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function onScroll() {
    const el = track.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }

  const current = AREA_PHOTOS[photos[index]];

  return (
    <figure className="mt-6">
      <div className="relative overflow-hidden rounded-2xl border border-ink-800/10 bg-ink-50">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={title}
          role="region"
          tabIndex={0}
        >
          {photos.map((src, i) => (
            <div key={src} className="relative h-full w-full shrink-0 snap-center">
              <Image
                src={src}
                alt={`${title} — ${t("photo")} ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(max-width:1024px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {current && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink-950/75 px-3 py-1 text-xs font-semibold text-paper">
            {t("areaPhoto")}
          </span>
        )}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(Math.max(0, index - 1))}
              disabled={index === 0}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-ink-800 shadow disabled:opacity-40 sm:flex"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(Math.min(photos.length - 1, index + 1))}
              disabled={index === photos.length - 1}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-ink-800 shadow disabled:opacity-40 sm:flex"
            >
              ›
            </button>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${t("photo")} ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-gold-400" : "w-2 bg-white/80"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {current && (
        <figcaption className="mt-2 text-xs text-ink-700/70">
          {current.caption[locale] ?? current.caption.en} · {t("photo")}:{" "}
          <a href={current.source} target="_blank" rel="noopener noreferrer" className="underline">
            {current.author}
          </a>
          ,{" "}
          {current.licenseUrl ? (
            <a href={current.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {current.license}
            </a>
          ) : (
            current.license
          )}{" "}
          (cropped)
        </figcaption>
      )}
    </figure>
  );
}
