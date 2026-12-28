import { StaffTable, type StaffRow } from "@/components/StaffTable";
import { PageHeading } from "@/components/PageHeading";
import { priceQuote } from "@/lib/pricing";
import { readState } from "@/lib/store";
import { SEEDED_QUOTES } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function Staff() {
  const state = await readState();
  const approved = new Set(state.approved);
  const own: StaffRow[] = state.quotes.map((q) => {
    const r = priceQuote(q.input);
    return {
      ref: q.ref, createdAt: q.createdAt, input: q.input, own: true,
      exVat: r.kind === "priced" ? r.exVat : null,
      status: approved.has(q.ref) ? "approved" : "pending",
    };
  });
  const seeded: StaffRow[] = SEEDED_QUOTES.map((q) => {
    const r = priceQuote(q.input);
    return {
      ref: q.ref, createdAt: q.createdAt, input: q.input, own: false,
      exVat: r.kind === "priced" ? r.exVat : null,
      status: q.status === "approved" || approved.has(q.ref) ? "approved" : "pending",
    };
  });
  const rows = [...own.reverse(), ...seeded.reverse()];
  return (
    <>
      <PageHeading title="staffTitle" intro="staffIntro" />
      <StaffTable rows={rows} ownCount={own.length} />
    </>
  );
}
