import type { QuoteInput } from "./pricing";

export interface SeedQuote { ref: string; input: QuoteInput; createdAt: string; status: "pending" | "approved" }

const base = { hours: 1, words: 0, certified: false, urgency: "standard" as const, email: "" };

export const SEEDED_QUOTES: SeedQuote[] = [
  { ref: "TL-1035", createdAt: "2026-12-18", status: "approved",
    input: { ...base, type: "interpreting", source: "nl", target: "ps", hours: 3, name: "Gemeente Utrecht — Wmo-loket" } },
  { ref: "TR-1036", createdAt: "2026-12-19", status: "approved",
    input: { ...base, type: "translation", source: "prs", target: "nl", words: 1200, certified: true, name: "Advocatenkantoor De Vries" } },
  { ref: "TL-1037", createdAt: "2026-12-21", status: "pending",
    input: { ...base, type: "interpreting", source: "nl", target: "ar", hours: 1.5, name: "Huisartsenpraktijk Lombok" } },
  { ref: "TR-1038", createdAt: "2026-12-22", status: "pending",
    input: { ...base, type: "translation", source: "nl", target: "en", words: 850, certified: true, urgency: "48h", name: "S. Hosseini" } },
  { ref: "TR-1039", createdAt: "2026-12-23", status: "pending",
    input: { ...base, type: "translation", source: "ti", target: "other", words: 400, name: "VluchtelingenWerk Midden-Nederland" } },
];
