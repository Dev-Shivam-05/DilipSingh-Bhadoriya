"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icons";

/** Share a guide to WhatsApp (the distribution rail of Navsari) or copy the link. */
export function ShareGuide({
  title,
  url,
  shareLabel,
  copyLabel,
  copiedLabel,
}: {
  title: string;
  url: string;
  shareLabel: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const waShare = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a
        href={waShare}
        target="_blank"
        rel="noopener noreferrer"
        data-track-cta="guide-share-whatsapp"
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition duration-150 hover:-translate-y-px active:translate-y-px motion-reduce:transform-none"
      >
        <Icon name="share" className="h-4 w-4" /> {shareLabel}
      </a>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        data-track-cta="guide-copy-link"
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink-800/25 px-6 py-3 text-sm font-semibold text-ink-800 transition duration-150 hover:-translate-y-px hover:border-gold-500 hover:text-gold-600 active:translate-y-px motion-reduce:transform-none"
      >
        <Icon name={copied ? "check" : "clipboardList"} className="h-4 w-4" />
        <span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
      </button>
    </div>
  );
}
