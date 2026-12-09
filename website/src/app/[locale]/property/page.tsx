import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { Container, SectionHeading, Card, AnchorButton, WhatsAppIcon } from "@/components/ui";
import { wa } from "@/lib/site";
import { ListingCard } from "@/components/property/ListingCard";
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
      {/* Compact text hero: on this page the listings themselves are the pictures. */}
      <section data-track-section="hero" className="bg-ink-950 text-paper">
        <Container className="py-10 sm:py-14">
          <p className="enter text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">{t("home.heroEyebrow")}</p>
          <h1 className="enter mt-3 font-display text-4xl font-bold leading-tight sm:text-6xl" style={{ ["--d" as string]: "80ms" }}>
            {t("property.title")}
          </h1>
          <p className="enter mt-4 max-w-2xl text-lg text-ink-100" style={{ ["--d" as string]: "160ms" }}>{t("property.sub")}</p>
          <div className="enter mt-7 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "240ms" }}>
            <AnchorButton href={wa(t("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="property-hero-whatsapp">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href="#requirement" variant="light" data-track-cta="property-hero-requirement">
              {t("property.requirementTitle")}
            </AnchorButton>
          </div>
        </Container>
      </section>

      <section data-track-section="listings-grid" className="bg-paper py-12 sm:py-16">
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
          {/* h2 so the card titles (h3) sit under a heading level, not straight under the h1 */}
          <h2 className="mb-4 text-sm font-semibold text-ink-700/70">
            {t("property.count", { n: listings.length })}
          </h2>
          {listings.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-ink-800/20 bg-white p-8 text-center text-ink-700">
              <a href="#requirement" className="underline decoration-gold-500 underline-offset-4">{t("property.noResults")}</a>
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {listings.map((l, i) => (
                <ListingCard key={l.id} listing={l} priority={i === 0} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section data-track-section="calculators" className="bg-white py-16 sm:py-24">
        <Container>
          <SectionHeading title={t("property.calcTitle")} />
          <PropertyCalculators />
        </Container>
      </section>

      <section id="requirement" data-track-section="requirement" className="scroll-mt-20 bg-paper-dark py-16 sm:py-24">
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
