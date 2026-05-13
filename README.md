# Credex — AI Spend Audit

Production-style Next.js app for **Credex**: a founder-focused “Mint for AI infrastructure” experience. Users model their AI stack (tools, plans, seats, spend), run a **deterministic audit engine**, see savings and recommendations, optionally get a **Groq-powered executive summary** (with template fallback), **share public reports** with OG images, and **capture leads** after value delivery (MongoDB + Resend).

## Stack

- **Next.js** (App Router) + TypeScript + Tailwind CSS v4  
- **shadcn-style** Radix primitives (`src/components/ui`)  
- **Framer Motion** (marketing + results polish)  
- **MongoDB Atlas** + **Mongoose** (audits, leads, shared reports, pricing overrides, analytics)  
- **Groq** (`groq-sdk`) — narrative summary only  
- **Resend** — lead confirmation email  
- **React Hook Form** + **Zod**  
- **Vitest** — audit engine, pricing, Groq fallback tests  
- **GitHub Actions** — `.github/workflows/ci.yml`

## Quick start

```bash
cp .env.example .env.local
# Set MONGODB_URI at minimum for persisted audits, shares, and leads.
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without `MONGODB_URI`, audits still run using an **in-memory dev fallback** (single process; not for production).

## Scripts

| Command        | Description                |
| -------------- | -------------------------- |
| `npm run dev`  | Development server         |
| `npm run build`| Production build           |
| `npm run start`| Start production server    |
| `npm run lint` | ESLint on `src/`           |
| `npm run test` | Vitest (unit tests)        |

## Environment

See [`.env.example`](./.env.example). Important variables:

- **`MONGODB_URI`** — Atlas connection string (recommended for production).  
- **`NEXT_PUBLIC_APP_URL`** — Canonical URL for OG, emails, share links.  
- **`GROQ_API_KEY`** — Optional; summaries fall back to a deterministic template.  
- **`RESEND_API_KEY`** + **`RESEND_FROM_EMAIL`** — Optional; required to send lead emails.

## Deploy (Vercel)

1. Create a MongoDB Atlas cluster and database user; allow Vercel IP or `0.0.0.0/0` for serverless (tighten later).  
2. Set env vars in Vercel project settings.  
3. Deploy; verify `/audit` → results → share link and OG preview.

## Product flow

1. **Landing** (`/`) — editorial hero, social proof, FAQ.  
2. **Audit** (`/audit`) — multi-line stack form → server action runs engine → persist → redirect to results.  
3. **Results** (`/results/[id]`) — savings hero, recommendations, AI summary, export JSON, share, lead form (honeypot + rate limit).  
4. **Share** (`/share/[slug]`) — stripped public snapshot + `opengraph-image.tsx` for Twitter/OG.

## Documentation

| Doc | Purpose |
| --- | --- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System design, boundaries, data flow |
| [PRICING_DATA.md](./PRICING_DATA.md) | Benchmark assumptions and sources |
| [TESTS.md](./TESTS.md) | Testing strategy and commands |
| [PROMPTS.md](./PROMPTS.md) | Groq system/user prompt contract |
| [DEVLOG.md](./DEVLOG.md) | Build log and tradeoffs |
| [REFLECTION.md](./REFLECTION.md) | Product/engineering reflection |
| [GTM.md](./GTM.md) | Go-to-market notes |
| [ECONOMICS.md](./ECONOMICS.md) | Unit economics framing |
| [USER_INTERVIEWS.md](./USER_INTERVIEWS.md) | Synthetic-but-realistic interview synthesis |
| [LANDING_COPY.md](./LANDING_COPY.md) | Landing narrative source |
| [METRICS.md](./METRICS.md) | North-star and funnel metrics |

## License

Private / Credex simulation — adjust as needed for your org.
