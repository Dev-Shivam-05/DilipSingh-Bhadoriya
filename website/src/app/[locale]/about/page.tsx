import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, AnchorButton, Card, Container, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { Seal } from "@/components/brand/Seal";
import { WordsScrub } from "@/components/motion/WordsScrub";
import { site, wa } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title"), description: t("sub") };
}

const PHOTOS = [
  { src: "/images/swami.webp", alt: "Dilipsingh Bhadoriya felicitating a swami" },
  { src: "/images/bouquet.webp", alt: "Dilipsingh Bhadoriya receiving a bouquet at a street event" },
  { src: "/images/stage.webp", alt: "Dilipsingh Bhadoriya with residents on a decorated stage" },
  { src: "/images/civic-certificate.webp", alt: "Dilipsingh Bhadoriya handing a certificate to a schoolgirl" },
];

/** His story. Order: hero → years → today (the one type moment) → values → photos → contact (dark close). */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const tAll = await getTranslations();
  const timeline = t.raw("timeline") as { year: string; title: string; text: string }[];
  const values = t.raw("values") as { title: string; text: string }[];
  // The last entry ("Today") is the closing promise; it gets its own scroll moment instead of a timeline row.
  const years = timeline.slice(0, -1);
  const today = timeline[timeline.length - 1];
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.address.street}, ${site.address.locality}, ${site.address.city}`,
  )}`;

  return (
    <>
      <PageHero
        eyebrow={tAll("hero.since")}
        title={t("title")}
        sub={t("sub")}
        image="/images/suit.webp"
        imageAlt={site.name}
        imagePosition="object-[50%_20%]"
        actions={
          <>
            <AnchorButton href={wa(tAll("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="about-hero-whatsapp" className="!text-base">
              <WhatsAppIcon /> {tAll("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="light" data-track-cta="about-hero-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {tAll("common.call")}
            </AnchorButton>
          </>
        }
      />

      {/* ── THE YEARS ──────────────────────────────────────────────────────────── */}
      <Section tone="paper" track="timeline">
        <SectionHeading title={t("timelineTitle")} />
        <ol className="max-w-3xl border-l-2 border-gold-500/40">
          {years.map((item) => (
            <li key={item.year} className="relative pb-12 pl-8 last:pb-0 sm:pl-10">
              <span
                className="absolute -left-[9px] top-2 h-4 w-4 rounded-full border-2 border-gold-500 bg-paper"
                aria-hidden
              />
              <p className="font-display text-3xl font-bold text-gold-600 sm:text-4xl">{item.year}</p>
              <h3 className="mt-2 text-xl font-bold text-ink-800">{item.title}</h3>
              <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-ink-700">{item.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── TODAY: the page's one type moment — words light up as the reader scrolls ── */}
      {today && (
        <section data-track-section="today" className="flex min-h-[70svh] items-center bg-paper-dark py-20">
          <Container>
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-600">
                {today.year} · {today.title}
              </h2>
              <WordsScrub
                text={today.text}
                className="mt-6 font-display text-3xl font-bold leading-snug text-ink-800 sm:text-5xl sm:leading-snug"
              />
            </div>
          </Container>
        </section>
      )}

      {/* ── VALUES ─────────────────────────────────────────────────────────────── */}
      <Section tone="white" track="values">
        <SectionHeading title={t("valuesTitle")} />
        <div className="grid gap-5 md:grid-cols-3">
          {values.map((v) => (
            <Card key={v.title} className="h-full !bg-paper">
              <Seal size={36} />
              <h3 className="mt-4 font-display text-xl font-bold text-ink-800">{v.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-700">{v.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ── PHOTOS: a small set, no captions ───────────────────────────────────── */}
      <Section tone="paper" track="gallery">
        <SectionHeading title={t("photosTitle")} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {PHOTOS.map((p) => (
            <div key={p.src} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-100">
              <Image src={p.src} alt={p.alt} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover object-top" />
            </div>
          ))}
        </div>
      </Section>

      {/* ── CONTACT CLOSE: the one dark band ───────────────────────────────────── */}
      <Section tone="ink" track="contact-close">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight text-paper sm:text-5xl">{tAll("home.closeTitle")}</h2>
            <p className="mt-5 text-ink-100">{tAll("home.closeHours")}</p>
            <p className="mt-2 max-w-lg text-lg text-ink-100">
              {site.address.street}, {site.address.locality}, {site.address.city}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <AnchorButton href={wa(tAll("hero.waMessage"))} target="_blank" rel="noopener noreferrer" data-track-cta="about-close-whatsapp" className="!text-base">
              <WhatsAppIcon /> {tAll("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="gold" data-track-cta="about-close-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {tAll("common.call")} · {site.phoneDisplay}
            </AnchorButton>
            <AnchorButton href={mapUrl} target="_blank" rel="noopener noreferrer" variant="light" data-track-cta="about-close-directions" className="!text-base">
              <Icon name="mapPin" className="h-5 w-5" /> {tAll("common.directions")}
            </AnchorButton>
          </div>
        </div>
      </Section>
    </>
  );
}
