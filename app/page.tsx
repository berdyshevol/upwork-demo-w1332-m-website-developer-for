import { QuoteForm } from "@/components/QuoteForm";
import { PageHeading } from "@/components/PageHeading";
import { DEFAULT_INPUT, normalizeInput } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const initial = Object.keys(sp).length ? normalizeInput(sp) : DEFAULT_INPUT;
  return (
    <>
      <PageHeading title="title" intro="intro" />
      <QuoteForm initial={initial} mode="start" />
    </>
  );
}
