import { QuoteForm } from "@/components/QuoteForm";
import { PageHeading } from "@/components/PageHeading";
import { normalizeInput } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function Review({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const initial = normalizeInput(await searchParams);
  return (
    <>
      <PageHeading title="reviewTitle" intro="reviewIntro" />
      <QuoteForm initial={initial} mode="review" />
    </>
  );
}
