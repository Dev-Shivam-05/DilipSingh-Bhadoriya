import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { guides, getGuide } from "@/content/guides";
import { site, wa } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { Container, Section, SectionHeading, AnchorButton, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { Seal } from "@/components/brand/Seal";
import { ReadingProgress } from "@/components/documents/ReadingProgress";
import { ShareGuide } from "@/components/documents/ShareGuide";
import type { Locale } from "@/i18n/routing";

// ISR: static speed, refreshed hourly (keeps the live read-count current)
export const revalidate = 3600;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const loc = locale as Locale;
  return {
    title: guide.title[loc],
    description: guide.intro[loc].slice(0, 155),
  };
}

/**
 * A guide is a reading page: compact text hero, one readable column (≤70ch), checklist and the
 * free-help box beside it on desktop. On phones the checklist comes first, then the steps, then help.
 */
export default async function GuidePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const guide = getGuide(slug);
  if (!guide) notFound();
  const t = await getTranslations("documents");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const th = await getTranslations("home");
  const loc = locale as Locale;

  const related = guides.filter((g) => g.category === guide.category && g.slug !== guide.slug).slice(0, 3);
  const readCount = await db.analyticsEvent
    .count({ where: { type: "pageview", path: { endsWith: `/documents/${slug}` } } })
    .catch(() => 0);
  const guideUrl = `${site.url}${loc === "gu" ? "" : `/${loc}`}/documents/${guide.slug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.name, item: site.url },
      { "@type": "ListItem", position: 2, name: tn("documents"), item: `${site.url}/documents` },
      { "@type": "ListItem", position: 3, name: guide.title[loc] },
    ],
  };

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: guide.title[loc],
    description: guide.intro[loc],
    inLanguage: loc,
    step: guide.steps[loc].map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
  };
  const faqJsonLd = guide.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q[loc],
          acceptedAnswer: { "@type": "Answer", text: f.a[loc] },
        })),
      }
    : null;

  const crumbCls = "link-draw inline-flex min-h-11 items-center hover:text-gold-600";

  return (
    <article>
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}

      {/* ── COMPACT TEXT HERO ──────────────────────────────────────────────────── */}
      <header data-track-section="guide-hero" className="bg-paper-dark pb-10 pt-4 sm:pb-14 sm:pt-6">
        <Container>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm text-ink-700/70">
            <Link href="/" className={crumbCls}>{tn("home")}</Link>
            <span aria-hidden>›</span>
            <Link href="/documents" className={crumbCls}>{tn("documents")}</Link>
          </nav>
          <div className="mt-4 max-w-[70ch]">
            <span className="enter inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-saffron-100 text-saffron-600">
              <Icon name={guide.icon} className="h-8 w-8" />
            </span>
            <h1
              className="enter mt-4 font-display text-3xl font-bold leading-tight text-ink-900 sm:text-4xl lg:text-5xl"
              style={{ ["--d" as string]: "80ms" }}
            >
              {guide.title[loc]}
            </h1>
            <p className="enter mt-5 text-lg leading-relaxed text-ink-800" style={{ ["--d" as string]: "160ms" }}>
              {guide.intro[loc]}
            </p>
            <dl className="enter mt-6 flex flex-wrap gap-3 text-sm" style={{ ["--d" as string]: "240ms" }}>
              <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2">
                <Icon name="banknote" className="h-4 w-4 shrink-0 text-gold-600" />
                <dt className="sr-only">{t("fees")}</dt>
                <dd className="font-medium text-ink-800">{guide.fees[loc]}</dd>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2">
                <Icon name="clock" className="h-4 w-4 shrink-0 text-gold-600" />
                <dt className="sr-only">{t("time")}</dt>
                <dd className="font-medium text-ink-800">{guide.time[loc]}</dd>
              </div>
              {readCount >= 25 && (
                <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2">
                  <Icon name="users" className="h-4 w-4 shrink-0 text-gold-600" />
                  <dt className="sr-only">{t("readersLabel")}</dt>
                  <dd className="font-medium text-ink-800">{t("readers", { count: readCount.toLocaleString("en-IN") })}</dd>
                </div>
              )}
            </dl>
          </div>
        </Container>
      </header>

      {/* ── BODY ───────────────────────────────────────────────────────────────── */}
      <Section tone="paper" className="!pt-10 sm:!pt-14">
        {/* Three grid children so phones read checklist → steps → help, while desktop keeps the
            checklist and a sticky help box in the right column next to the reading column. */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] lg:gap-x-14">
          <div data-track-section="guide-checklist" className="lg:col-start-2 lg:row-start-1">
            <div className="rounded-2xl border border-ink-800/10 bg-white p-6">
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink-800">
                <Icon name="clipboardCheck" className="h-5 w-5 text-gold-600" /> {t("checklist")}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {guide.documents[loc].map((d, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed text-ink-800">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-gold-600" /> {d}
                  </li>
                ))}
              </ul>
              <dl className="mt-5 space-y-3 border-t border-ink-800/10 pt-4 text-sm">
                <div>
                  <dt className="text-ink-700/70">{t("fees")}</dt>
                  <dd className="mt-0.5 font-medium text-ink-800">{guide.fees[loc]}</dd>
                </div>
                <div>
                  <dt className="text-ink-700/70">{t("time")}</dt>
                  <dd className="mt-0.5 font-medium text-ink-800">{guide.time[loc]}</dd>
                </div>
                <div>
                  <dt className="text-ink-700/70">{t("office")}</dt>
                  <dd className="mt-0.5 font-medium leading-relaxed text-ink-800">{guide.office[loc]}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="max-w-[70ch] lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-ink-800 sm:text-3xl">
              <Icon name="listChecks" className="h-6 w-6 text-gold-600" /> {t("steps")}
            </h2>
            <ol className="mt-6 space-y-5">
              {guide.steps[loc].map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-800 font-display text-sm font-bold text-gold-300">
                    {i + 1}
                  </span>
                  <p className="pt-1.5 text-lg leading-relaxed text-ink-800">{step}</p>
                </li>
              ))}
            </ol>

            {guide.faqs.length > 0 && (
              <>
                <h2 className="mt-14 flex items-center gap-3 font-display text-2xl font-bold text-ink-800 sm:text-3xl">
                  <Icon name="helpCircle" className="h-6 w-6 text-gold-600" /> {t("faqs")}
                </h2>
                <div className="mt-6 space-y-3">
                  {guide.faqs.map((f, i) => (
                    <details key={i} className="group rounded-2xl border border-ink-800/10 bg-white">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink-800 [&::-webkit-details-marker]:hidden">
                        {f.q[loc]}
                        <Icon name="plus" className="h-5 w-5 shrink-0 text-gold-600 transition-transform duration-200 group-open:rotate-45" />
                      </summary>
                      <p className="px-5 pb-5 leading-relaxed text-ink-700">{f.a[loc]}</p>
                    </details>
                  ))}
                </div>
              </>
            )}

            <div className="mt-14 border-t border-ink-800/10 pt-8" data-track-section="guide-share">
              <h2 className="mb-4 font-display text-xl font-bold text-ink-800">{t("shareTitle")}</h2>
              <ShareGuide
                title={guide.title[loc]}
                url={guideUrl}
                shareLabel={t("shareWhatsapp")}
                copyLabel={t("copyLink")}
                copiedLabel={t("copied")}
              />
            </div>
          </div>

          <aside
            data-track-section="guide-help"
            className="rounded-2xl bg-ink-900 p-6 text-paper lg:sticky lg:top-24 lg:col-start-2 lg:row-start-2 lg:self-start"
          >
            <Seal size={40} tone="gold" />
            <h2 className="mt-3 font-display text-xl font-bold">{t("helpTitle")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-100/85">{t("helpText")}</p>
            <div className="mt-5 flex flex-col gap-3">
              <AnchorButton
                href={wa(`${t("waHelp")}${guide.title.en} — ${site.url}/documents/${guide.slug}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
                data-track-cta={`wa-guide-${guide.slug}`}
              >
                <WhatsAppIcon /> {th("ctaWhatsapp")}
              </AnchorButton>
              <AnchorButton href={`tel:+${site.phone}`} variant="light" className="w-full" data-track-cta={`call-guide-${guide.slug}`}>
                <Icon name="phone" className="h-4 w-4" /> {tc("call")}
              </AnchorButton>
              <Link
                href="/documents#request"
                data-track-cta={`request-guide-${guide.slug}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-gold-300"
              >
                <span className="link-draw">{t("newRequest")}</span> →
              </Link>
            </div>
          </aside>
        </div>
      </Section>

      {/* ── RELATED GUIDES ─────────────────────────────────────────────────────── */}
      {related.length > 0 && (
        <Section tone="white" track="related-guides">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading title={t("relatedTitle")} />
            <Link href="/documents" className="link-draw mb-8 inline-flex min-h-11 items-center text-sm font-semibold text-gold-600">
              {th("viewAll")} →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/documents/${r.slug}`}
                data-track-cta={`related-${r.slug}`}
                className="lift flex h-full flex-col rounded-2xl border border-ink-800/10 bg-paper p-6"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                  <Icon name={r.icon} className="h-6 w-6" />
                </span>
                <span className="mt-4 flex-1 font-semibold leading-snug text-ink-800">{r.title[loc]}</span>
                <span className="mt-4 text-sm font-semibold text-gold-600">
                  <span className="link-draw">{tc("readGuide")}</span> →
                </span>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </article>
  );
}
