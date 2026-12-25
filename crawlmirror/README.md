# CrawlMirror — AI-Crawler Blindness & Shopify "Sold Out" Leak X-Ray

Built to win **Hackmas by Context.dev** (ranked #1 out of 10 validated opportunities in [`../docs/HACKMAS_TOP_10_RESEARCH.md`](../docs/HACKMAS_TOP_10_RESEARCH.md)).

## What CrawlMirror Does

1. **Human Browser vs. Non-JS AI Bot Side-by-Side Diff:** Fetches any public URL twice — once as raw `OAI-SearchBot` (no JS/CSS) and once via **Context.dev** JS-rendered scraping — measuring the exact percentage of pricing, specs, and reviews invisible to ChatGPT Search, Perplexity, and Claude Search.
2. **Shopify Dawn `"Sold out"` Raw HTML Leak Detector:** Flags CSS-hidden `<span class="badge price__badge-sold-out">Sold out</span>` nodes that cause AI shopping bots to misclassify in-stock SKUs as out of stock.
3. **6-Bot `robots.txt` Matrix + `/llms.txt` + PDF Traps + JSON-LD Checks:** Separates live search crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) from model training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`).
4. **Auto-Generated Copy-Paste Fix Kit + `.zip` Export:** Generates tailored `snippets/price.liquid`, `robots.txt`, `/llms.txt`, Product/Offer JSON-LD, and a personalized **Smoking-Gun Cold Outreach Email**.
5. **Agency White-Label Studio (`/agency`):** Batch-scan up to 10 prospect domains, customize agency name/accent color/CTA, export clean print-to-PDF client teardowns, and enable **BYO Context.dev API Key** mode for `$0` COGS agency scaling.

## Tech Stack

- **Frontend:** Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4)
- **Backend & Real-Time DB:** Convex (`convex/schema.ts`, `convex/scans.ts`, `convex/workspaces.ts`, `convex/purchases.ts`, `convex/auditAction.ts`)
- **Authentication:** Better Auth via `@convex-dev/better-auth` (Email/Password + optional GitHub & Google OAuth)
- **Live Web Scraping & AI Answers:** `context.dev` SDK v3 (works out-of-the-box with Context.dev keyless scraping AND upgrades automatically when `CONTEXT_DEV_API_KEY` or a BYO key is supplied)
- **Payments:** Stripe Checkout one-time passes (`$79` Founder Fix Kit, `$249` Agency 25-Pack, `$499` Q1 Unlimited Pass) + signed Stripe webhook fulfillment into Convex

## 5-Minute Launch Guide (Hackmas Production Setup)

### 1. Install & Run Locally (Works Immediately!)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Live scanning works immediately via Context.dev's keyless web scrape tier, and local Stripe Demo Unlock lets you preview the full `.zip` Fix Kit and White-Label PDF export right away.

### 2. Connect Convex + Better Auth

```bash
npx convex dev
```

This initializes your Convex deployment and replaces `convex/_generated/*` with live deployment types. Then set your auth environment variables in Convex:

```bash
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set SITE_URL "http://localhost:3000"
npx convex env set CONTEXT_DEV_API_KEY "your_context_dev_key"
```

Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CONVEX_SITE_URL` from your Convex dashboard.

### 3. Connect Stripe & TrustMRR for Hackmas Net-Profit Verification

1. Create a **dedicated Stripe Product** for CrawlMirror (so TrustMRR tracks net revenue cleanly).
2. Add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and (optionally) `STRIPE_PRICE_FOUNDER_79`, `STRIPE_PRICE_AGENCY_249`, `STRIPE_PRICE_UNLIMITED_499` to `.env.local` / Vercel.
3. Point your Stripe webhook to `https://yourdomain.com/api/stripe/webhook` for `checkout.session.completed`.
4. Deploy to Vercel (`vercel --prod`), claim your `$40` Context.dev Hackmas credits, and submit your live URL + public TrustMRR link to [hackmas.dev](https://hackmas.dev).
