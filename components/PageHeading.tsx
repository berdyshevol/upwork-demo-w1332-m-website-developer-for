"use client";
import { useLang } from "./LangProvider";
import type { Dict } from "@/lib/i18n";
export function PageHeading({ title, intro }: { title: keyof Dict; intro: keyof Dict }) {
  const { t } = useLang();
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t[title]}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">{t[intro]}</p>
    </div>
  );
}
