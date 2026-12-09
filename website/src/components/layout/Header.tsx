"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SealLockup } from "@/components/brand/Seal";
import { WhatsAppIcon } from "@/components/ui";
import { routing } from "@/i18n/routing";
import { site, wa } from "@/lib/site";

const NAV = [
  { href: "/property", key: "property" },
  { href: "/lic", key: "lic" },
  { href: "/documents", key: "documents" },
  { href: "/corporator", key: "corporator" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

const LOCALE_LABEL: Record<string, string> = { gu: "ગુજરાતી", hi: "हिन्दी", en: "English" };
const LOCALE_SHORT: Record<string, string> = { gu: "ગુ", hi: "हि", en: "EN" };

/**
 * Sticky 64px header. Desktop: links + language + one WhatsApp button.
 * Phones: language + a menu button that opens a full-screen menu (calls and WhatsApp live in the
 * bottom contact bar, so the header stays light).
 */
export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll behind the full-screen menu; Escape closes it.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-gold-400 px-4 py-2 font-semibold text-ink-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        {t("common.skip")}
      </a>
      <header
        className={`sticky top-0 z-50 border-b bg-paper/95 backdrop-blur transition-shadow ${
          scrolled ? "border-ink-800/10 shadow-[0_6px_24px_-12px_rgb(14_42_71/0.25)]" : "border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label={site.name} onClick={() => setOpen(false)} className="shrink-0">
            <SealLockup compact />
          </Link>

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`link-draw py-1 text-sm font-semibold transition-colors ${
                  isActive(item.href) ? "text-gold-600" : "text-ink-800 hover:text-gold-600"
                }`}
              >
                {t(`nav.${item.key}`)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LocaleSwitcher current={locale} pathname={pathname} />
            <a
              href={wa(t("hero.waMessage"))}
              target="_blank"
              rel="noopener noreferrer"
              data-track-cta="header-whatsapp"
              className="hidden min-h-11 items-center gap-2 rounded-full bg-saffron-500 px-5 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-saffron-600 active:translate-y-px lg:inline-flex"
            >
              <WhatsAppIcon className="h-4 w-4" /> {t("common.whatsapp")}
            </a>
            <button
              type="button"
              aria-label={open ? t("common.closeMenu") : t("common.openMenu")}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full border border-ink-800/15 xl:hidden"
            >
              <span className={`h-0.5 w-5 bg-ink-800 transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`h-0.5 w-5 bg-ink-800 transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-5 bg-ink-800 transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-paper px-4 pb-24 pt-4 xl:hidden"
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex min-h-14 items-center border-b border-ink-800/10 font-display text-2xl font-bold text-ink-800"
          >
            {t("nav.home")}
          </Link>
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`flex min-h-14 items-center border-b border-ink-800/10 font-display text-2xl font-bold ${
                isActive(item.href) ? "text-gold-600" : "text-ink-800"
              }`}
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
          <Link
            href="/card"
            onClick={() => setOpen(false)}
            className="flex min-h-14 items-center font-display text-2xl font-bold text-ink-800"
          >
            {t("nav.card")}
          </Link>
          <div className="mt-6 flex gap-2">
            {routing.locales.map((l) => (
              <Link
                key={l}
                href={pathname}
                locale={l}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-full border text-sm font-semibold ${
                  l === locale ? "border-ink-800 bg-ink-800 text-paper" : "border-ink-800/20 text-ink-800"
                }`}
              >
                {LOCALE_LABEL[l]}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}

function LocaleSwitcher({ current, pathname }: { current: string; pathname: string }) {
  return (
    <div className="hidden items-center rounded-full border border-ink-800/15 p-0.5 text-xs sm:flex" role="group" aria-label="Language">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          aria-current={l === current ? "true" : undefined}
          lang={l}
          className={`flex min-h-10 min-w-10 items-center justify-center rounded-full px-2 font-semibold transition-colors ${
            l === current ? "bg-ink-800 text-paper" : "text-ink-700 hover:text-gold-600"
          }`}
        >
          <span className="sm:hidden">{LOCALE_SHORT[l]}</span>
          <span className="hidden sm:inline">{LOCALE_LABEL[l]}</span>
        </Link>
      ))}
    </div>
  );
}
