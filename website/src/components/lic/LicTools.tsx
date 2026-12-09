"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { premiumEstimate, endowmentMaturityEstimate, humanLifeValue, formatINR } from "@/lib/calculators";
import { wa } from "@/lib/site";
import { AnchorButton, WhatsAppIcon } from "@/components/ui";
import { Icon } from "@/components/ui/icons";

const inputCls =
  "min-h-11 w-full rounded-xl border border-ink-800/20 bg-white px-4 py-2.5 text-base outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-300/50";
const rangeCls = "h-11 w-full cursor-pointer accent-saffron-500";

/* ── 3-question plan finder (the page supplies the section heading) ───── */
export function PlanQuiz() {
  const t = useTranslations("lic");
  const tc = useTranslations("common");
  const [age, setAge] = useState(30);
  const [goal, setGoal] = useState("protect");
  const [budget, setBudget] = useState(3000);
  const [done, setDone] = useState(false);

  // Plan names are LIC product names, so they stay in English in every language.
  const GOALS = [
    { id: "protect", label: t("goalProtect"), plan: "LIC Term Assurance (Jeevan Amar / Digi Term)", why: t("whyProtect") },
    { id: "save", label: t("goalSave"), plan: "LIC Jeevan Anand / Jeevan Labh", why: t("whySave") },
    { id: "child", label: t("goalChild"), plan: "LIC Jeevan Tarun / Child Money Back", why: t("whyChild") },
    { id: "pension", label: t("goalPension"), plan: "LIC Jeevan Umang / New Pension Plus", why: t("whyPension") },
  ];
  const chosen = GOALS.find((g) => g.id === goal)!;
  const waMsg = `${t("waQuiz")}${chosen.plan} (age ${age}, budget ₹${budget}/month)`;

  return (
    <div className="rounded-2xl border border-ink-800/10 bg-white p-5 shadow-sm sm:p-8">
      <div className="grid gap-6 md:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-ink-800">
            {t("age")}: <b className="text-gold-600">{age}</b>
          </span>
          <input
            type="range"
            min={18}
            max={65}
            value={age}
            onChange={(e) => { setAge(+e.target.value); setDone(false); }}
            className={rangeCls}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-ink-800">{t("goal")}</span>
          <select value={goal} onChange={(e) => { setGoal(e.target.value); setDone(false); }} className={inputCls}>
            {GOALS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-ink-800">
            {t("budgetMonthly")}: <b className="text-gold-600">₹{budget.toLocaleString("en-IN")}</b>
          </span>
          <input
            type="range"
            min={500}
            max={25000}
            step={500}
            value={budget}
            onChange={(e) => { setBudget(+e.target.value); setDone(false); }}
            className={rangeCls}
          />
        </label>
      </div>

      {/* aria-live so screen readers hear the suggestion when it replaces the button */}
      <div aria-live="polite">
        {!done ? (
          <button
            type="button"
            onClick={() => setDone(true)}
            data-track-cta="lic-quiz-submit"
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ink-800 px-6 py-3 text-sm font-semibold text-paper transition duration-150 hover:-translate-y-px hover:bg-ink-700 active:translate-y-px motion-reduce:transform-none sm:w-auto"
          >
            {t("quizShow")} <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        ) : (
          <div className="mt-6 rounded-2xl border border-gold-500/40 bg-gold-100/60 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{t("quizResult")}</p>
            <p className="mt-2 font-display text-xl font-bold text-ink-800 sm:text-2xl">{chosen.plan}</p>
            <p className="mt-2 text-ink-700">{chosen.why}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <AnchorButton href={wa(waMsg)} target="_blank" rel="noopener noreferrer" data-track-cta="lic-quiz-whatsapp">
                <WhatsAppIcon /> {t("quizCta")}
              </AnchorButton>
            </div>
            <p className="mt-3 text-xs text-ink-700/70">{tc("estimate")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Calculators ────────────────────────────────────────── */
export function LicCalculators() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <PremiumCalc />
      <MaturityCalc />
      <HlvCalc />
    </div>
  );
}

const calcBoxCls = "flex flex-col rounded-2xl border border-ink-800/10 bg-paper p-5 sm:p-6";

function CalcTitle({ icon, children }: { icon: "chartBar" | "sprout" | "calculator"; children: string }) {
  return (
    <h3 className="flex items-center gap-3 font-display text-lg font-bold text-ink-800">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saffron-100 text-saffron-600">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      {children}
    </h3>
  );
}

function PremiumCalc() {
  const t = useTranslations("lic");
  const tc = useTranslations("common");
  const [sum, setSum] = useState(1000000);
  const [age, setAge] = useState(30);
  const [term, setTerm] = useState(20);

  return (
    <div className={calcBoxCls} data-track-section="calc-premium">
      <CalcTitle icon="chartBar">{t("calcPremium")}</CalcTitle>
      <div className="mt-5 flex-1 space-y-3 text-sm">
        <NumField label={t("sumAssured")} value={sum} set={setSum} />
        <NumField label={t("age")} value={age} set={setAge} />
        <NumField label={t("term")} value={term} set={setTerm} />
      </div>
      <ResultBox label={t("estPremium")} value={formatINR(premiumEstimate(sum, age, term))} note={tc("estimate")} />
    </div>
  );
}

function MaturityCalc() {
  const t = useTranslations("lic");
  const tc = useTranslations("common");
  const [sum, setSum] = useState(1000000);
  const [term, setTerm] = useState(20);

  return (
    <div className={calcBoxCls} data-track-section="calc-maturity">
      <CalcTitle icon="sprout">{t("calcMaturity")}</CalcTitle>
      <div className="mt-5 flex-1 space-y-3 text-sm">
        <NumField label={t("sumAssured")} value={sum} set={setSum} />
        <NumField label={t("term")} value={term} set={setTerm} />
      </div>
      <ResultBox label={t("estMaturity")} value={formatINR(endowmentMaturityEstimate(sum, term))} note={tc("estimate")} />
    </div>
  );
}

function HlvCalc() {
  const t = useTranslations("lic");
  const tc = useTranslations("common");
  const [income, setIncome] = useState(500000);
  const [age, setAge] = useState(30);
  const [cover, setCover] = useState(0);

  return (
    <div className={calcBoxCls} data-track-section="calc-hlv">
      <CalcTitle icon="calculator">{t("calcHlv")}</CalcTitle>
      <div className="mt-5 flex-1 space-y-3 text-sm">
        <NumField label={t("annualIncome")} value={income} set={setIncome} />
        <NumField label={t("age")} value={age} set={setAge} />
        <NumField label={t("existingCover")} value={cover} set={setCover} />
      </div>
      <ResultBox label={t("recommendedCover")} value={formatINR(humanLifeValue(income, age, 60, cover))} note={tc("estimate")} />
    </div>
  );
}

function NumField({ label, value, set }: { label: string; value: number; set: (n: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block font-medium text-ink-800">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        min={0}
        onChange={(e) => set(Number(e.target.value) || 0)}
        className={inputCls}
      />
    </label>
  );
}

function ResultBox({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="mt-5 rounded-xl border-t-2 border-gold-500 bg-white p-4 text-center" aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-700/70">{label}</p>
      <p className="mt-1 text-2xl font-bold text-saffron-600">{value}</p>
      <p className="mt-1 text-xs text-ink-700/60">{note}</p>
    </div>
  );
}
