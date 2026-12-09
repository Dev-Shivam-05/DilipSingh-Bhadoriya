import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { guides, guideCategories } from "@/content/guides";
import { site, wa } from "@/lib/site";
import { GuideLibrary } from "@/components/documents/GuideLibrary";
import { SevaTracker } from "@/components/documents/SevaTracker";
import { SevaRequestForm } from "@/components/documents/SevaRequestForm";
import { PageHero, Section, SectionHeading, AnchorButton, Card, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "documents" });
  return {
    title: `${t("title")} — Government Document Guides in Gujarati, Hindi, English`,
    description: t("sub"),
  };
}

/**
 * Document Seva hub. Order: hero → find your guide → submit a request → track it (the one dark band) → free help.
 */
export default async function DocumentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const loc = locale as Locale;

  // Guide titles in the reader's language; the API keeps storing the slug as the document type.
  const docTypes = guides.map((g) => ({ value: g.slug, label: g.title[loc] }));
  const docLabels = Object.fromEntries(docTypes.map((d) => [d.value, d.label]));
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.address.street}, ${site.address.locality}, ${site.address.city}`,
  )}`;

  return (
    <>
      <PageHero
        eyebrow={t("home.trust3")}
        title={t("documents.title")}
        sub={t("documents.sub")}
        image="/images/counselling.webp"
        imageAlt="Dilipsingh Bhadoriya helping two women with their papers outside a government office"
        imagePosition="object-[40%_50%]"
        actions={
          <>
            <AnchorButton href="#guides" data-track-cta="docs-hero-guides" className="!text-base">
              <Icon name="fileText" className="h-5 w-5" /> {t("documents.ctaFindGuide")}
            </AnchorButton>
            <AnchorButton href="#request" variant="light" data-track-cta="docs-hero-request" className="!text-base">
              <Icon name="clipboardCheck" className="h-5 w-5" /> {t("documents.newRequest")}
            </AnchorButton>
          </>
        }
      />

      {/* ── GUIDE LIBRARY: search + category filter ────────────────────────────── */}
      <Section tone="paper" track="guide-library" id="guides">
        <SectionHeading title={t("documents.wizardTitle")} />
        <GuideLibrary
          searchPlaceholder={t("documents.search")}
          allLabel={t("property.all")}
          readLabel={t("common.readGuide")}
          emptyLabel={t("documents.noMatch")}
          categories={guideCategories.map((c) => ({ key: c.key, label: c.label[loc] }))}
          items={guides.map((g) => ({
            slug: g.slug,
            icon: g.icon,
            category: g.category,
            title: g.title[loc],
            intro: g.intro[loc],
          }))}
        />
      </Section>

      {/* ── SEVA REQUEST: how it works beside the form ─────────────────────────── */}
      <Section tone="white" track="seva-request" id="request">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading title={t("documents.newRequest")} sub={t("documents.helpText")} />
            <ol className="space-y-5">
              {(["howStep1", "howStep2", "howStep3"] as const).map((k, i) => (
                <li key={k} className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-800 font-display text-sm font-bold text-gold-300">
                    {i + 1}
                  </span>
                  <p className="pt-1.5 leading-relaxed text-ink-800">{t(`documents.${k}`)}</p>
                </li>
              ))}
            </ol>
          </div>
          <Card className="self-start !p-5 sm:!p-8">
            <SevaRequestForm docTypes={docTypes} />
          </Card>
        </div>
      </Section>

      {/* ── TRACKER: the one dark band ─────────────────────────────────────────── */}
      <Section tone="ink" track="seva-tracker" id="track">
        <div className="mx-auto max-w-2xl">
          <SectionHeading title={t("documents.trackTitle")} sub={t("documents.trackSub")} tone="dark" />
          <SevaTracker docLabels={docLabels} />
        </div>
      </Section>

      {/* ── FREE HELP CLOSE ────────────────────────────────────────────────────── */}
      <Section tone="sand" track="docs-help">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">{t("documents.helpTitle")}</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-700">{t("documents.helpText")}</p>
            <p className="mt-4 text-sm text-ink-700">
              {t("home.closeHours")} · {site.address.street}, {site.address.locality}, {site.address.city}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <AnchorButton href={wa(t("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="docs-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="ink" data-track-cta="docs-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {t("common.call")} · {site.phoneDisplay}
            </AnchorButton>
            <AnchorButton href={mapUrl} target="_blank" rel="noopener noreferrer" variant="outline" data-track-cta="docs-directions" className="!text-base">
              <Icon name="mapPin" className="h-5 w-5" /> {t("common.directions")}
            </AnchorButton>
          </div>
        </div>
      </Section>
    </>
  );
}
