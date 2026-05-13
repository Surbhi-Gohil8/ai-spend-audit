# Pricing data

## Philosophy

Benchmarks exist to make **relative** comparisons credible—seat math, tier jumps, and “enterprise for tiny teams” signals—not to litigate exact vendor invoices.

## Catalog location

Canonical definitions live in code: `src/lib/audit/pricing.ts` (`TOOL_CATALOG`).

## Representative assumptions (USD / month)

Figures are **rounded** and **illustrative**; check vendor sites before contractual decisions.

| Vendor | Plan examples | Model |
| --- | --- | --- |
| Cursor | Pro flat; Business per seat; Enterprise higher per seat | Flat or `pricePerSeatMonthly` |
| GitHub Copilot | Individual flat; Business; Enterprise per seat | Mixed |
| Claude / ChatGPT | Consumer pro flat; team per seat; enterprise higher | Mixed |
| OpenAI / Anthropic API | Pay-as-you-go | **Metered** — benchmark tracks reported spend; rules flag high spend vs team size |
| Gemini | Consumer tiers + API metered | Mixed |
| Windsurf / v0 | Pro flat; team per seat | Mixed |

## Overrides

Use Mongo **`PricingRule`** documents (see `src/models/PricingRule.ts`) to layer organization-specific contracted rates without redeploying—engine can be extended to read overrides first (hook documented in `ARCHITECTURE.md`).

## Change management

When vendors change list prices:

1. Update `TOOL_CATALOG` and this document’s narrative.  
2. Optionally insert `PricingRule` rows with `effectiveFrom` for historical audits.
