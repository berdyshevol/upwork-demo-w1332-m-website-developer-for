"use client";
import { useState, useTransition } from "react";
import { approveQuote } from "@/app/actions";
import { formatEur } from "@/lib/i18n";
import { languageName } from "@/lib/languages";
import type { QuoteInput } from "@/lib/pricing";
import { useLang } from "./LangProvider";

export interface StaffRow {
  ref: string;
  createdAt: string;
  input: QuoteInput;
  own: boolean;
  exVat: number | null;
  status: "pending" | "approved";
}

export function StaffTable({ rows, ownCount }: { rows: StaffRow[]; ownCount: number }) {
  const { t, lang } = useLang();
  const [saving, start] = useTransition();
  const [savingRef, setSavingRef] = useState<string | null>(null);
  // Status flips only once the server action has persisted it to the cookie
  // and returned the re-rendered rows — never before.
  const optimistic = rows;
  const pendingCount = optimistic.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">{t.yours}: <b>{ownCount}</b></span>
        <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">{t.pending}: <b>{pendingCount}</b></span>
        {ownCount === 0 && <span className="px-1 py-1 text-slate-500">{t.emptyOwn}</span>}
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {[t.colRef, t.colDate, t.colClient, t.colType, t.colPair, t.colDetail, t.colAmount, t.colStatus, t.colAction].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {optimistic.map((r) => (
              <tr key={r.ref} data-testid={`quote-${r.ref}`} className={r.own ? "bg-teal-50/40" : ""}>
                <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold">
                  {r.ref}
                  <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-sans font-medium uppercase ${r.own ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-500"}`}>
                    {r.own ? t.yours : t.seeded}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">{r.createdAt}</td>
                <td className="px-4 py-3">{r.input.name}</td>
                <td className="whitespace-nowrap px-4 py-3">{r.input.type === "interpreting" ? t.interpreting : t.translation}</td>
                <td className="whitespace-nowrap px-4 py-3">{languageName(r.input.source, lang)} → {languageName(r.input.target, lang)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {r.input.type === "interpreting"
                    ? `${r.input.hours} ${t.hoursShort}`
                    : `${r.input.words} ${t.wordsShort}${r.input.certified ? `, ${t.certifiedShort}` : ""}${r.input.urgency !== "standard" ? `, ${r.input.urgency}` : ""}`}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold">
                  {r.exVat === null ? <span className="text-amber-700">{t.onRequest}</span> : formatEur(r.exVat, lang)}
                </td>
                <td className="px-4 py-3">
                  <span data-testid="status" className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {r.status === "approved" ? t.approved : t.pending}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {r.status === "pending" && (
                    <button
                      type="button"
                      disabled={saving}
                      aria-busy={saving && savingRef === r.ref}
                      onClick={() => { setSavingRef(r.ref); start(async () => { await approveQuote(r.ref); }); }}
                      className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
                    >
                      {saving && savingRef === r.ref ? "…" : t.approve}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
