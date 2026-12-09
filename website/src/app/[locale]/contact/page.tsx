import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, AnchorButton, Card, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { OpenNow } from "@/components/ui/OpenNow";
import { site, wa } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title"), description: t("sub") };
}

/** Contact: hero (WhatsApp + call) → office, hours and map → message form. */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.address.street}, ${site.address.locality}, ${site.address.city}`,
  )}`;

  return (
    <>
      <PageHero
        eyebrow={t("contact.hours")}
        title={t("contact.title")}
        sub={t("contact.sub")}
        image="/images/garland.webp"
        imageAlt={`${site.name} greeting with folded hands`}
        imagePosition="object-[50%_20%]"
        actions={
          <>
            <AnchorButton href={wa(t("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="contact-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="light" data-track-cta="contact-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {t("common.call")} · {site.phoneDisplay}
            </AnchorButton>
          </>
        }
      />

      {/* ── OFFICE: address, live open/closed, map ──────────────────────────── */}
      <Section tone="white" track="contact-office">
        <SectionHeading title={t("contact.office")} />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                <Icon name="mapPin" className="h-6 w-6" />
              </span>
              <p className="text-lg leading-relaxed text-ink-800">
                {site.address.street},<br />
                {site.address.locality}, {site.address.city}, {site.address.state} — {site.address.pin}
              </p>
            </div>
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                <Icon name="clock" className="h-6 w-6" />
              </span>
              <div className="flex flex-wrap items-center gap-3 pt-2.5">
                <span className="text-lg text-ink-800">{t("contact.hours")}</span>
                <OpenNow openLabel={t("common.openNow")} closedLabel={t("common.closedNow")} />
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <AnchorButton href={mapUrl} target="_blank" rel="noopener noreferrer" variant="outline" data-track-cta="contact-directions">
                <Icon name="mapPin" className="h-5 w-5" /> {t("common.directions")}
              </AnchorButton>
            </div>
          </div>
          <iframe
            title={t("contact.mapTitle")}
            src={`https://www.google.com/maps?q=${encodeURIComponent("Shivaji Chowk, Vijalpore, Navsari, Gujarat")}&output=embed`}
            className="h-72 w-full rounded-2xl border border-ink-800/10 sm:h-80"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>

      {/* ── MESSAGE FORM ────────────────────────────────────────────────────── */}
      <Section tone="paper" track="contact-form">
        <SectionHeading title={t("contact.form")} />
        <Card className="max-w-2xl">
          <InquiryForm kind="general" />
        </Card>
      </Section>
    </>
  );
}
