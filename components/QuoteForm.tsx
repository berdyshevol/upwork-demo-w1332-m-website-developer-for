"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { estimateQuote, submitQuote } from "@/app/actions";
import { ALL_LANGUAGES } from "@/lib/languages";
import { inputToParams, VAT_PCT, type QuoteInput, type QuoteResult, type Urgency } from "@/lib/pricing";
import { formatEur } from "@/lib/i18n";
import { useLang } from "./LangProvider";

interface FormState {
  type: QuoteInput["type"];
  source: string;
  target: string;
  hours: string;
  words: string;
  certified: boolean;
  urgency: Urgency;
  name: string;
  email: string;
  setting: "onsite" | "phone" | "video";
}

function toInput(f: FormState): QuoteInput {
  return {
    type: f.type, source: f.source, target: f.target,
    hours: Number(f.hours.replace(",", ".")) || 0,
    words: Number(f.words) || 0,
    certified: f.certified, urgency: f.urgency, name: f.name, email: f.email,
  };
}

const field = "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";
const labelCls = "block text-sm font-medium text-slate-700";

export function QuoteForm({ initial, mode }: { initial: QuoteInput; mode: "start" | "review" }) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [f, setF] = useState<FormState>({
    ...initial,
    hours: String(initial.hours),
    words: initial.words ? String(initial.words) : "",
    setting: "onsite",
  });
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [submitting, startSubmit] = useTransition();
  const seq = useRef(0);

  const input = toInput(f);
  const key = inputToParams(input);

  useEffect(() => {
    const my = ++seq.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const r = await estimateQuote(input);
        if (my === seq.current) setResult(r);
      } finally {
        if (my === seq.current) setLoading(false);
      }
    }, 120);
    // keep the shareable state in the URL
    window.history.replaceState(null, "", `${window.location.pathname}?${key}`);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setError(null);
    setF((p) => ({ ...p, [k]: v }));
  };

  const onSubmit = () => {
    if (!f.name.trim() || !f.email.includes("@")) {
      setError(t.contactMissing);
      return;
    }
    startSubmit(async () => {
      const r = await submitQuote(input);
      if ("ref" in r) setSubmitted(r.ref);
      else setError(r.error === "contact" ? t.contactMissing : t.incomplete);
    });
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-teal-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-teal-100 text-2xl text-teal-700">✓</div>
        <h2 className="text-xl font-semibold">{t.submittedTitle}</h2>
        <p className="mt-2 text-slate-600">{t.submittedBody}</p>
        <p data-testid="reference" className="mt-2 font-mono text-3xl font-bold tracking-wider text-teal-700">{submitted}</p>
        <p className="mt-4 text-sm text-slate-600">{t.submittedNext}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/staff" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">{t.openStaff}</Link>
          <Link href="/" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">{t.newQuote}</Link>
        </div>
      </div>
    );
  }

  const langOptions = ALL_LANGUAGES.map((l) => (
    <option key={l.code} value={l.code}>{l[lang]}</option>
  ));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === "start") router.push(`/review?${key}`);
          else onSubmit();
        }}
      >
        <fieldset>
          <legend className={labelCls}>{t.typeLabel}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3" role="tablist">
            {(["interpreting", "translation"] as const).map((ty) => (
              <button
                key={ty}
                type="button"
                role="tab"
                aria-selected={f.type === ty}
                data-testid={`type-${ty}`}
                onClick={() => set("type", ty)}
                className={`rounded-lg border p-3 text-left transition ${
                  f.type === ty ? "border-teal-600 bg-teal-50 ring-2 ring-teal-600/20" : "border-slate-300 hover:border-slate-400"
                }`}
              >
                <span className="block font-semibold">{ty === "interpreting" ? t.interpreting : t.translation}</span>
                <span className="block text-xs text-slate-500">{ty === "interpreting" ? t.interpretingHint : t.translationHint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <label htmlFor="source" className={labelCls}>{t.source}</label>
            <select id="source" className={field} value={f.source} onChange={(e) => set("source", e.target.value)}>{langOptions}</select>
          </div>
          <button
            type="button"
            title={t.swap}
            aria-label={t.swap}
            onClick={() => setF((p) => ({ ...p, source: p.target, target: p.source }))}
            className="mb-0.5 rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
          >
            ⇄
          </button>
          <div>
            <label htmlFor="target" className={labelCls}>{t.target}</label>
            <select id="target" className={field} value={f.target} onChange={(e) => set("target", e.target.value)}>{langOptions}</select>
          </div>
        </div>

        {f.type === "interpreting" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="hours" className={labelCls}>{t.hours}</label>
              <input id="hours" type="number" min={0.5} max={24} step={0.5} className={field} value={f.hours}
                onChange={(e) => set("hours", e.target.value)} />
            </div>
            <div>
              <label htmlFor="setting" className={labelCls}>{t.setting}</label>
              <select id="setting" className={field} value={f.setting} onChange={(e) => set("setting", e.target.value as FormState["setting"])}>
                <option value="onsite">{t.onsite}</option>
                <option value="phone">{t.phone}</option>
                <option value="video">{t.video}</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="words" className={labelCls}>{t.words}</label>
                <input id="words" type="number" min={1} step={1} inputMode="numeric" className={field} value={f.words}
                  placeholder="500" onChange={(e) => set("words", e.target.value)} />
              </div>
              <div>
                <label htmlFor="urgency" className={labelCls}>{t.delivery}</label>
                <select id="urgency" className={field} value={f.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
                  <option value="standard">{t.urgStandard}</option>
                  <option value="48h">{t.urg48}</option>
                  <option value="24h">{t.urg24}</option>
                </select>
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-teal-600" checked={f.certified}
                onChange={(e) => set("certified", e.target.checked)} aria-label={t.certified} />
              <span>
                <span className="block text-sm font-medium">{t.certified}</span>
                <span className="block text-xs text-slate-500">{t.certifiedHint}</span>
              </span>
            </label>
          </div>
        )}

        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="sr-only">{t.contact}</legend>
          <p className="mb-3 text-sm font-semibold text-slate-800">{t.contact}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelCls}>{t.name}</label>
              <input id="name" className={field} value={f.name} autoComplete="name" onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <label htmlFor="email" className={labelCls}>{t.email}</label>
              <input id="email" type="email" className={field} value={f.email} autoComplete="email" onChange={(e) => set("email", e.target.value)} />
            </div>
          </div>
        </fieldset>

        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          {mode === "start" ? (
            <button type="submit" className="rounded-md bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
              {t.review}
            </button>
          ) : (
            <>
              <button type="submit" disabled={submitting} className="rounded-md bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
                {submitting ? t.submitting : t.submit}
              </button>
              <Link href={`/?${key}`} className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline">{t.back}</Link>
            </>
          )}
        </div>
      </form>

      <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6" aria-live="polite">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{t.estimate}</h2>
        <div className={`mt-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {!result ? (
            <p className="text-sm text-slate-500">{t.calculating}</p>
          ) : result.kind === "route" ? (
            <div data-testid="route-to-staff" className="rounded-lg border border-amber-300 bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">{t.routeToStaff}</p>
              <p className="mt-1 text-sm text-amber-800">
                {result.reason === "other" ? t.reasonOther : result.reason === "same" ? t.reasonSame : t.reasonNoDutch}
              </p>
            </div>
          ) : result.kind === "incomplete" ? (
            <p data-testid="incomplete" className="text-sm text-slate-500">{t.incomplete}</p>
          ) : (
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">{t.rate}</dt>
                <dd data-testid="rate">{formatEur(result.unitRate, lang)} / {result.unit === "hour" ? t.perHour : t.perWord}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">{t.quantity}</dt>
                <dd>{result.quantity.toLocaleString(lang === "nl" ? "nl-NL" : "en-IE")} {result.unit === "hour" ? t.hoursShort : t.wordsShort}</dd>
              </div>
              {result.surchargePct > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">{t.surcharge}</dt>
                  <dd>+{result.surchargePct}%</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
                <dt>{t.exVat}</dt>
                <dd data-testid="ex-vat">{formatEur(result.exVat, lang)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">{t.vat} ({VAT_PCT}%)</dt>
                <dd data-testid="vat">{formatEur(result.vat, lang)}</dd>
              </div>
              <div className="flex justify-between rounded-md bg-slate-900 px-3 py-2 text-base font-bold text-white">
                <dt>{t.incVat}</dt>
                <dd data-testid="inc-vat">{formatEur(result.incVat, lang)}</dd>
              </div>
            </dl>
          )}
        </div>
        <p className="mt-4 text-xs text-slate-500">{t.serverNote}</p>
      </aside>
    </div>
  );
}
