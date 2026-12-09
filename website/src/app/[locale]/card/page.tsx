import Image from "next/image";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Seal } from "@/components/brand/Seal";
import { AnchorButton, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { site, wa } from "@/lib/site";
import { ShareCardButton } from "./ShareCardButton";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Digital Visiting Card", description: `${site.name} — ${site.tagline.en}` };
}

/**
 * Digital visiting card. Keeps its own one-card layout (it is shared as a link and opened from the
 * QR on printed cards) instead of PageHero; the card itself enters once on load (.enter).
 */
export default async function CardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  // QR → the card itself; scans from his printed cards/office board land here
  const qr = await QRCode.toDataURL(`${site.url}/card`, {
    margin: 1,
    width: 480,
    color: { dark: "#0e2a47", light: "#faf7f0" },
  });

  return (
    <section data-track-section="card" className="flex min-h-[85svh] items-center justify-center bg-ink-950 px-4 py-10 sm:py-16">
      <div className="enter w-full max-w-sm overflow-hidden rounded-3xl border border-gold-500/30 bg-ink-900 text-center shadow-2xl">
        <div className="flex justify-center border-b border-gold-500/20 py-5">
          <Seal size={56} tone="gold" />
        </div>
        <div className="px-5 py-6 sm:px-8">
          <Image
            src="/images/portrait-square.webp"
            alt={site.name}
            width={112}
            height={112}
            priority
            className="mx-auto h-28 w-28 rounded-full border-2 border-gold-500 object-cover object-top"
          />
          <h1 className="mt-4 font-display text-2xl font-bold text-paper">{site.name}</h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">{t("card.roles")}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-100">
            {site.address.street},<br />
            {site.address.locality}, {site.address.city} — {site.address.pin}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <AnchorButton href={wa("Namaste Dilipsingh bhai 🙏")} target="_blank" rel="noopener noreferrer" data-track-cta="card-whatsapp" className="!text-base">
              <WhatsAppIcon /> {t("home.ctaWhatsapp")}
            </AnchorButton>
            <AnchorButton href={`tel:+${site.phone}`} variant="gold" data-track-cta="card-call" className="!text-base">
              <Icon name="phone" className="h-5 w-5" /> {site.phoneDisplay}
            </AnchorButton>
            <AnchorButton href="/api/vcard" variant="light" data-track-cta="card-vcard">
              <Icon name="download" className="h-4 w-4" /> {t("card.save")}
            </AnchorButton>
            <ShareCardButton label={t("card.share")} copiedLabel={t("card.copied")} />
          </div>

          <div className="mt-6 flex items-center gap-4 rounded-2xl border border-gold-500/20 bg-paper/5 p-4 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element -- data URI QR */}
            <img src={qr} alt={t("card.qrAlt")} className="h-24 w-24 shrink-0 rounded-lg border border-gold-500/40" />
            <p className="text-xs leading-relaxed text-ink-100">{t("card.qrNote")}</p>
          </div>
        </div>
        <p className="border-t border-gold-500/20 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300/80">
          {t("hero.since")} · {site.address.city}
        </p>
      </div>
    </section>
  );
}
