"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/components/ui/icons";

const CATEGORIES: { key: string; icon: IconName }[] = [
  { key: "streetlight", icon: "lightbulb" },
  { key: "drainage", icon: "waves" },
  { key: "road", icon: "road" },
  { key: "water", icon: "droplet" },
  { key: "garbage", icon: "trash" },
  { key: "other", icon: "clipboardList" },
];

export function CivicIssueForm() {
  const t = useTranslations();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [token, setToken] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/civic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone: fd.get("phone"),
          category: fd.get("category"),
          area: fd.get("area"),
          details: fd.get("details"),
        }),
      });
      if (!res.ok) throw new Error();
      setToken((await res.json()).token);
    } catch {
      setState("error");
    }
  }

  if (token) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center" aria-live="polite">
        <p className="text-sm font-medium text-emerald-800">{t("documents.yourToken")}</p>
        <p className="mt-2 font-mono text-3xl font-bold tracking-wider text-emerald-700">{token}</p>
        <p className="mt-3 text-sm text-emerald-800/80">{t("documents.keepToken")}</p>
      </div>
    );
  }

  // text-base (16px) stops iOS Safari zooming into the field on focus
  const inputCls =
    "min-h-11 w-full rounded-xl border border-ink-800/20 bg-white px-4 py-2.5 text-base outline-none transition focus:border-gold-500 focus:shadow-seal";
  const labelCls = "mb-1.5 block text-sm font-semibold text-ink-800";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Category as large tap targets instead of a dropdown: one tap on a phone, icon + word */}
      <fieldset>
        <legend className={labelCls}>{t("corporator.category")}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <label key={c.key} className="cursor-pointer">
              <input type="radio" name="category" value={c.key} required defaultChecked={i === 0} className="peer sr-only" />
              <span className="flex min-h-12 items-center gap-2.5 rounded-xl border border-ink-800/15 bg-white px-3 text-sm font-semibold text-ink-800 transition peer-checked:border-ink-800 peer-checked:bg-ink-800 peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-gold-500 hover:border-gold-500">
                <Icon name={c.icon} className="h-5 w-5 shrink-0" />
                {t(`corporator.cat.${c.key}` as never)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className={labelCls}>{t("corporator.areaLabel")}</span>
        <input required name="area" maxLength={120} className={inputCls} />
      </label>
      <label className="block">
        <span className={labelCls}>{t("corporator.describe")}</span>
        <textarea required name="details" rows={3} maxLength={800} className={inputCls} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>{t("common.name")}</span>
          <input required name="name" maxLength={80} autoComplete="name" className={inputCls} />
        </label>
        <label className="block">
          <span className={labelCls}>{t("common.phone")}</span>
          <input required name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+ ]{10,15}" className={inputCls} />
        </label>
      </div>
      <button
        type="submit"
        disabled={state === "busy"}
        data-track-cta="civic-issue-submit"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-saffron-500 px-6 py-3 font-semibold text-white shadow-lg shadow-saffron-500/25 transition duration-150 hover:-translate-y-px hover:bg-saffron-600 active:translate-y-px disabled:opacity-60 motion-reduce:transform-none sm:w-auto"
      >
        {state === "busy" ? t("common.submitting") : t("common.submit")}
      </button>
      {state === "error" && <p className="text-sm text-red-600" role="alert">{t("common.error")}</p>}
    </form>
  );
}
