import { cookies } from "next/headers";
import { normalizeInput, type QuoteInput } from "./pricing";

// ADR 0001: visitor-written state rides in a cookie, never in server memory.
const COOKIE = "translingo-demo";
const MAX_OWN = 10;

export interface StoredQuote {
  ref: string;
  input: QuoteInput;
  createdAt: string;
}

export interface DemoState {
  quotes: StoredQuote[];
  approved: string[]; // refs (seeded or own) this visitor approved
  nextRef: number;
}

const EMPTY: DemoState = { quotes: [], approved: [], nextRef: 1042 };

export async function readState(): Promise<DemoState> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return { ...EMPTY };
  try {
    const p = JSON.parse(decodeURIComponent(raw)) as Partial<DemoState>;
    return {
      quotes: Array.isArray(p.quotes)
        ? p.quotes
            .filter((q) => q && typeof q.ref === "string")
            .map((q) => ({ ref: q.ref, createdAt: String(q.createdAt ?? ""), input: normalizeInput(q.input ?? {}) }))
        : [],
      approved: Array.isArray(p.approved) ? p.approved.filter((x) => typeof x === "string") : [],
      nextRef: typeof p.nextRef === "number" && p.nextRef >= 1042 ? Math.floor(p.nextRef) : EMPTY.nextRef,
    };
  } catch {
    return { ...EMPTY };
  }
}

/** Only from a server action / route handler. */
export async function writeState(next: DemoState): Promise<void> {
  const trimmed: DemoState = {
    quotes: next.quotes.slice(-MAX_OWN),
    approved: next.approved.slice(-40),
    nextRef: next.nextRef,
  };
  (await cookies()).set(COOKIE, encodeURIComponent(JSON.stringify(trimmed)), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
}
