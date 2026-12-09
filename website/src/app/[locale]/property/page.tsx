import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { Container, SectionHeading, Card } from "@/components/ui";
import { ListingCard } from "@/components/property/ListingCard";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { PropertyCalculators } from "@/components/property/PropertyCalculators";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "property" });
  return {
    title: `${t("title")} — Plots, Bungalows, Flats | Navsari Real Estate`,
    description: t("sub"),
  };
}

const TYPES = ["all", "plot", "bungalow", "flat", "commercial", "rental"] as const;

// Budget bands locked in docs/spec/property-redesign.md row 7 (rupees, upper bound exclusive).
const BUDGETS = {
  u20: { gte: 0, lt: 20_00_000 },
  "20_40": { gte: 20_00_000, lt: 40_00_000 },
  "40_100": { gte: 40_00_000, lt: 1_00_00_000 },
  "100p": { gte: 1_00_00_000, lt: undefined },
} as const;
type BudgetKey = keyof typeof BUDGETS;

/** Builds /property?type=..&budget=.. keeping the other filter as it is. */
function filterHref(type: string, budget: string) {
  const q = new URLSearchParams();
  if (type !== "all") q.set("type", type);
  if (budget !== "all") q.set("budget", budget);
  const qs = q.toString();
  return qs ? `/property?${qs}` : "/property";
}

export default async function PropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string; budget?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { type, budget } = await searchParams;
  const t = await getTranslations();

  const active = TYPES.includes(type as (typeof TYPES)[number]) ? (type as string) : "all";
  const activeBudget = budget && budget in BUDGETS ? (budget as BudgetKey) : "all";
  const listings = await db.listing.findMany({
    where: {
      ...(active === "all" ? {} : { type: active }),
      ...(activeBudget === "all" ? {} : { price: BUDGETS[activeBudget] }),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <section className="bg-ink-900 py-14 text-paper">
        <Container>
          <h1 className="font-display text-4xl font-bold sm:text-5xl">
            <SplitReveal text={t("property.title")} mode="words" trigger="load" delay={0.1} />
          </h1>
          <p className="mt-3 text-lg text-ink-100">{t("property.sub")}</p>
        </Container>
      </section>

      <section data-track-section="listings-grid" className="py-12">
        <Container>
          <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {TYPES.map((tp) => (
              <Link
                key={tp}
                href={filterHref(tp, activeBudget)}
                data-track-cta={`filter-type-${tp}`}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active === tp ? "border-ink-800 bg-ink-800 text-paper" : "border-ink-800/20 bg-white text-ink-800 hover:border-gold-500"}`}
              >
                {tp === "all" ? t("property.all") : t(`property.type_${tp}` as never)}
              </Link>
            ))}
          </div>
          <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {(["all", ...Object.keys(BUDGETS)] as string[]).map((b) => (
              <Link
                key={b}
                href={filterHref(active, b)}
                data-track-cta={`filter-budget-${b}`}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${activeBudget === b ? "border-ink-800 bg-ink-800 text-paper" : "border-ink-800/20 bg-white text-ink-800 hover:border-gold-500"}`}
              >
                {b === "all" ? t("property.budgetAll") : t(`property.b_${b}` as never)}
              </Link>
            ))}
          </div>
          <p className="mb-4 text-sm font-semibold text-ink-700/70">
            {listings.length} {t("property.count")}
          </p>
          {listings.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-ink-800/20 bg-white p-8 text-center text-ink-700">
              <a href="#requirement" className="underline decoration-gold-500 underline-offset-4">{t("property.noResults")}</a>
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section data-track-section="calculators" className="bg-white py-14">
        <Container>
          <SectionHeading title={t("property.calcTitle")} />
          <PropertyCalculators />
        </Container>
      </section>

      <section id="requirement" data-track-section="requirement" className="scroll-mt-20 bg-paper-dark py-14">
        <Container>
          <div className="mx-auto max-w-2xl">
            <SectionHeading title={t("property.requirementTitle")} sub={t("property.requirementSub")} />
            <Card>
              <InquiryForm kind="requirement" messageLabel={t("property.lookingFor")}>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-ink-800">{t("property.budget")}</span>
                  <input name="budget" inputMode="numeric" className="w-full rounded-xl border border-ink-800/20 bg-white px-4 py-2.5 outline-none focus:border-gold-500" />
                </label>
              </InquiryForm>
            </Card>
          </div>
        </Container>
      </section>
    </>
  );
}
