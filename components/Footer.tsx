"use client";
import { useLang } from "./LangProvider";
export function Footer() {
  const { t } = useLang();
  return <footer className="mx-auto max-w-6xl px-4 py-8 text-xs text-slate-500">{t.footer}</footer>;
}
