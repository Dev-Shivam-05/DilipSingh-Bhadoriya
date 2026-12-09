import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PageHero, Section, SectionHeading, ButtonLink, AnchorButton, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { site, wa } from "@/lib/site";

const DOORS = [
  { key: "property", href: "/property", icon: "home" },
  { key: "lic", href: "/lic", icon: "shield" },
  { key: "documents", href: "/documents", icon: "fileText" },
  { key: "corporator", href: "/corporator", icon: "landmark" },
] as const;

/** 404: hero with the way home, then the four services so a lost visitor still lands somewhere useful. */
export default function NotFound() {
  const t = useTranslations();

  return (
    <>
      <PageHero
        title={t("notFound.title")}
        sub={t("notFound.text")}
        image="/images/bouquet.webp"
        imageAlt={`${site.name} receiving a bouquet at a street event`}
        imagePosition="object-center"
        actions={
          <>
            <ButtonLink href="/" data-track-cta="404-home" className="!text-base">
              <Icon name="home" className="h-5 w-5" /> {t("common.backHome")}
            </ButtonLink>
            <AnchorButton
              href={wa(t("hero.waMessage"))}
              target="_blank"
              rel="noopener noreferrer"
              variant="light"
              data-track-cta="404-whatsapp"
              className="!text-base"
            >
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
          </>
        }
      />

      <Section tone="paper" track="404-doors">
        <SectionHeading title={t("doors.title")} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DOORS.map((d) => (
            <Link
              key={d.key}
              href={d.href}
              data-track-cta={`404-door-${d.key}`}
              className="lift flex h-full flex-col rounded-2xl border border-ink-800/10 bg-white p-6"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                <Icon name={d.icon} className="h-6 w-6" />
              </span>
              <span className="mt-4 font-display text-lg font-bold text-ink-800">{t(`doors.${d.key}.title`)}</span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-ink-700">{t(`doors.${d.key}.desc`)}</span>
              <span className="mt-4 text-sm font-semibold text-gold-600">
                <span className="link-draw">{t(`doors.${d.key}.cta`)}</span> →
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
