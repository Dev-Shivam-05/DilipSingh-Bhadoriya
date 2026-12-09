import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { PageHero, Section, SectionHeading, AnchorButton, Card, Badge } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/icons";
import { CivicIssueForm } from "@/components/corporator/CivicIssueForm";

// ISR: board stays fast; status updates from admin revalidate it
export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "corporator" });
  return {
    title: `${t("title")} — Navsari Vijalpore | Raise & Track Civic Issues`,
    description: t("raiseSub"),
  };
}

/** Corporator's Desk. Order: hero → raise an issue → public board → meet in person. */
export default async function CorporatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("corporator");
  const tAll = await getTranslations();

  const [issues, statusCounts] = await Promise.all([
    db.civicIssue.findMany({
      where: { public: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    db.civicIssue.groupBy({ by: ["status"], where: { public: true }, _count: { status: true } }),
  ]);
  const countOf = (s: string) => statusCounts.find((c) => c.status === s)?._count.status ?? 0;

  const STATUS_BADGE: Record<string, "ink" | "gold" | "green"> = {
    received: "ink",
    in_progress: "gold",
    resolved: "green",
  };
  const CAT_ICON: Record<string, IconName> = {
    streetlight: "lightbulb", drainage: "waves", road: "road", water: "droplet", garbage: "trash", other: "clipboardList",
  };
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.address.street}, ${site.address.locality}, ${site.address.city}`,
  )}`;

  return (
    <>
      <PageHero
        eyebrow={tAll("home.trust2")}
        title={t("title")}
        sub={t("sub")}
        image="/images/speaking.webp"
        imageAlt="Dilipsingh Bhadoriya speaking to residents at a ward meeting"
        imagePosition="object-[50%_35%]"
        actions={
          <>
            <AnchorButton href="#raise" data-track-cta="civic-hero-raise" className="!text-base">
              <Icon name="alertCircle" className="h-5 w-5" /> {tAll("doors.corporator.cta")}
            </AnchorButton>
            <AnchorButton href="#board" variant="light" data-track-cta="civic-hero-board" className="!text-base">
              <Icon name="listChecks" className="h-5 w-5" /> {t("ctaBoard")}
            </AnchorButton>
          </>
        }
      />

      {/* ── RAISE AN ISSUE ─────────────────────────────────────────────────────── */}
      <Section tone="paper" track="civic-form" id="raise">
        <div className="mx-auto max-w-2xl">
          <SectionHeading title={t("raiseTitle")} sub={t("raiseSub")} />
          <Card className="!p-5 sm:!p-8">
            <CivicIssueForm />
          </Card>
        </div>
      </Section>

      {/* ── PUBLIC BOARD: live counts, then every public issue ─────────────────── */}
      <Section tone="white" track="civic-board" id="board">
        <SectionHeading title={t("boardTitle")} sub={t("boardSub")} />
        <div className="mb-10 grid grid-cols-3 gap-3 sm:gap-4 md:max-w-xl">
          {(["received", "in_progress", "resolved"] as const).map((s) => (
            <div
              key={s}
              className={`rounded-2xl border p-4 text-center ${
                s === "resolved" ? "border-emerald-200 bg-emerald-50" : "border-ink-800/10 bg-paper"
              }`}
            >
              <p className={`font-display text-3xl font-bold ${s === "resolved" ? "text-emerald-600" : "text-ink-800"}`}>
                {countOf(s)}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink-700/70">{t(`status.${s}`)}</p>
            </div>
          ))}
        </div>
        {issues.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {issues.map((issue) => (
              <div key={issue.id} className="flex flex-col rounded-2xl border border-ink-800/10 bg-paper p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink-700">
                    <Icon name={CAT_ICON[issue.category] ?? "clipboardList"} className="h-5 w-5" />
                  </span>
                  <Badge color={STATUS_BADGE[issue.status] ?? "ink"}>{t(`status.${issue.status}` as never)}</Badge>
                </div>
                <p className="mt-3 font-semibold text-ink-800">{t(`cat.${issue.category}` as never)}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-700/75">
                  <Icon name="mapPin" className="h-3.5 w-3.5 shrink-0" /> {issue.area}
                </p>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-800">{issue.details}</p>
                {issue.note && (
                  <p className="mt-3 flex items-start gap-1.5 border-t border-ink-800/10 pt-2 text-xs italic text-emerald-700">
                    <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {issue.note}
                  </p>
                )}
                <p className="mt-3 font-mono text-[11px] text-ink-700/60">
                  {issue.token} · {issue.createdAt.toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink-800/20 p-8 text-center text-ink-700/70">{t("boardEmpty")}</p>
        )}
      </Section>

      {/* ── MEET IN PERSON ─────────────────────────────────────────────────────── */}
      <Section tone="sand" track="civic-meet">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-2xl lg:order-2">
            <Image
              src="/images/civic-certificate.webp"
              alt="Dilipsingh Bhadoriya handing a scheme certificate to a schoolgirl"
              fill
              sizes="(max-width:1024px) 100vw, 40vw"
              className="object-cover object-top"
            />
          </div>
          <div className="lg:order-1">
            <SectionHeading title={t("officeHours")} />
            <p className="flex items-start gap-3 text-lg leading-relaxed text-ink-800">
              <Icon name="mapPin" className="mt-1 h-5 w-5 shrink-0 text-gold-600" /> {t("officeText")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <AnchorButton href={mapUrl} target="_blank" rel="noopener noreferrer" data-track-cta="civic-directions" className="!text-base">
                <Icon name="mapPin" className="h-5 w-5" /> {tAll("common.directions")}
              </AnchorButton>
              <AnchorButton href={`tel:+${site.phone}`} variant="outline" data-track-cta="civic-call" className="!text-base">
                <Icon name="phone" className="h-5 w-5" /> {tAll("common.call")}
              </AnchorButton>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
