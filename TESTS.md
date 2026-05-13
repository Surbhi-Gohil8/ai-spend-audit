# Tests

## Commands

```bash
npm run test        # single run (CI)
npm run test:watch  # local TDD
```

## What is covered

| Suite | File | Intent |
| --- | --- | --- |
| Audit engine | `src/lib/audit/engine.test.ts` | Savings cap vs reported spend; “already optimized” honesty; API overspend heuristic for small teams. |
| Pricing | `src/lib/audit/pricing.test.ts` | Per-seat benchmarks; metered API passthrough behavior. |
| Groq fallback | `src/lib/ai/groq-summary.test.ts` | Template summary contains deterministic headline; missing API key forces template path. |

## Config

- **Vitest** uses `environment: "node"` and `vitest.config.ts` is **excluded** from the Next.js TypeScript program (see `tsconfig.json`).  
- Path alias `@/*` → `./src/*` matches Next.js.

## Gaps (acceptable for v1)

- No Playwright e2e yet—add when auth or payments land.  
- No Mongo integration tests in CI (would need Atlas or `mongodb-memory-server` and slower runs).
