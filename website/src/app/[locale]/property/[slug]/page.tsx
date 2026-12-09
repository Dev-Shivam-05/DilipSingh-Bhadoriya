import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { site, wa } from "@/lib/site";
import { formatINR, formatINRShort } from "@/lib/calculators";
import { AREA_PHOTOS, listingPhotos } from "@/content/listingPhotos";
import { ListingGallery } from "@/components/property/ListingGallery";
import { Container, Badge, AnchorButton, Card, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await db.listing.findUnique({ where: { slug } });
  if (!listing) return {};
  return {
    title: `${listing.title} — ${listing.locality}, Navsari`,
    description: listing.description.slice(0, 155),
  };
}

export default async function ListingPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const listing = await db.listing.findUnique({ where: { slug } });
  if (!listing) notFound();

  const title = locale === "gu" && listing.titleGu ? listing.titleGu : listing.title;
  const description = locale === "gu" && listing.descriptionGu ? listing.descriptionGu : listing.description;
  const photos = listingPhotos(listing);
  const waPhotosMsg = `${t("property.waPhotos")}${listing.title} (${listing.locality}) — ${site.url}/property/${listing.slug}`;
  const waMsg = `${t("property.waListing")}${listing.title} (${listing.locality}) — ${site.url}/property/${listing.slug}`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.name, item: site.url },
      { "@type": "ListItem", position: 2, name: "Property", item: `${site.url}/property` },
      { "@type": "ListItem", position: 3, name: listing.title },
    ],
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "INR",
      availability: listing.status === "available" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      seller: { "@type": "RealEstateAgent", name: site.name },
    },
  };

  return (
    <section className="bg-paper py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Link href="/property" className="link-draw mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-gold-600">
            ← {t("property.title")}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Badge color={listing.status === "available" ? "green" : listing.status === "token" ? "gold" : "red"}>
              {listing.status === "available" ? t("common.available") : listing.status === "token" ? t("common.token") : t("common.sold")}
            </Badge>
            {listing.isSample && <Badge color="ink">{t("common.sample")}</Badge>}
            <span className="text-sm text-ink-700/60">{t(`property.type_${listing.type}` as never)}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink-800 sm:text-4xl">{title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-ink-700/70">
            <Icon name="mapPin" className="h-4 w-4" /> {listing.locality}, Navsari
          </p>

          {photos.length > 0 && <ListingGallery photos={photos} title={title} />}
          {photos.length === 0 || photos.every((p) => AREA_PHOTOS[p]) ? (
            <a
              href={wa(waPhotosMsg)}
              target="_blank"
              rel="noopener noreferrer"
              data-track-cta={`wa-photos-${listing.slug}`}
              className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-gold-500/60 bg-gold-100/40 p-4 text-sm font-semibold text-ink-800 hover:bg-gold-100"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0 text-saffron-600" />
              <span>
                {t("common.photosSoon")} — <span className="underline decoration-gold-500 underline-offset-4">{t("common.askPhotos")}</span>
              </span>
            </a>
          ) : null}

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Card className="!p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-ink-700/60">{t("common.price")}</p>
              <p className="mt-1 text-xl font-bold text-saffron-600">
                {formatINRShort(listing.price)}{listing.type === "rental" && "/mo"}
              </p>
              <p className="text-xs text-ink-700/60">{formatINR(listing.price)}</p>
            </Card>
            {listing.areaSqft && (
              <Card className="!p-4 text-center">
                <p className="text-xs uppercase tracking-wide text-ink-700/60">{t("common.area")}</p>
                <p className="mt-1 text-lg font-bold text-ink-800">{listing.areaSqft.toLocaleString("en-IN")} sq.ft</p>
              </Card>
            )}
            <Card className="!p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-ink-700/60">{t("common.locality")}</p>
              <p className="mt-1 text-lg font-bold text-ink-800">{listing.locality}</p>
            </Card>
          </div>

          <p className="mt-6 leading-relaxed text-ink-800">{description}</p>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Card data-track-section="listing-cta">
            <p className="font-display text-lg font-bold text-ink-800">{site.name}</p>
            <p className="mt-1 text-sm text-ink-700/70">{t("property.sub")}</p>
            <div className="mt-4 grid gap-3">
              <AnchorButton href={wa(waMsg)} target="_blank" rel="noopener noreferrer" data-track-cta={`wa-listing-${listing.slug}`}>
                <WhatsAppIcon /> {t("common.whatsapp")}
              </AnchorButton>
              <AnchorButton href={`tel:+${site.phone}`} variant="ink" data-track-cta={`call-listing-${listing.slug}`}>
                <Icon name="phone" className="h-4 w-4" /> {t("common.call")}
              </AnchorButton>
            </div>
          </Card>
          <Card data-track-section="visit-booking">
            <p className="mb-4 font-display text-lg font-bold text-ink-800">{t("property.visitTitle")}</p>
            <InquiryForm
              kind="property"
              listingId={listing.id}
              meta={{ listing: listing.slug, intent: "site-visit" }}
              ctaLabel={t("property.visitCta")}
            >
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-ink-800">{t("property.visitDay")}</span>
                <select
                  name="visitDay"
                  defaultValue="tomorrow"
                  className="w-full rounded-xl border border-ink-800/20 bg-white px-4 py-2.5 outline-none focus:border-gold-500"
                >
                  {(["today", "tomorrow", "weekend", "call"] as const).map((d) => (
                    <option key={d} value={d}>
                      {t(`property.day_${d}`)}
                    </option>
                  ))}
                </select>
              </label>
            </InquiryForm>
          </Card>
        </aside>
      </Container>
    </section>
  );
}
