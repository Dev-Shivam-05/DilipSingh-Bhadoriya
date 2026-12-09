import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, AnchorButton, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { OpenNow } from "@/components/ui/OpenNow";
import { PlanQuiz, LicCalculators } from "@/components/lic/LicTools";
import { site, wa } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "lic" });
  return {
    title: `${t("title")} — LIC Agent in Navsari | Plans, Premium Calculator`,
    description: t("sub"),
  };
}

/** LIC: hero → plan finder → calculators → claim promise (the one dark band) → contact close. */
export default async function LicPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const waLic = wa(t("lic.waMessage"));

  return (
    <>
      <PageHero
        eyebrow={t("hero.since")}
        title={t("lic.title")}
        sub={t("lic.sub")}
        image="/images/portrait-hero.webp"
        imageAlt={`${site.name}, LIC agent in Navsari`}
        imagePosition="object-top"
        actions={
          <>
            <AnchorButton href={waLic} target="_blank" rel="noopener noreferrer" data-track-cta="lic-hero-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href="#quiz" variant="light" data-track-cta="lic-hero-quiz" className="!text-base">
              <Icon name="target" className="h-5 w-5" /> {t("lic.ctaQuiz")}
            </AnchorButton>
          </>
        }
      />

      {/* ── PLAN FINDER ─────────────────────────────────────────────────────── */}
      <Section tone="paper" id="quiz" track="lic-quiz">
        <SectionHeading title={t("lic.quizTitle")} sub={t("lic.quizSub")} />
        <PlanQuiz />
      </Section>

      {/* ── CALCULATORS ─────────────────────────────────────────────────────── */}
      <Section tone="white" track="lic-tools">
        <SectionHeading title={t("lic.calcsTitle")} sub={t("common.estimate")} />
        <LicCalculators />
      </Section>

      {/* ── CLAIM PROMISE: the one dark band ────────────────────────────────── */}
      <Section tone="ink" track="lic-claims">
        <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl lg:max-w-none">
            <Image
              src="/images/namaste.webp"
              alt={`${site.name} garlanded at a community event`}
              fill
              sizes="(max-width:1024px) 100vw, 40vw"
              className="object-cover object-top"
            />
          </div>
          <div>
            <SectionHeading title={t("lic.claimsTitle")} tone="dark" />
            <p className="max-w-2xl text-lg leading-relaxed text-ink-100">{t("lic.claimsText")}</p>
          </div>
        </div>
      </Section>

      {/* ── CONTACT CLOSE ───────────────────────────────────────────────────── */}
      <Section tone="sand" track="lic-contact">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight text-ink-900 sm:text-5xl">{t("home.closeTitle")}</h2>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-ink-700">
              <OpenNow openLabel={t("common.openNow")} closedLabel={t("common.closedNow")} />
              <span className="text-sm">{t("home.closeHours")}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <AnchorButton href={waLic} target="_blank" rel="noopener noreferrer" data-track-cta="lic-close-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="ink" data-track-cta="lic-close-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {t("common.call")} · {site.phoneDisplay}
            </AnchorButton>
          </div>
        </div>
      </Section>
    </>
  );
}
