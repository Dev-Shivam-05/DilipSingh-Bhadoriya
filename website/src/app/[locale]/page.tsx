import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { site, wa, yearsOfService } from "@/lib/site";
import { guides } from "@/content/guides";
import { Seal } from "@/components/brand/Seal";
import { Container, SectionHeading, ButtonLink, AnchorButton, Card, WhatsAppIcon } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { GateFade } from "@/components/motion/GateFade";
import { HeroScrub } from "@/components/motion/HeroScrub";
import { TiltCard } from "@/components/motion/TiltCard";
import { Magnetic } from "@/components/motion/Magnetic";
import { Parallax } from "@/components/motion/Parallax";
import { Marquee } from "@/components/motion/Marquee";
import { WordsScrub } from "@/components/motion/WordsScrub";
import { Counter } from "@/components/home/Counter";
import { ListingCard } from "@/components/property/ListingCard";
import type { Locale } from "@/i18n/routing";

// ISR: served static-fast; admin edits bust it via revalidatePath
export const revalidate = 120;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const loc = locale as Locale;

  const [featured, testimonials] = await Promise.all([
    db.listing.findMany({ where: { featured: true }, take: 3, orderBy: { createdAt: "desc" } }),
    db.testimonial.findMany({ where: { approved: true }, take: 6, orderBy: { createdAt: "desc" } }),
  ]);
  const popularGuides = guides.filter((g) => g.popular).slice(0, 4);

  const doors: { key: string; href: string; icon: IconName; grad: string }[] = [
    { key: "property", href: "/property", icon: "home", grad: "from-ink-800 to-ink-600" },
    { key: "lic", href: "/lic", icon: "shield", grad: "from-gold-600 to-gold-500" },
    { key: "documents", href: "/documents", icon: "fileText", grad: "from-saffron-600 to-saffron-500" },
    { key: "corporator", href: "/corporator", icon: "landmark", grad: "from-ink-700 to-ink-600" },
  ];

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section data-track-section="hero" className="relative overflow-hidden bg-ink-950 text-paper">
        <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-gold-500 blur-[140px]" />
          <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-saffron-500 blur-[140px]" />
        </div>
        <HeroScrub className="relative">
          <Container className="relative grid min-h-[88vh] items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <GateFade delay={0.05} className="mb-6 flex items-center gap-4">
                <Seal size={72} tone="gold" animated />
                <p className="text-sm uppercase tracking-[0.3em] text-gold-300">{t("hero.since")}</p>
              </GateFade>
              <GateFade delay={0.18}>
                <p className="text-lg text-gold-300">{t("hero.namaste")}</p>
              </GateFade>
              <h1 className="mt-1 font-display text-5xl font-bold leading-tight text-paper sm:text-6xl lg:text-7xl">
                <SplitReveal text={t("hero.name")} trigger="load" delay={0.25} />
              </h1>
              <GateFade delay={0.55}>
                <p className="mt-4 max-w-xl text-xl leading-relaxed text-ink-100">{t("hero.tagline")}</p>
              </GateFade>
              <GateFade delay={0.68}>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-100/70">{t("hero.sub")}</p>
              </GateFade>
              <GateFade delay={0.82} className="mt-8 flex flex-wrap gap-4">
                <Magnetic>
                  <AnchorButton
                    href={wa(t("hero.waMessage"))}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track-cta="hero-whatsapp"
                  >
                    <WhatsAppIcon /> {t("hero.ctaPrimary")}
                  </AnchorButton>
                </Magnetic>
                <Magnetic>
                  <ButtonLink href="/documents" variant="outline" className="!text-paper !border-paper/30 hover:!border-gold-400 hover:!text-gold-300" data-track-cta="hero-services">
                    {t("hero.ctaSecondary")}
                  </ButtonLink>
                </Magnetic>
              </GateFade>
            </div>

            <GateFade delay={0.4} className="relative mx-auto hidden w-full max-w-sm md:block">
              {/* halo ring behind the frame */}
              <div className="floaty absolute -right-10 -top-10 opacity-15" aria-hidden>
                <Seal size={220} tone="gold" />
              </div>
              <Parallax speed={0.28}>
                <TiltCard max={4} spotlight={false}>
                  <div className="arch-frame relative border-[5px] border-gold-500/60 shadow-[0_30px_70px_-20px_rgba(201,162,39,0.4)]">
                    <Image
                      src="/images/hero.webp"
                      alt={site.name}
                      width={720}
                      height={796}
                      priority
                      className="h-[28rem] w-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" aria-hidden />
                  </div>
                </TiltCard>
              </Parallax>
              {/* floating credential badge */}
              <div className="absolute -bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-gold-500/50 bg-ink-900/95 px-5 py-2.5 shadow-xl backdrop-blur">
                <Seal size={26} tone="gold" />
                <span className="text-sm font-semibold text-gold-300">
                  {yearsOfService()}+ {t("stats.years")} · Navsari
                </span>
              </div>
            </GateFade>
          </Container>

          {/* scroll cue */}
          <GateFade delay={1.1} className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
            <span className="text-[10px] uppercase tracking-[0.35em] text-gold-300/70">Scroll</span>
            <span className="scroll-cue-line h-10 w-px bg-gold-500/20"><span /></span>
          </GateFade>
        </HeroScrub>
      </section>

      {/* ── STATS ────────────────────────────────────────────── */}
      <section data-track-section="stats" className="border-b border-ink-800/10 bg-paper-dark">
        <Container className="grid grid-cols-2 gap-8 py-12 text-center md:grid-cols-4">
          {[
            { to: yearsOfService(), key: "years" },
            { to: 4000, key: "families" },
            { to: 10000, key: "documents" },
            { to: 850, key: "deals" },
          ].map((s) => (
            <div key={s.key}>
              <p className="font-display text-4xl font-bold text-ink-800">
                <Counter to={s.to} />
              </p>
              <p className="mt-1 text-sm text-ink-700/70">{t(`stats.${s.key}`)}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* ── MANIFESTO ────────────────────────────────────────── */}
      <section data-track-section="manifesto" className="py-24 sm:py-32">
        <Container>
          <WordsScrub
            text={t("home.manifesto")}
            className="mx-auto max-w-4xl text-center font-display text-3xl font-bold leading-snug text-ink-800 sm:text-5xl sm:leading-snug"
          />
        </Container>
      </section>

      {/* ── FOUR DOORS ───────────────────────────────────────── */}
      <section data-track-section="doors" className="py-16">
        <Container>
          <SectionHeading title={t("doors.title")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {doors.map((d, i) => (
              <Reveal key={d.key} delay={i * 90}>
                <TiltCard className="h-full rounded-2xl">
                  <Link
                    href={d.href}
                    data-track-cta={`door-${d.key}`}
                    className={`group relative block h-full overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-paper shadow-lg transition-shadow duration-300 hover:shadow-2xl ${d.grad}`}
                  >
                    <span className="spotlight" aria-hidden />
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 transition-transform duration-300 group-hover:scale-110">
                      <Icon name={d.icon} className="h-7 w-7 text-gold-300" />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold">{t(`doors.${d.key}.title`)}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-relaxed opacity-85">{t(`doors.${d.key}.desc`)}</p>
                    <p className="mt-4 text-sm font-semibold text-gold-300 group-hover:underline">
                      {t(`doors.${d.key}.cta`)} →
                    </p>
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ── LATEST LISTINGS ──────────────────────────────────── */}
      <section data-track-section="listings" className="bg-white py-16">
        <Container>
          <div className="flex items-end justify-between">
            <SectionHeading title={t("home.latestListings")} />
            <Link href="/property" className="mb-8 shrink-0 text-sm font-semibold text-gold-600 hover:underline">
              {t("home.viewAll")} →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((l, i) => (
              <Reveal key={l.id} delay={i * 90}>
                <ListingCard listing={l} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ── TRUST + PHOTO ────────────────────────────────────── */}
      <section data-track-section="trust" className="bg-ink-900 py-16 text-paper">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <Parallax speed={0.35} className="mx-auto max-w-sm">
            <div className="arch-frame border-4 border-gold-500/50">
              <Image src="/images/speaking.webp" alt="Dilipsingh Bhadoriya addressing the public" width={720} height={957} className="h-full w-full object-cover object-top" style={{ aspectRatio: "4/5" }} />
            </div>
          </Parallax>
          <div>
            <SectionHeading title={t("home.trustTitle")} tone="dark" />
            <ul className="space-y-5">
              {(["trust1", "trust2", "trust3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-4">
                  <Seal size={30} tone="gold" />
                  <p className="text-lg text-ink-100">{t(`home.${k}`)}</p>
                </li>
              ))}
            </ul>
            <a
              href={site.justdial}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-gold-500/40 px-5 py-2 text-sm text-gold-300 hover:bg-gold-500/10"
            >
              <Icon name="checkCircle" className="h-4 w-4" /> {t("home.verified")} ↗
            </a>
          </div>
        </Container>
      </section>

      {/* ── POPULAR GUIDES ───────────────────────────────────── */}
      <section data-track-section="guides" className="py-16">
        <Container>
          <div className="flex items-end justify-between">
            <SectionHeading title={t("home.guides")} />
            <Link href="/documents" className="mb-8 shrink-0 text-sm font-semibold text-gold-600 hover:underline">
              {t("home.viewAll")} →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularGuides.map((g, i) => (
              <Reveal key={g.slug} delay={i * 90}>
                <Link
                  href={`/documents/${g.slug}`}
                  data-track-cta={`guide-${g.slug}`}
                  className="block h-full rounded-2xl border border-ink-800/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold-400 hover:shadow-seal"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
                    <Icon name={g.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-3 font-semibold leading-snug text-ink-800">{g.title[loc]}</h3>
                  <p className="mt-3 text-sm font-semibold text-gold-600">{t("common.readGuide")} →</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ── SIGNATURE MARQUEE ────────────────────────────────── */}
      <section aria-hidden className="overflow-hidden bg-white py-10">
        <Marquee baseSpeed={50}>
          <span className="text-outline whitespace-nowrap px-6 font-display text-6xl font-bold sm:text-8xl">
            {site.name} · {site.nameGu} ·&nbsp;
          </span>
        </Marquee>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section data-track-section="testimonials" className="bg-paper-dark py-16">
        <Container>
          <SectionHeading title={t("home.testimonials")} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((tm, i) => (
              <Reveal key={tm.id} delay={(i % 3) * 90}>
                <Card className="flex h-full flex-col">
                  <p className="flex-1 leading-relaxed text-ink-800">“{tm.message}”</p>
                  <div className="mt-4 border-t border-ink-800/10 pt-3">
                    <p className="font-semibold text-ink-800">{tm.name}</p>
                    <p className="text-xs text-ink-700/60">
                      {tm.locality} · {t(`nav.${tm.service === "civic" ? "corporator" : tm.service}` as never)}
                    </p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
