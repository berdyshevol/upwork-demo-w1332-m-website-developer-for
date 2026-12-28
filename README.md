# Translingo Quote Engine — Demo

## Live demo

https://upwork-demo-w1332-m-website-developer-for.vercel.app


A working prototype of the Phase 1 core for a Dutch interpreting & translation agency: a bilingual (NL/EN) quote form backed by a server-side pricing engine, a review-then-submit flow with reference codes, and a read-only staff dashboard with an Approve action.

## What it demonstrates

- **Bilingual UI**: an NL/EN toggle in the header switches every label, the language names and the copy instantly, with no reload.
- **Two request types**: *Tolk* (interpreting) and *Vertalingen* (translation), each showing its own fields.
- **61 seeded languages + "Other"**, stored in `lib/languages.ts`.
- **Server-side pricing** (Next.js server actions, rules in `lib/pricing-rules.json`):
  - Interpreting: €90/hr for Dutch ↔ Dari/Farsi/Pashto/Urdu/Hindi, otherwise €95/hr, × hours.
  - Translation: €0.15/word for certified Dutch ↔ English/Urdu/Dari, otherwise €0.18/word; +50% for 48h delivery, +100% for 24h.
  - Totals excluding and including 21% VAT.
  - "Other", identical languages, or pairs without Dutch show **Route to staff — price on request** instead of a price.
- **Review → submit**: `/review` shows every input again so it can be edited, and submitting gives a reference such as `TR-1042`.
- **Staff dashboard** at `/staff`: seeded quotes plus your own, with an Approve button for each quote.

## State and persistence

This demo has no database. Submitted quotes and approvals are kept in an httpOnly cookie in **your own browser**. Nothing is held in server memory, so it works the same on any serverless instance. Prices are always recalculated on the server from the stored inputs. The quote currently being edited is also encoded in the URL, so the link can be shared. Each visitor sees their own requests plus the seeded ones.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm build          # production build
pnpm exec playwright install chromium
pnpm test           # Playwright acceptance tests (DEMO_TEST_PORT to change the port)
```
