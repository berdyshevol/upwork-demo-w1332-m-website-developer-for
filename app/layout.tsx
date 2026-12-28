import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { initialLang } from "@/lib/lang-server";

export const metadata: Metadata = {
  title: "Translingo Quote Engine — Demo",
  description: "Bilingual interpreting and translation quote calculator with staff review.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await initialLang();
  return (
    <html lang={lang}>
      <body>
        <LangProvider initial={lang}>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <Footer />
        </LangProvider>
      </body>
    </html>
  );
}
