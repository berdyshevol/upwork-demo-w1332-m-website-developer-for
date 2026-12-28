"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";

export function Header() {
  const { lang, t, setLang } = useLang();
  const path = usePathname();
  const nav = (href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 text-sm font-medium ${
        path === href ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-600 text-sm font-bold text-white">TL</span>
          <span>
            <span className="block font-semibold leading-tight">{t.brand}</span>
            <span className="block text-xs text-slate-500">{t.tagline}</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {nav("/", t.navQuote)}
          {nav("/staff", t.navStaff)}
          <div className="ml-3 flex rounded-md border border-slate-300 p-0.5" role="group" aria-label="Language">
            {(["nl", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                data-testid={`lang-${l}`}
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`rounded px-2 py-1 text-xs font-semibold uppercase ${
                  lang === l ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
