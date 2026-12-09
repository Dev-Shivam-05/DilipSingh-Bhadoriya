"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Icon, type IconName } from "@/components/ui/icons";

export type GuideListItem = {
  slug: string;
  icon: IconName;
  title: string;
  intro: string;
  category: string;
};

const CHIP =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition";
const CHIP_ON = "border-ink-800 bg-ink-800 text-paper";
const CHIP_OFF = "border-ink-800/15 bg-white text-ink-800 hover:border-gold-500 hover:text-gold-600";

/** Searchable, filterable guide library (client-side, instant). */
export function GuideLibrary({
  items,
  categories,
  searchPlaceholder,
  allLabel,
  readLabel,
  emptyLabel,
}: {
  items: GuideListItem[];
  categories: { key: string; label: string }[];
  searchPlaceholder: string;
  allLabel: string;
  readLabel: string;
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (g) =>
        (!category || g.category === category) &&
        (!q || g.title.toLowerCase().includes(q) || g.intro.toLowerCase().includes(q) || g.slug.includes(q)),
    );
  }, [items, query, category]);

  return (
    <div>
      <div className="relative max-w-xl">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-700/50">
          <Icon name="helpCircle" className="h-5 w-5" />
        </span>
        {/* text-base keeps iOS Safari from zooming the page when the field gets focus */}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          data-track-cta="guide-search"
          className="min-h-12 w-full rounded-full border border-ink-800/20 bg-white py-3 pl-12 pr-5 text-base outline-none transition focus:border-gold-500 focus:shadow-seal"
        />
      </div>

      {/* Phones: one scrolling row of chips that bleeds to the screen edge instead of wrapping into 3 rows */}
      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <button
          type="button"
          aria-pressed={category === null}
          onClick={() => setCategory(null)}
          data-track-cta="guide-filter-all"
          className={`${CHIP} ${category === null ? CHIP_ON : CHIP_OFF}`}
        >
          {allLabel}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={category === c.key}
            onClick={() => setCategory(category === c.key ? null : c.key)}
            data-track-cta={`guide-filter-${c.key}`}
            className={`${CHIP} ${category === c.key ? CHIP_ON : CHIP_OFF}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-10 space-y-12">
        {categories.map((cat) => {
          const catItems = filtered.filter((g) => g.category === cat.key);
          if (!catItems.length) return null;
          return (
            <div key={cat.key}>
              <h3 className="mb-5 flex items-center gap-3 font-display text-xl font-bold text-ink-800">
                {cat.label}
                <span className="text-sm font-semibold text-ink-700/50">{catItems.length}</span>
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {catItems.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/documents/${g.slug}`}
                    data-track-cta={`guide-${g.slug}`}
                    className="lift flex h-full flex-col rounded-2xl border border-ink-800/10 bg-white p-5"
                  >
                    <span className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                        <Icon name={g.icon} className="h-6 w-6" />
                      </span>
                      <span className="font-semibold leading-snug text-ink-800">{g.title}</span>
                    </span>
                    <span className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-700/75">{g.intro}</span>
                    <span className="mt-4 text-sm font-semibold text-gold-600">
                      <span className="link-draw">{readLabel}</span> →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-2xl border border-dashed border-ink-800/20 bg-white p-8 text-center text-ink-700/70">
          {emptyLabel}
        </p>
      )}
    </div>
  );
}
