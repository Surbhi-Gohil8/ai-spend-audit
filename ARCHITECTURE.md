# Architecture

## Goals

- **Single deployable**: all logic in Next.js (App Router). No separate API server.  
- **Trust boundary**: deterministic rules own money math; LLM only narrates structured outcomes.  
- **Screenshot-grade UX**: landing and share surfaces optimized for clarity and shareability.

## High-level diagram

```mermaid
flowchart LR
  subgraph client [Browser]
    LP[Landing / Audit form]
    RC[Results client]
  end
  subgraph next [Next.js]
    SA[Server Actions]
    RSC[Server Components]
    OG[opengraph-image]
  end
  subgraph data [Data]
    M[(MongoDB)]
    MEM[Memory fallback]
  end
  subgraph external [External APIs]
    GQ[Groq]
    RS[Resend]
  end
  LP --> SA
  SA --> AE[Audit engine]
  AE --> M
  AE --> MEM
  RC --> SA
  SA --> GQ
  SA --> RS
  RSC --> M
  RSC --> MEM
  OG --> M
  OG --> MEM
```

## Modules

| Path | Responsibility |
| --- | --- |
| `src/lib/audit/engine.ts` | Rule-based audit: variance vs benchmark, enterprise/small-team heuristics, API spend signals, savings caps. |
| `src/lib/audit/pricing.ts` | Tool/plan catalog and `benchmarkMonthlyForLine`. |
| `src/lib/ai/groq-summary.ts` | Groq chat completion; ordered model list; **template fallback** on failure or missing key. |
| `src/lib/db/connect.ts` | Mongoose singleton for serverless-friendly reuse. |
| `src/lib/db/memory-audits.ts` | Dev-only in-process store when `MONGODB_URI` unset. |
| `src/lib/db/memory-share.ts` | In-memory public share payload for dev parity. |
| `src/actions/*.ts` | Server Actions: create audit, ensure AI summary, create share, submit lead. |
| `src/models/*.ts` | Mongoose schemas: `Audit`, `Lead`, `SharedReport`, `PricingRule`, `AnalyticsEvent`. |

## Collections (MongoDB)

- **Audit** — full `input` + `result`; optional `aiSummary`, `shareSlug`, `clientSessionId`.  
- **SharedReport** — `slug`, `auditId`, denormalized `publicPayload` (headline, savings, confidence, tool labels, top recommendations).  
- **Lead** — post-value email capture; `ipHash` for rate limiting; honeypot field stored for forensics.  
- **PricingRule** — optional DB overrides layered on code catalog (future).  
- **AnalyticsEvent** — lightweight product events (`audit_completed`, `share_created`, `lead_submitted`, …).

## Security & abuse

- Lead form **honeypot** (`website` hidden field): silent accept if filled.  
- **Rate limit**: Mongo-backed count of leads per `ipHash` per hour (skipped if DB unavailable).  
- **Shared reports**: intentionally omit free-text and granular PII; numeric snapshot only.

## Runtime notes

- **Next.js 16** is used in this repo (App Router). The product is compatible with the same patterns on Next 15.  
- **OG images** use `@vercel/og` pattern via `next/og` `ImageResponse`; share route loads slug from DB or memory.

## Extension points

1. **PricingRule** documents to override list prices without redeploying.  
2. **Webhook** to push audits into CRM from `submitLeadAction`.  
3. **Signed JWT** for anonymous “edit my audit” links if login stays off.
