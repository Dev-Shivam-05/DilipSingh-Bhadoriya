import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { site, wa } from "@/lib/site";
import { formatINRShort } from "@/lib/calculators";
import { guides } from "@/content/guides";
import { Seal } from "@/components/brand/Seal";
import { Section, SectionHeading, ButtonLink, AnchorButton, Card, Container, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { OpenNow } from "@/components/ui/OpenNow";
import { WordsScrub } from "@/components/motion/WordsScrub";
import { ListingCard } from "@/components/property/ListingCard";
import type { Locale } from "@/i18n/routing";

// ISR: served static-fast; admin edits bust it via revalidatePath
export const revalidate = 120;

/**
 * Home, property-first (docs/spec/property-redesign.md rows 1, 5, 6).
 * Order: hero → properties → other services → one type moment → trust → guides → reviews → contact.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const loc = locale as Locale;

  const [featured, available, testimonials] = await Promise.all([
    db.listing.findMany({ where: { featured: true }, take: 4, orderBy: { createdAt: "desc" } }),
    db.listing.findMany({ where: { status: "available" }, select: { price: true, type: true } }),
    db.testimonial.findMany({ where: { approved: true }, take: 6, orderBy: { createdAt: "desc" } }),
  ]);
  const forSale = available.filter((l) => l.type !== "rental");
  const minPrice = forSale.length ? Math.min(...forSale.map((l) => l.price)) : null;
  const popularGuides = guides.filter((g) => g.popular).slice(0, 4);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.address.street}, ${site.address.locality}, ${site.address.city}`,
  )}`;

  const services = [
    { key: "lic", href: "/lic", image: "/images/garland.webp", alt: "Dilipsingh Bhadoriya greeting with folded hands" },
    { key: "documents", href: "/documents", image: "/images/counselling.webp", alt: "Dilipsingh Bhadoriya helping two women with their papers" },
    { key: "corporator", href: "/corporator", image: "/images/speaking.webp", alt: "Dilipsingh Bhadoriya speaking to residents at a ward meeting" },
  ] as const;

  return (
    <>
      {/* ── HERO: one screen, photo + name + both contact actions visible on a 390px phone ── */}
      <section data-track-section="hero" className="bg-paper">
        <Container className="grid items-center gap-6 pb-10 pt-4 sm:gap-10 sm:pt-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-12">
          <div className="enter relative lg:order-2" style={{ ["--d" as string]: "60ms" }}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-ink-100 sm:aspect-[4/3] lg:aspect-[4/5]">
              <Image
                src="/images/suit.webp"
                alt={site.name}
                fill
                priority
                sizes="(max-width:1024px) 100vw, 45vw"
                className="object-cover object-[50%_20%]"
              />
            </div>
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-ink-900/90 py-1.5 pl-1.5 pr-4 text-paper backdrop-blur sm:bottom-5 sm:left-5">
              <Seal size={28} tone="gold" />
              <span className="text-xs font-semibold sm:text-sm">{t("hero.since")}</span>
            </div>
          </div>

          <div className="lg:order-1">
            <p className="enter text-xs font-semibold uppercase tracking-[0.22em] text-gold-600" style={{ ["--d" as string]: "0ms" }}>
              {t("home.heroEyebrow")}
            </p>
            <h1
              className="enter mt-3 font-display text-[2.1rem] font-bold leading-[1.08] text-ink-900 sm:text-5xl lg:text-[3.25rem]"
              style={{ ["--d" as string]: "100ms" }}
            >
              {t("home.heroTitle")}
            </h1>
            {minPrice !== null && (
              <p className="enter mt-4 inline-flex items-center gap-2 rounded-full bg-saffron-100 px-4 py-1.5 text-sm font-semibold text-saffron-600" style={{ ["--d" as string]: "180ms" }}>
                <Icon name="home" className="h-4 w-4" />
                {t("home.heroFact", { count: forSale.length, min: formatINRShort(minPrice) })}
              </p>
            )}
            <p className="enter mt-4 hidden max-w-xl text-lg leading-relaxed text-ink-700 sm:block" style={{ ["--d" as string]: "240ms" }}>
              {t("home.heroSub")}
            </p>
            <div className="enter mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row" style={{ ["--d" as string]: "300ms" }}>
              <ButtonLink href="/property" data-track-cta="hero-properties" className="!text-base">
                <Icon name="home" className="h-5 w-5" /> {t("home.ctaProperties")}
              </ButtonLink>
              <AnchorButton
                href={wa(t("hero.waMessage"))}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                data-track-cta="hero-whatsapp"
                className="!text-base"
              >
                <WhatsAppIcon /> {t("home.ctaWhatsapp")}
              </AnchorButton>
            </div>
          </div>
        </Container>
      </section>

      {/* ── PROPERTIES ─────────────────────────────────────────────────────────── */}
      <Section tone="white" track="listings">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title={t("home.listingsTitle")} sub={t("home.listingsSub")} />
          <Link href="/property" className="link-draw mb-8 inline-flex min-h-11 items-center text-sm font-semibold text-gold-600">
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </Section>

      {/* ── OTHER SERVICES: photo-led cards ────────────────────────────────────── */}
      <Section tone="paper" track="doors">
        <SectionHeading title={t("home.servicesTitle")} />
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.key}
              href={s.href}
              data-track-cta={`door-${s.key}`}
              className="lift zoom group flex flex-col overflow-hidden rounded-2xl border border-ink-800/10 bg-white"
            >
              <span className="relative block aspect-[4/3] overflow-hidden">
                <Image src={s.image} alt={s.alt} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover object-top" />
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="font-display text-xl font-bold text-ink-800">{t(`doors.${s.key}.title`)}</span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-ink-700">{t(`doors.${s.key}.desc`)}</span>
                <span className="mt-4 text-sm font-semibold text-gold-600">
                  <span className="link-draw">{t(`doors.${s.key}.cta`)}</span> →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ── THE ONE MOMENT: words light up as the reader scrolls through ──────── */}
      <section data-track-section="manifesto" className="flex min-h-[70svh] items-center bg-paper-dark py-20">
        <Container>
          <WordsScrub
            text={t("home.manifesto")}
            className="mx-auto max-w-4xl text-center font-display text-3xl font-bold leading-snug text-ink-800 sm:text-5xl sm:leading-snug"
          />
        </Container>
      </section>

      {/* ── TRUST: the one dark band ───────────────────────────────────────────── */}
      <Section tone="ink" track="trust">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/5] max-h-[560px] w-full overflow-hidden rounded-2xl">
            <Image src="/images/stage.webp" alt="Dilipsingh Bhadoriya with residents at a community event" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover object-top" />
          </div>
          <div>
            <SectionHeading title={t("home.trustTitle")} tone="dark" />
            <ul className="space-y-6">
              {(["trust1", "trust2", "trust3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-4">
                  <span className="mt-0.5 shrink-0"><Seal size={32} tone="gold" /></span>
                  <p className="text-lg leading-relaxed text-ink-100">{t(`home.${k}`)}</p>
                </li>
              ))}
            </ul>
            <a
              href={site.justdial}
              target="_blank"
              rel="noopener noreferrer"
              data-track-cta="trust-justdial"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold-500/40 px-5 text-sm font-semibold text-gold-300 transition hover:-translate-y-px hover:bg-gold-500/10"
            >
              <Icon name="checkCircle" className="h-4 w-4" /> {t("home.verified")} ↗
            </a>
          </div>
        </div>
      </Section>

      {/* ── DOCUMENT GUIDES ────────────────────────────────────────────────────── */}
      <Section tone="white" track="guides">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading title={t("home.guides")} />
          <Link href="/documents" className="link-draw mb-8 inline-flex min-h-11 items-center text-sm font-semibold text-gold-600">
            {t("home.viewAll")} →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/documents/${g.slug}`}
              data-track-cta={`guide-${g.slug}`}
              className="lift flex h-full flex-col rounded-2xl border border-ink-800/10 bg-paper p-6"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                <Icon name={g.icon} className="h-6 w-6" />
              </span>
              <span className="mt-4 flex-1 font-semibold leading-snug text-ink-800">{g.title[loc]}</span>
              <span className="mt-4 text-sm font-semibold text-gold-600">
                <span className="link-draw">{t("common.readGuide")}</span> →
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* ── REVIEWS (approved in /admin/testimonials) ──────────────────────────── */}
      {testimonials.length > 0 && (
        <Section tone="paper" track="testimonials">
          <SectionHeading title={t("home.testimonials")} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((tm) => (
              <Card key={tm.id} className="flex h-full flex-col">
                <p className="flex-1 leading-relaxed text-ink-800">“{tm.message}”</p>
                <div className="mt-4 border-t border-ink-800/10 pt-3">
                  <p className="font-semibold text-ink-800">{tm.name}</p>
                  <p className="text-xs text-ink-700/70">
                    {tm.locality} · {t(`nav.${tm.service === "civic" ? "corporator" : tm.service}` as never)}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {/* ── CONTACT CLOSE ──────────────────────────────────────────────────────── */}
      <Section tone="sand" track="contact-close">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight text-ink-900 sm:text-5xl">{t("home.closeTitle")}</h2>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-ink-700">
              <OpenNow openLabel={t("common.openNow")} closedLabel={t("common.closedNow")} />
              <span className="text-sm">{t("home.closeHours")}</span>
            </div>
            <p className="mt-4 max-w-lg text-lg text-ink-700">
              {site.address.street}, {site.address.locality}, {site.address.city}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <AnchorButton href={wa(t("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="close-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="ink" data-track-cta="close-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {t("common.call")} · {site.phoneDisplay}
            </AnchorButton>
            <AnchorButton href={mapUrl} target="_blank" rel="noopener noreferrer" variant="outline" data-track-cta="close-directions" className="!text-base">
              <Icon name="mapPin" className="h-5 w-5" /> {t("common.directions")}
            </AnchorButton>
          </div>
        </div>
      </Section>
    </>
  );
}
