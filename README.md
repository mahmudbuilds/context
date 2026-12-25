# Hackmas by Context.dev — Research & #1 Winning Product (`CrawlMirror`)

This repository contains our full overnight multi-platform research for **Hackmas by Context.dev** (Dec 20, 2026 – Jan 20, 2027 · \$70,000 verified-profit prize pool) and the complete, production-ready web application for our **#1 ranked idea**.

## Repository Structure

```text
.
├── docs/
│   └── HACKMAS_TOP_10_RESEARCH.md   # Full overnight research report & Top 10 ranked ideas
└── crawlmirror/                     # #1 Pick: CrawlMirror (Next.js 16 + Convex + Better Auth + Context.dev + Stripe)
```

## Why `#1 CrawlMirror`?

- **Unsolved Pain (Dec 2026 Social Proof):**
  - Shopify Dawn themes print `"Sold out"` in the raw HTML of in-stock product pages, causing ChatGPT/AI shopping agents to skip them (`r/shopify`, Dec 20, 2026).
  - B2B & SaaS sites hide pricing/specs inside JS tabs, images, carousels, and downloadable PDFs that non-JS AI search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`) cannot read (`r/GEO_optimization`, Dec 16, 2026).
  - 84.9% of 93 audited SEO agencies scored 0% on live AI buyer queries (`r/GEO_optimization`, Dec 17, 2026), and founders are rejecting \$150–\$500/mo vanity GEO dashboards in favor of concrete, one-time technical fixes (`r/AgentsOfAI`, Dec 10, 2026).
- **Hackmas Profit Mechanics:** Priced for upfront one-time passes (**\$79 Founder Fix Kit** · **\$249 Agency 25-Client White-Label Pack** · **\$499 Q1 Unlimited Pass**) with **~96.5% gross margin** using Context.dev's Scrape, Map, Parse, Answers, and Brand APIs.
- **Tech Stack:**
  - **Frontend:** Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS)
  - **Backend & Real-Time DB:** Convex (`convex/`)
  - **Authentication:** Better Auth + `@convex-dev/better-auth` (Email/Password + Google & GitHub OAuth)
  - **Web Data Engine:** Context.dev (`POST /v1/web/scrape`, `GET /v1/web/urls`, `POST /v1/parse`, `POST /v1/web/answers`, `POST /v1/brand/retrieve`)
  - **Payments:** Stripe Checkout + Webhook fulfillment (separate Product IDs for clean TrustMRR & Hackmas profit verification)

## Quick Start

```bash
cd crawlmirror
npm install
cp .env.example .env.local
npm run dev
```

See [`crawlmirror/README.md`](./crawlmirror/README.md) for full Convex, Better Auth, Context.dev, and Stripe production deployment instructions.
