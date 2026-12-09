"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import { site, wa } from "@/lib/site";

/**
 * 64px contact bar fixed to the bottom of the screen on phones and tablets (spec row 6):
 * Call · WhatsApp · Properties. Replaces the old floating WhatsApp button.
 * globals.css pads <body> by 64px below lg so it never covers the footer.
 */
export function MobileActionBar() {
  const t = useTranslations();
  return (
    <nav
      aria-label={t("common.contactBar")}
      className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(64px+env(safe-area-inset-bottom))] grid-cols-3 border-t border-ink-800/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <a
        href={`tel:+${site.phone}`}
        data-track-cta="bar-call"
        className="flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-ink-800 active:bg-ink-50"
      >
        <Icon name="phone" className="h-5 w-5" />
        {t("common.call")}
      </a>
      <a
        href={wa(t("hero.waMessage"))}
        target="_blank"
        rel="noopener noreferrer"
        data-track-cta="bar-whatsapp"
        className="flex flex-col items-center justify-center gap-0.5 bg-saffron-500 text-xs font-semibold text-white active:bg-saffron-600"
      >
        <WhatsAppIcon className="h-5 w-5" />
        {t("common.whatsapp")}
      </a>
      <Link
        href="/property"
        data-track-cta="bar-property"
        className="flex flex-col items-center justify-center gap-0.5 text-xs font-semibold text-ink-800 active:bg-ink-50"
      >
        <Icon name="home" className="h-5 w-5" />
        {t("nav.property")}
      </Link>
    </nav>
  );
}
