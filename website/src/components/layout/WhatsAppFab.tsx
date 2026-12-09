"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { wa } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui";

/** Floating WhatsApp button — pops in after the first scroll, pulses gently. */
export function WhatsAppFab() {
  const t = useTranslations("hero");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 240);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={wa(t("waMessage"))}
      target="_blank"
      rel="noopener noreferrer"
      data-track-cta="whatsapp-fab"
      aria-label="WhatsApp"
      className={`fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/25 transition-all duration-500 hover:scale-110 ${
        shown ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-20 scale-50 opacity-0"
      }`}
    >
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-20 motion-reduce:hidden" aria-hidden />
      <WhatsAppIcon className="relative h-7 w-7" />
    </a>
  );
}
