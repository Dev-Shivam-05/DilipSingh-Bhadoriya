import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge, WhatsAppIcon } from "@/components/ui";
import { Icon, type IconName } from "@/components/ui/icons";
import { formatINRShort } from "@/lib/calculators";
import { site, wa } from "@/lib/site";
import { AREA_PHOTOS, listingPhotos } from "@/content/listingPhotos";
import type { Listing } from "@prisma/client";

const TYPE_ICON: Record<string, IconName> = {
  plot: "map", bungalow: "home", flat: "building", commercial: "store", rental: "key",
};

/** `priority` on the first card of a list: on phones its photo is the largest thing on screen (LCP). */
export function ListingCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const title = locale === "gu" && listing.titleGu ? listing.titleGu : listing.title;
  const statusColor = listing.status === "available" ? "green" : listing.status === "token" ? "gold" : "red";
  const statusLabel =
    listing.status === "available" ? t("common.available") : listing.status === "token" ? t("common.token") : t("common.sold");
  const cover = listingPhotos(listing)[0];
  const isAreaPhoto = cover ? Boolean(AREA_PHOTOS[cover]) : false;
  const waMsg = `${t("property.waListing")}${listing.title} (${listing.locality}) — ${site.url}/property/${listing.slug}`;

  const chips: string[] = [t(`property.type_${listing.type}` as never)];
  if (listing.bedrooms) chips.push(`${listing.bedrooms} BHK`);
  if (listing.areaSqft) chips.push(`${listing.areaSqft.toLocaleString("en-IN")} sq.ft`);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-800/10 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-seal motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        href={`/property/${listing.slug}`}
        data-track-cta={`listing-${listing.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-ink-50 to-gold-100"
      >
        {cover ? (
          <Image
            src={cover}
            alt={title}
            fill
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
          />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 text-ink-600/60">
            <Icon name={TYPE_ICON[listing.type] ?? "home"} className="h-14 w-14" strokeWidth={1.5} />
            <span className="text-xs font-semibold">{t("common.photosSoon")}</span>
          </span>
        )}
        <span className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge color={statusColor}>{statusLabel}</Badge>
          {listing.isSample && <Badge color="ink">{t("common.sample")}</Badge>}
        </span>
        {isAreaPhoto && (
          <span className="absolute bottom-0 left-0 right-0 bg-ink-950/70 px-3 py-1.5 text-[11px] font-medium text-paper">
            {t("common.areaPhoto")}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-display text-2xl font-bold text-saffron-600">
          {formatINRShort(listing.price)}
          {listing.type === "rental" && <span className="text-sm font-normal text-ink-700/60">/mo</span>}
        </p>
        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink-800">
          <Link href={`/property/${listing.slug}`} className="hover:text-gold-600">
            {title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-700/70">
          <Icon name="mapPin" className="h-3.5 w-3.5 shrink-0" /> {listing.locality}, Navsari
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c} className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-700">
              {c}
            </li>
          ))}
        </ul>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <a
            href={wa(waMsg)}
            target="_blank"
            rel="noopener noreferrer"
            data-track-cta={`card-wa-${listing.slug}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-saffron-500 px-3 text-sm font-semibold text-white transition hover:bg-saffron-600"
          >
            <WhatsAppIcon className="h-4 w-4" /> {t("common.whatsapp")}
          </a>
          <a
            href={`tel:+${site.phone}`}
            data-track-cta={`card-call-${listing.slug}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-ink-800 px-3 text-sm font-semibold text-paper transition hover:bg-ink-700"
          >
            <Icon name="phone" className="h-4 w-4" /> {t("common.call")}
          </a>
        </div>
      </div>
    </article>
  );
}
