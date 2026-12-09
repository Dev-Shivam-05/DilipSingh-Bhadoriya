"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/** docTypes: value is the guide slug the API stores; label is the guide title in the reader's language. */
export function SevaRequestForm({ docTypes }: { docTypes: { value: string; label: string }[] }) {
  const t = useTranslations();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [token, setToken] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/seva", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone: fd.get("phone"),
          docType: fd.get("docType"),
          details: fd.get("details"),
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setToken(data.token);
    } catch {
      setState("error");
    }
  }

  if (token) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center" data-track-section="seva-token" aria-live="polite">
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
      <label className="block">
        <span className={labelCls}>{t("documents.docType")}</span>
        <select name="docType" required className={inputCls}>
          {docTypes.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelCls}>{t("documents.details")}</span>
        <textarea name="details" rows={3} maxLength={800} className={inputCls} />
      </label>
      <button
        type="submit"
        disabled={state === "busy"}
        data-track-cta="seva-request-submit"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-saffron-500 px-6 py-3 font-semibold text-white shadow-lg shadow-saffron-500/25 transition duration-150 hover:-translate-y-px hover:bg-saffron-600 active:translate-y-px disabled:opacity-60 motion-reduce:transform-none sm:w-auto"
      >
        {state === "busy" ? t("common.submitting") : t("common.submit")}
      </button>
      {state === "error" && <p className="text-sm text-red-600" role="alert">{t("common.error")}</p>}
    </form>
  );
}
