import rules from "./pricing-rules.json";
import { LANGUAGES } from "./languages";

export type RequestType = "interpreting" | "translation";
export type Urgency = "standard" | "48h" | "24h";

export interface QuoteInput {
  type: RequestType;
  source: string;
  target: string;
  hours: number;
  words: number;
  certified: boolean;
  urgency: Urgency;
  name: string;
  email: string;
}

export type RouteReason = "other" | "same" | "noDutch";

export type QuoteResult =
  | {
      kind: "priced";
      unitRate: number;
      unit: "hour" | "word";
      quantity: number;
      surchargePct: number;
      exVat: number;
      vat: number;
      incVat: number;
      rule: string;
    }
  | { kind: "route"; reason: RouteReason }
  | { kind: "incomplete" };

export const DEFAULT_INPUT: QuoteInput = {
  type: "translation",
  source: "nl",
  target: "en",
  hours: 1,
  words: 0,
  certified: false,
  urgency: "standard",
  name: "",
  email: "",
};

const KNOWN = new Set(LANGUAGES.map((l) => l.code));
const round2 = (n: number) => Math.round(n * 100) / 100;

function num(v: unknown, fallback: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(n, max);
}

/** Coerce anything (URL params, cookie JSON, action args) into a valid input. */
export function normalizeInput(raw: Partial<Record<keyof QuoteInput, unknown>>): QuoteInput {
  const type: RequestType = raw.type === "interpreting" ? "interpreting" : "translation";
  const lang = (v: unknown, d: string) => {
    const s = String(v ?? "");
    return KNOWN.has(s) || s === "other" ? s : d;
  };
  const urg = String(raw.urgency ?? "");
  return {
    type,
    source: lang(raw.source, DEFAULT_INPUT.source),
    target: lang(raw.target, DEFAULT_INPUT.target),
    hours: num(raw.hours, DEFAULT_INPUT.hours, 24),
    words: Math.floor(num(raw.words, 0, 1_000_000)),
    certified: raw.certified === true || raw.certified === "true" || raw.certified === "1",
    urgency: urg === "48h" || urg === "24h" ? urg : "standard",
    name: String(raw.name ?? "").slice(0, 80),
    email: String(raw.email ?? "").slice(0, 120),
  };
}

/** Pricing engine. Pure; only ever invoked from server code. */
export function priceQuote(input: QuoteInput): QuoteResult {
  const { source, target } = input;
  if (source === "other" || target === "other") return { kind: "route", reason: "other" };
  if (source === target) return { kind: "route", reason: "same" };
  if (source !== "nl" && target !== "nl") return { kind: "route", reason: "noDutch" };
  const partner = source === "nl" ? target : source;

  if (input.type === "interpreting") {
    if (!(input.hours > 0)) return { kind: "incomplete" };
    const r = rules.interpreting;
    const discounted = r.discountedPartners.includes(partner);
    const rate = discounted ? r.discountedRate : r.standardRate;
    const exVat = round2(rate * input.hours);
    const vat = round2(exVat * rules.vatRate);
    return {
      kind: "priced", unitRate: rate, unit: "hour", quantity: input.hours, surchargePct: 0,
      exVat, vat, incVat: round2(exVat + vat),
      rule: discounted ? "interp-discounted" : "interp-standard",
    };
  }

  if (!(input.words > 0)) return { kind: "incomplete" };
  const t = rules.translation;
  const discounted = input.certified && t.certifiedDiscountedPartners.includes(partner);
  const rate = discounted ? t.certifiedDiscountedRate : t.standardRate;
  const surcharge = t.urgency[input.urgency];
  const exVat = round2(rate * input.words * (1 + surcharge));
  const vat = round2(exVat * rules.vatRate);
  return {
    kind: "priced", unitRate: rate, unit: "word", quantity: input.words, surchargePct: surcharge * 100,
    exVat, vat, incVat: round2(exVat + vat),
    rule: discounted ? "trans-certified" : "trans-standard",
  };
}

export const VAT_PCT = rules.vatRate * 100;

export function inputToParams(i: QuoteInput): string {
  const p = new URLSearchParams({
    type: i.type, source: i.source, target: i.target, hours: String(i.hours), words: String(i.words),
    certified: i.certified ? "1" : "0", urgency: i.urgency, name: i.name, email: i.email,
  });
  return p.toString();
}
