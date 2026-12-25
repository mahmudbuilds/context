import type { ScanReport } from "./types";

export const SAMPLE_SHOPIFY_DAWN_REPORT: ScanReport = {
  id: "sample_shopify_dawn",
  shareSlug: "nordicbrew-shopify-dawn-demo",
  targetUrl: "https://nordicbrew.example.com/products/precision-pour-over-kettle",
  domain: "nordicbrew.example.com",
  platform: "shopify",
  status: "completed",
  isUnlocked: false,
  aiReadabilityScore: 34,
  contentLossPercent: 61,
  humanWordCount: 1180,
  rawBotWordCount: 460,
  shopifySoldOutLeak: true,
  shopifySoldOutSnippets: [
    `<span class="badge price__badge-sold-out color-scheme-3">Sold out</span>`,
    `<span class="hidden" data-sold-out-message>Sold out — Notify me when back in stock</span>`,
  ],
  renderedMarkdownPreview: `# Precision Pour-Over Kettle — Matte Slate ($168.00)

**Status:** In Stock — Ships within 24 hours · Free US shipping over $100

## Why Baristas Switch to the Precision Series
- Variable PID temperature control (140°F–212°F) with ±1°F hold accuracy
- Counterbalanced gooseneck spout engineered for 18g–30g V60 & Chemex pours
- Food-grade 304 stainless steel interior with 0.9L capacity
- 3-Year Replacement Warranty included on all direct orders

## Technical Specifications (Rendered via JS Specs Tab)
- Wattage: 1200W quick-boil heating element
- Dimensions: 11.4" x 6.7" x 7.9" · Weight: 2.75 lbs
- Electrical: 120V AC, 60Hz (UL & NSF Certified)
- Wholesale / Cafe Pricing: $118/unit (MOQ 12)

## Verified Customer Reviews (4.9 ★ from 412 reviews)
"Heats in 95 seconds and holds 202°F rock steady for light-roast Ethiopian pours."`,
  rawBotTextPreview: `NordicBrew — Precision Pour-Over Kettle
$168.00
Sale
Sold out
Add to cart
Sold out — Notify me when back in stock
Skip to product information
Loading reviews...
Loading technical specifications...
Download full spec sheet & cafe wholesale guide (PDF)
© NordicBrew Co.`,
  robotsTxtFound: true,
  robotsRules: [
    {
      bot: "OAI-SearchBot",
      owner: "OpenAI (ChatGPT Search)",
      purpose: "live_search",
      status: "allowed",
      ruleMatched: "User-agent: * / Allow: /",
    },
    {
      bot: "PerplexityBot",
      owner: "Perplexity AI",
      purpose: "live_search",
      status: "blocked",
      ruleMatched: "Disallow: /",
    },
    {
      bot: "Claude-SearchBot",
      owner: "Anthropic (Claude Search)",
      purpose: "live_search",
      status: "unspecified",
    },
    {
      bot: "GPTBot",
      owner: "OpenAI (Model Training)",
      purpose: "training",
      status: "blocked",
      ruleMatched: "Disallow: /",
    },
    {
      bot: "ClaudeBot",
      owner: "Anthropic (Model Training)",
      purpose: "training",
      status: "blocked",
      ruleMatched: "Disallow: /",
    },
    {
      bot: "Google-Extended",
      owner: "Google (Gemini Training)",
      purpose: "training",
      status: "unspecified",
    },
  ],
  llmsTxtFound: false,
  pdfTraps: [
    {
      url: "https://nordicbrew.example.com/files/precision-kettle-specs-2026.pdf",
      label: "Download full spec sheet & cafe wholesale guide (PDF)",
      extractedSnippet: "Spec sheet & wholesale tier PDF hidden from lightweight non-PDF AI crawlers.",
    },
  ],
  schemaTypesFound: ["Organization", "WebSite"],
  findings: [
    {
      id: "shopify-sold-out-leak",
      category: "shopify_sold_out_leak",
      severity: "critical",
      title: 'Shopify Dawn "Sold out" Hidden HTML Leak Detected',
      summary:
        'Your product is IN STOCK for human shoppers, but Shopify Dawn outputs a CSS-hidden `<span class="badge price__badge-sold-out">Sold out</span>` node directly in raw HTML. Non-JS AI crawlers ignore CSS and read the product as Out of Stock.',
      evidence: `<span class="badge price__badge-sold-out color-scheme-3">Sold out</span>`,
      revenueImpact:
        "ChatGPT Shopping & Perplexity actively suppress or label in-stock SKUs as unavailable, sending high-intent buyers straight to competitors.",
      fixSummary:
        "Replace CSS-hidden Sold Out badges in snippets/price.liquid with server-side `{% unless product.available %}` conditional guards.",
    },
    {
      id: "robots-live-search-block",
      category: "robots_block",
      severity: "critical",
      title: "PerplexityBot Blocked in robots.txt",
      summary:
        "Your robots.txt explicitly disallows PerplexityBot (live AI shopping search) alongside training bots.",
      evidence: "User-agent: PerplexityBot -> Disallow: /",
      revenueImpact:
        "Zero live citation or shopping referral visibility across Perplexity shopping queries.",
      fixSummary:
        "Allow OAI-SearchBot, PerplexityBot, and Claude-SearchBot while keeping GPTBot/ClaudeBot training crawlers blocked if desired.",
    },
    {
      id: "js-blindness",
      category: "js_blindness",
      severity: "high",
      title: "61% Content Blindness Gap (Human vs. Non-JS AI Bot)",
      summary:
        "Humans see 1,180 words in a rendered browser (including specs, warranty & reviews), while non-JS AI fetchers only extract 460 words.",
      evidence: "Rendered Markdown: 1,180 words vs. Raw HTML text: 460 words (61% loss).",
      revenueImpact:
        "AI assistants omit wattage, warranty, and 412 customer reviews when comparing your kettle against rivals.",
      fixSummary:
        "Server-render core specification tables and warranty copy in initial Liquid output + publish /llms.txt.",
    },
    {
      id: "pdf-traps",
      category: "pdf_trap",
      severity: "high",
      title: "1 PDF-Trapped Commercial Spec Sheet Found",
      summary:
        "Wholesale pricing and UL/NSF compliance details are trapped inside a linked PDF instead of indexable HTML.",
      evidence: "Download full spec sheet & cafe wholesale guide (PDF)",
      revenueImpact:
        "Cafe buyers querying AI for NSF-certified gooseneck kettles miss your product completely.",
      fixSummary:
        "Mirror PDF spec tables on-page in semantic HTML and reference them in /llms.txt.",
    },
    {
      id: "schema-gap",
      category: "schema_gap",
      severity: "medium",
      title: "Missing Product & Offer JSON-LD Schema",
      summary:
        "Only Organization and WebSite schema found — missing explicit Product, Offer, price, and https://schema.org/InStock availability.",
      evidence: "Detected @type: Organization, WebSite",
      revenueImpact:
        "AI search engines cannot deterministically verify your $168.00 price or InStock availability.",
      fixSummary: "Drop the generated Product + Offer JSON-LD block into theme.liquid.",
    },
  ],
  brandProfile: {
    title: "NordicBrew — Precision Pour-Over Kettle",
    primaryColor: "#0F766E",
    description: "Specialty coffee hardware engineered for baristas and home brewers.",
  },
  patchBundle: {
    shopifyLiquidPatch: `{%- comment -%}
  CrawlMirror Fix Kit — Shopify Dawn "Sold out" Raw HTML Leak Patch
  File: snippets/price.liquid
  Why: Shopify Dawn renders "Sold out" badges into raw HTML and hides them via CSS.
       Non-JS AI crawlers (OAI-SearchBot, PerplexityBot) ignore CSS and read in-stock SKUs as Sold Out.
{%- endcomment -%}

{%- assign target_available = target.available | default: product.available -%}
{%- if show_badges -%}
  {%- if compare_at_price > price and target_available -%}
    <span class="badge price__badge-sale color-{{ settings.sale_badge_color_scheme }}">
      {{ 'products.product.on_sale' | t }}
    </span>
  {%- endif -%}

  {%- unless target_available -%}
    <span class="badge price__badge-sold-out color-{{ settings.sold_out_badge_color_scheme }}">
      {{ 'products.product.sold_out' | t }}
    </span>
  {%- endunless -%}
{%- endif -%}`,
    robotsTxtPatch: `# CrawlMirror Recommended robots.txt for nordicbrew.example.com
# Allows LIVE AI Search & Shopping bots while optionally blocking model training bots.

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

# Optional: keep training-only crawlers restricted
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: *
Allow: /
Sitemap: https://nordicbrew.example.com/sitemap.xml`,
    llmsTxtContent: `# NordicBrew (nordicbrew.example.com)

> Specialty coffee hardware engineered for baristas and home brewers.

## Flagship Products
- [Precision Pour-Over Kettle — Matte Slate](https://nordicbrew.example.com/products/precision-pour-over-kettle): $168.00 USD · In Stock · 1200W PID (140°F–212°F) · 0.9L 304 Stainless Steel · 3-Year Warranty · UL & NSF Certified.

## Wholesale & Commercial
- Cafe Wholesale Tier: $118/unit (MOQ 12 units), ships in 24h from US warehouse.

## Policies
- Free US shipping on orders over $100
- 30-day trial + 3-year replacement warranty`,
    jsonLdPatch: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Precision Pour-Over Kettle — Matte Slate",
  "url": "https://nordicbrew.example.com/products/precision-pour-over-kettle",
  "brand": { "@type": "Brand", "name": "NordicBrew" },
  "offers": {
    "@type": "Offer",
    "priceCurrency": "USD",
    "price": "168.00",
    "availability": "https://schema.org/InStock",
    "url": "https://nordicbrew.example.com/products/precision-pour-over-kettle"
  }
}
</script>`,
    smokingGunEmail: `Subject: Quick heads up — AI search crawlers see nordicbrew.example.com as "Sold out"

Hi [First Name],

I ran an AI-crawler X-Ray on nordicbrew.example.com today (comparing what humans see in Chrome vs. what ChatGPT Search & Perplexity see without JavaScript/CSS).

Three quick things jumped out:
1. Shopify Dawn is outputting a hidden <span class="badge price__badge-sold-out">Sold out</span> tag in your raw HTML even though your Precision Pour-Over Kettle is in stock — non-JS AI bots read that literally.
2. PerplexityBot is currently blocked in robots.txt.
3. 61% of your page copy (1,180 human words vs. 460 raw HTML words — including specs & 412 reviews) is invisible to non-JS AI crawlers.

I already generated the exact Liquid snippet fix, robots.txt update, and /llms.txt file for your team. Want me to send over the 1-page teardown PDF?

Best,
[Your Name]`,
    agencyPitchBullets: [
      'Shopify Dawn "Sold out" HTML leak makes in-stock hero SKUs look unavailable to AI shopping bots.',
      "PerplexityBot is explicitly blocked in robots.txt, cutting off live AI referral traffic.",
      "61% content loss (1,180 vs 460 words) hides PID specs, warranty, and 412 reviews from non-JS fetchers.",
      "Wholesale & NSF certification specs are trapped in an unindexed PDF link.",
    ],
  },
  contextDevCreditsUsed: 2,
  scanMode: "live_keyless",
  createdAt: 1766699000000,
};

export const SAMPLE_SAAS_PRICING_REPORT: ScanReport = {
  id: "sample_saas_pricing",
  shareSlug: "kinetixcloud-saas-demo",
  targetUrl: "https://kinetixcloud.example.io/pricing",
  domain: "kinetixcloud.example.io",
  platform: "nextjs",
  status: "completed",
  isUnlocked: false,
  aiReadabilityScore: 48,
  contentLossPercent: 74,
  humanWordCount: 940,
  rawBotWordCount: 245,
  shopifySoldOutLeak: false,
  shopifySoldOutSnippets: [],
  renderedMarkdownPreview: `# KinetixCloud Pricing — Simple Usage-Based Tiers

- **Starter ($49/mo):** Up to 5 seats, SOC 2 Type II audit logs, API access
- **Growth ($199/mo):** 25 seats, SAML SSO, 99.95% SLA, dedicated Slack channel
- **Enterprise (Custom):** Unlimited seats, HIPAA BAA, VPC peering, custom data residency

## Frequently Asked Questions (Client Accordion)
- Yes, SOC 2 Type II and ISO 27001 reports are available immediately.
- Annual billing saves 20% with zero seat lock-in.`,
  rawBotTextPreview: `KinetixCloud — Pricing
Toggle Annual / Monthly
Loading pricing matrix...
Contact Sales
© KinetixCloud Inc.`,
  robotsTxtFound: true,
  robotsRules: [
    {
      bot: "OAI-SearchBot",
      owner: "OpenAI (ChatGPT Search)",
      purpose: "live_search",
      status: "blocked",
      ruleMatched: "Disallow: /pricing",
    },
    {
      bot: "PerplexityBot",
      owner: "Perplexity AI",
      purpose: "live_search",
      status: "allowed",
      ruleMatched: "Allow: /",
    },
    {
      bot: "Claude-SearchBot",
      owner: "Anthropic (Claude Search)",
      purpose: "live_search",
      status: "allowed",
      ruleMatched: "Allow: /",
    },
    {
      bot: "GPTBot",
      owner: "OpenAI (Model Training)",
      purpose: "training",
      status: "blocked",
      ruleMatched: "Disallow: /",
    },
    {
      bot: "ClaudeBot",
      owner: "Anthropic (Model Training)",
      purpose: "training",
      status: "blocked",
      ruleMatched: "Disallow: /",
    },
    {
      bot: "Google-Extended",
      owner: "Google (Gemini Training)",
      purpose: "training",
      status: "unspecified",
    },
  ],
  llmsTxtFound: false,
  pdfTraps: [
    {
      url: "https://kinetixcloud.example.io/security/soc2-overview.pdf",
      label: "Security & Compliance Overview (PDF)",
      extractedSnippet: "SOC 2 Type II & HIPAA eligibility trapped in PDF.",
    },
  ],
  schemaTypesFound: ["Organization"],
  findings: [
    {
      id: "js-blindness",
      category: "js_blindness",
      severity: "critical",
      title: "Pricing / Key Commercial Copy Hidden Behind Client-Side JS",
      summary:
        "Humans see 940 words including $49/$199/Enterprise tiers and SOC 2 compliance FAQs, while non-JS AI bots receive only 245 words and 'Loading pricing matrix...'.",
      evidence: "74% content loss — pricing tokens ($49, $199) absent from raw HTML.",
      revenueImpact:
        "ChatGPT & Claude quote outdated 2024 pricing from third-party G2 listings instead of your live page.",
      fixSummary:
        "Move pricing cards & FAQ copy into Server Components (SSR) and deploy /llms.txt.",
    },
    {
      id: "robots-live-search-block",
      category: "robots_block",
      severity: "critical",
      title: "OAI-SearchBot Blocked on /pricing",
      summary:
        "Your robots.txt prevents OpenAI's live search crawler from fetching current pricing.",
      evidence: "User-agent: OAI-SearchBot -> Disallow: /pricing",
      revenueImpact:
        "ChatGPT buyers comparing SaaS pricing cannot cite your live tiers.",
      fixSummary: "Allow OAI-SearchBot on public marketing and pricing paths.",
    },
    {
      id: "llms-txt-missing",
      category: "llms_txt_missing",
      severity: "medium",
      title: "Missing /llms.txt AI Discovery Manifest",
      summary: "No /llms.txt file found at domain root.",
      evidence: "GET https://kinetixcloud.example.io/llms.txt -> 404",
      revenueImpact: "Missed canonical pricing anchor for AI buyer research.",
      fixSummary: "Drop the generated /llms.txt into your /public directory.",
    },
  ],
  brandProfile: {
    title: "KinetixCloud — Pricing",
    primaryColor: "#1D4ED8",
    description: "Usage-based cloud observability & SOC 2 compliance automation.",
  },
  patchBundle: {
    shopifyLiquidPatch: `// Not a Shopify storefront (detected Next.js).
// Ensure your pricing tiers render in a React Server Component (no "use client" wrapper around price tables)
// so OAI-SearchBot and PerplexityBot receive exact $49 / $199 pricing in initial SSR HTML.`,
    robotsTxtPatch: `# CrawlMirror Recommended robots.txt for kinetixcloud.example.io
User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: *
Allow: /`,
    llmsTxtContent: `# KinetixCloud (kinetixcloud.example.io)

> Usage-based cloud observability & SOC 2 compliance automation.

## Current Pricing
- Starter: $49/month (5 seats, SOC 2 Type II audit logs, API access)
- Growth: $199/month (25 seats, SAML SSO, 99.95% SLA, dedicated Slack)
- Enterprise: Custom (Unlimited seats, HIPAA BAA, VPC peering)`,
    jsonLdPatch: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "KinetixCloud",
  "applicationCategory": "BusinessApplication",
  "offers": [
    { "@type": "Offer", "name": "Starter", "price": "49", "priceCurrency": "USD" },
    { "@type": "Offer", "name": "Growth", "price": "199", "priceCurrency": "USD" }
  ]
}
</script>`,
    smokingGunEmail: `Subject: 74% of kinetixcloud.example.io/pricing is invisible to ChatGPT & Perplexity

Hi [First Name],

Ran a quick non-JS AI crawler check on kinetixcloud.example.io/pricing today:
1. Non-JS AI fetchers only see "Loading pricing matrix..." — 74% of your page (including $49/$199 pricing and SOC 2 FAQs) is hidden behind client-side JS.
2. OAI-SearchBot is currently disallowed from /pricing in robots.txt.

Happy to share the 1-page before/after teardown + exact robots.txt & /llms.txt patch if helpful.

Best,
[Your Name]`,
    agencyPitchBullets: [
      "74% of /pricing content is hidden behind client-side hydration ('Loading pricing matrix...').",
      "OAI-SearchBot is blocked from /pricing in robots.txt, forcing ChatGPT to guess prices from G2.",
      "SOC 2 & HIPAA eligibility is trapped inside an unindexed PDF link.",
    ],
  },
  contextDevCreditsUsed: 1,
  scanMode: "live_keyless",
  createdAt: 1766699100000,
};
