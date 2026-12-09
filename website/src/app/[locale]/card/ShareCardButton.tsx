"use client";

import { site } from "@/lib/site";
import { Icon } from "@/components/ui/icons";

export function ShareCardButton({ label, copiedLabel }: { label: string; copiedLabel: string }) {
  async function share() {
    const url = `${location.origin}/card`;
    if (navigator.share) {
      await navigator.share({ title: site.name, text: site.tagline.en, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      alert(copiedLabel);
    }
  }
  return (
    <button
      type="button"
      onClick={share}
      data-track-cta="card-share"
      // Same look as the ui "light" button variant (outline on dark ground); kept local because it needs onClick.
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-paper/30 px-6 py-3 text-sm font-semibold text-paper transition duration-150 hover:-translate-y-px hover:border-gold-400 hover:text-gold-300 active:translate-y-px motion-reduce:transform-none"
    >
      <Icon name="share" className="h-4 w-4" /> {label}
    </button>
  );
}
