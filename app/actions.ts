"use server";
import { revalidatePath } from "next/cache";
import { normalizeInput, priceQuote, type QuoteInput, type QuoteResult } from "@/lib/pricing";
import { readState, writeState } from "@/lib/store";
import { SEEDED_QUOTES } from "@/lib/seed";

/** Live estimate — all pricing happens on the server. */
export async function estimateQuote(raw: Partial<QuoteInput>): Promise<QuoteResult> {
  return priceQuote(normalizeInput(raw));
}

export async function submitQuote(raw: Partial<QuoteInput>): Promise<{ ref: string } | { error: string }> {
  const input = normalizeInput(raw);
  if (!input.name.trim() || !input.email.includes("@")) return { error: "contact" };
  const result = priceQuote(input);
  if (result.kind === "incomplete") return { error: "incomplete" };
  const state = await readState();
  const ref = `${input.type === "translation" ? "TR" : "TL"}-${state.nextRef}`;
  await writeState({
    ...state,
    quotes: [...state.quotes, { ref, input, createdAt: new Date().toISOString().slice(0, 10) }],
    nextRef: state.nextRef + 1,
  });
  revalidatePath("/staff");
  return { ref };
}

export async function approveQuote(ref: string): Promise<void> {
  const state = await readState();
  const exists = state.quotes.some((q) => q.ref === ref) || SEEDED_QUOTES.some((q) => q.ref === ref);
  if (!exists || state.approved.includes(ref)) return;
  await writeState({ ...state, approved: [...state.approved, ref] });
  revalidatePath("/staff");
}
