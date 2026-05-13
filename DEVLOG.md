# Devlog

## Session intent

Ship a **Product Hunt–credible** AI spend audit surface for Credex: premium landing, deterministic audit engine, Groq narrative layer, shareable reports with OG, and lead capture after delivery.

## Key decisions

1. **No AI in the ledger** — Groq receives a JSON digest of precomputed results; it must not invent new dollar amounts. Template fallback keeps UX alive when keys fail.  
2. **Mongo as source of truth** — In-memory fallbacks exist only so `npm run dev` works before Atlas is wired; production should always set `MONGODB_URI`.  
3. **Savings cap** — Engine caps total modeled savings as a fraction of reported spend to avoid “fantasy ROI” that destroys trust.  
4. **Explicit “already optimized” path** — Low variance + low savings triggers honest copy instead of manufactured wins.  
5. **TypeScript + Next build** — `vitest.config.ts` excluded from `tsconfig.json` `include` so `next build` does not typecheck Vitest-only options.

## Tradeoffs

- **Benchmarks are directional** — Public list prices drift; we document assumptions in `PRICING_DATA.md` and allow `PricingRule` overrides later.  
- **Rate limiting** is per hashed IP, not per user (no accounts). Good enough for v1; add Turnstile if abused.  
- **Share slugs** are random, not SEO words—reduces guessing/enumeration.

## Follow-ups (not shipped)

- CSV export and “compare two audits” for finance reviews.  
- Optional Clerk/NextAuth when teams want private workspaces.  
- Background job queue for Groq if latency becomes an issue at scale.
