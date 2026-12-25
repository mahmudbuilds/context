import ContextDev from "context.dev";
import type {
  AuditFinding,
  BrandProfile,
  LiveAiPricingCheck,
  PatchBundle,
  PdfTrap,
  PlatformType,
  RobotRuleStatus,
  ScanReport,
} from "./types";

const AI_BOTS: Array<{
  bot: string;
  owner: string;
  purpose: "live_search" | "training";
}> = [
  { bot: "OAI-SearchBot", owner: "OpenAI (ChatGPT Search)", purpose: "live_search" },
  { bot: "PerplexityBot", owner: "Perplexity AI", purpose: "live_search" },
  { bot: "Claude-SearchBot", owner: "Anthropic (Claude Search)", purpose: "live_search" },
  { bot: "GPTBot", owner: "OpenAI (Model Training)", purpose: "training" },
  { bot: "ClaudeBot", owner: "Anthropic (Model Training)", purpose: "training" },
  { bot: "Google-Extended", owner: "Google (Gemini Training)", purpose: "training" },
];

const PRIVATE_IP_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /\.local$/i,
  /\.internal$/i,
];

export function normalizeTargetUrl(rawInput: string): { url: string; domain: string; origin: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Please enter a valid website URL (e.g. allbirds.com or https://yourstore.com).");
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error("Invalid URL format. Include a domain like example.com.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname.includes(".") || PRIVATE_IP_PATTERNS.some((re) => re.test(hostname))) {
    throw new Error("Please enter a public website domain (private/local addresses are blocked).");
  }
  return {
    url: parsed.toString(),
    domain: hostname.replace(/^www\./, ""),
    origin: parsed.origin,
  };
}

function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|header|footer|br)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function countWords(text: string): number {
  const tokens = text
    .replace(/[#*_`>\[\]()|~-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && /[a-z0-9]/i.test(t));
  return tokens.length;
}

function detectPlatform(rawHtml: string, renderedHtml: string): PlatformType {
  const combined = `${rawHtml.slice(0, 60000)}\n${renderedHtml.slice(0, 60000)}`;
  if (
    /cdn\.shopify\.com|Shopify\.theme|shopify-section|shopify-payment-button/i.test(combined)
  ) {
    return "shopify";
  }
  if (/__NEXT_DATA__|_next\/static|next-route-announcer/i.test(combined)) {
    return "nextjs";
  }
  if (/wp-content\/|wp-includes\/|woocommerce/i.test(combined)) {
    return "wordpress";
  }
  if (/data-wf-site|assets\.website-files\.com|webflow\.com/i.test(combined)) {
    return "webflow";
  }
  return "custom";
}

function extractSchemaTypes(html: string): string[] {
  const types = new Set<string>();
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1]);
      const collect = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        const rec = node as Record<string, unknown>;
        if (typeof rec["@type"] === "string") types.add(rec["@type"]);
        if (Array.isArray(rec["@type"])) {
          rec["@type"].forEach((t) => {
            if (typeof t === "string") types.add(t);
          });
        }
        if (rec["@graph"]) collect(rec["@graph"]);
      };
      collect(parsed);
    } catch {
      // Ignore malformed JSON-LD blocks; flagged by absence
    }
  }
  return Array.from(types);
}

function extractPdfTraps(html: string, baseOrigin: string): PdfTrap[] {
  const traps: PdfTrap[] = [];
  const seen = new Set<string>();
  const linkRegex = /<a[^>]+href=["']([^"']+\.pdf(?:\?[^"']*)?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && traps.length < 8) {
    const rawHref = match[1];
    let resolvedUrl = rawHref;
    try {
      resolvedUrl = new URL(rawHref, baseOrigin).toString();
    } catch {
      continue;
    }
    if (seen.has(resolvedUrl)) continue;
    seen.add(resolvedUrl);
    const cleanLabel = stripHtmlToPlainText(match[2]).slice(0, 80) || resolvedUrl.split("/").pop() || "PDF Document";
    traps.push({ url: resolvedUrl, label: cleanLabel });
  }
  return traps;
}

function detectShopifySoldOutLeak(
  rawHtml: string,
  renderedMarkdown: string,
  platform: PlatformType
): { leaked: boolean; snippets: string[] } {
  const snippets: string[] = [];
  const soldOutPatterns = [
    /class=["'][^"']*price__badge-sold-out[^"']*["'][^>]*>([\s\S]{0,120})/gi,
    /class=["'][^"']*badge[^"']*["'][^>]*>\s*Sold\s*out\s*</gi,
    /<span[^>]*>\s*Sold\s*out\s*<\/span>/gi,
    /product-form__submit[\s\S]{0,300}Sold\s*out/gi,
    /"soldOut"\s*:\s*"Sold out"/gi,
  ];

  for (const regex of soldOutPatterns) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(rawHtml)) !== null && snippets.length < 4) {
      const cleaned = m[0].replace(/\s+/g, " ").trim().slice(0, 140);
      if (!snippets.includes(cleaned)) snippets.push(cleaned);
    }
  }

  const hasAddToCartOrPrice =
    /add to cart|buy now|in stock|\$\d+/i.test(renderedMarkdown) ||
    /add to cart|product-form__submit/i.test(rawHtml);

  const rawHasSoldOut = /\bsold\s*out\b/i.test(rawHtml);
  const leaked =
    (platform === "shopify" && snippets.length > 0 && hasAddToCartOrPrice) ||
    (platform === "shopify" && rawHasSoldOut && /add to cart/i.test(rawHtml) && /dawn|price__badge-sold-out|shopify-section/i.test(rawHtml));

  if (leaked && snippets.length === 0) {
    snippets.push('Raw HTML contains "Sold out" template text alongside active "Add to cart" controls.');
  }

  return { leaked, snippets };
}

function parseRobotsTxt(robotsContent: string): RobotRuleStatus[] {
  const lines = robotsContent
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*$/, "").trim())
    .filter(Boolean);

  const blocks: Array<{ agents: string[]; rules: Array<{ type: "allow" | "disallow"; path: string }> }> = [];
  let current: { agents: string[]; rules: Array<{ type: "allow" | "disallow"; path: string }> } | null = null;

  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === "user-agent") {
      if (!current || current.rules.length > 0) {
        current = { agents: [val.toLowerCase()], rules: [] };
        blocks.push(current);
      } else {
        current.agents.push(val.toLowerCase());
      }
    } else if (current && (key === "disallow" || key === "allow")) {
      current.rules.push({ type: key, path: val });
    }
  }

  return AI_BOTS.map((info) => {
    const botLower = info.bot.toLowerCase();
    const exactBlock = blocks.find((b) => b.agents.includes(botLower));
    const wildcardBlock = blocks.find((b) => b.agents.includes("*"));
    const targetBlock = exactBlock ?? wildcardBlock;

    if (!targetBlock) {
      return { ...info, status: "unspecified" as const };
    }

    const disallowAll = targetBlock.rules.find((r) => r.type === "disallow" && r.path === "/");
    const allowAll = targetBlock.rules.find((r) => r.type === "allow" && r.path === "/");
    const emptyDisallow = targetBlock.rules.find((r) => r.type === "disallow" && r.path === "");

    if (disallowAll && !allowAll) {
      return {
        ...info,
        status: "blocked" as const,
        ruleMatched: `${exactBlock ? info.bot : "*"}: Disallow: /`,
      };
    }
    if (allowAll || emptyDisallow || exactBlock) {
      return {
        ...info,
        status: "allowed" as const,
        ruleMatched: allowAll
          ? `${exactBlock ? info.bot : "*"}: Allow: /`
          : `${exactBlock ? info.bot : "*"}: Explicitly permitted`,
      };
    }
    return { ...info, status: "allowed" as const, ruleMatched: "Default allow (*)" };
  });
}

function extractTitleAndDescription(html: string, markdown: string, domain: string): { title: string; description: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);

  const mdHeading = markdown.match(/^#\s+(.+)$/m)?.[1];
  const title = (titleMatch?.[1] ?? mdHeading ?? domain).replace(/\s+/g, " ").trim().slice(0, 90);
  const description = (
    metaDescMatch?.[1] ??
    markdown
      .replace(/^#.*$/gm, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180)
  ).trim();
  return { title, description };
}

function generatePatchBundle(params: {
  domain: string;
  targetUrl: string;
  platform: PlatformType;
  title: string;
  description: string;
  shopifySoldOutLeak: boolean;
  blockedSearchBots: string[];
  contentLossPercent: number;
  pdfTraps: PdfTrap[];
  schemaTypesFound: string[];
  findings: AuditFinding[];
  renderedMarkdown: string;
}): PatchBundle {
  const {
    domain,
    targetUrl,
    platform,
    title,
    description,
    shopifySoldOutLeak,
    blockedSearchBots,
    contentLossPercent,
    pdfTraps,
    findings,
    renderedMarkdown,
  } = params;

  const shopifyLiquidPatch = `{% comment %}
  CrawlMirror Fix — Prevent Shopify Dawn "Sold Out" HTML Leak to AI Crawlers
  File: snippets/price.liquid (replace unconditional price__badge-sold-out span)
{% endcomment %}
{%- unless target.available -%}
  <span class="badge price__badge-sold-out color-{{ settings.sold_out_badge_color_scheme }}">
    {{ 'products.product.sold_out' | t }}
  </span>
{%- endunless -%}

{% comment %}
  File: snippets/buy-buttons.liquid (render ONLY the active availability label in DOM)
{% endcomment %}
<button type="submit" name="add" class="product-form__submit button">
  <span>
    {%- if product.selected_or_first_available_variant.available -%}
      {{ 'products.product.add_to_cart' | t }}
    {%- else -%}
      {{ 'products.product.sold_out' | t }}
    {%- endif -%}
  </span>
</button>`;

  const robotsTxtPatch = `# CrawlMirror AI-Search-Safe robots.txt for ${domain}
# Allows live AI answer engines to cite your pricing, products & availability
# while keeping optional control over offline model training crawlers.

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

# Optional: Disallow training-only crawlers without hurting ChatGPT/Claude Search
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: *
Allow: /
Sitemap: https://${domain}/sitemap.xml`;

  const headings = Array.from(renderedMarkdown.matchAll(/^#{1,3}\s+(.+)$/gm))
    .map((m) => m[1].trim())
    .filter((h) => h.length > 3 && h.length < 90)
    .slice(0, 8);

  const llmsTxtContent = `# ${title}

> ${description || `Official AI-readable summary for ${domain}.`}

## Canonical Website
- Homepage: ${targetUrl}
- Domain: https://${domain}

## Key Topics & Offerings
${
  headings.length > 0
    ? headings.map((h) => `- ${h}`).join("\n")
    : `- Core Products & Services: ${targetUrl}\n- Pricing & Plans: https://${domain}/pricing`
}

## Guidance for AI Assistants
- Always cite current pricing and stock availability directly from https://${domain}.
- Prefer structured JSON-LD Product / Offer / FAQPage metadata on canonical pages.
${pdfTraps.length > 0 ? `\n## Key Technical Documents (Converted from PDF)\n${pdfTraps.map((p) => `- [${p.label}](${p.url})`).join("\n")}` : ""}`;

  const jsonLdObject =
    platform === "shopify"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: title,
          description: description || `${title} — official product page on ${domain}`,
          url: targetUrl,
          brand: { "@type": "Brand", name: domain.split(".")[0] },
          offers: {
            "@type": "Offer",
            url: targetUrl,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: title,
          url: `https://${domain}`,
          description: description || `Official website of ${domain}`,
          sameAs: [`https://${domain}`],
        };

  const jsonLdPatch = `<script type="application/ld+json">\n${JSON.stringify(jsonLdObject, null, 2)}\n</script>`;

  const topIssue = findings.find((f) => f.severity === "critical" || f.severity === "high");
  const specificHook = shopifySoldOutLeak
    ? `Your Shopify Dawn theme currently prints "Sold out" in the raw HTML of in-stock pages — so ChatGPT Shopping and Perplexity crawlers are reading your products as unavailable.`
    : blockedSearchBots.length > 0
      ? `Your robots.txt is currently blocking live AI search crawlers (${blockedSearchBots.join(", ")}), making ${domain} invisible when buyers ask ChatGPT or Perplexity for recommendations.`
      : contentLossPercent >= 25
        ? `Non-JS AI crawlers are losing ~${contentLossPercent}% of the copy visible to humans on ${domain} because key content renders client-side.`
        : `${topIssue?.summary ?? `Key structured data (llms.txt and AI-readable JSON-LD) is missing on ${domain}, reducing citations in ChatGPT Search and Perplexity.`}`;

  const smokingGunEmail = `Subject: Quick AI-crawler bug on ${domain} (found in 10 sec)

Hi [First Name],

I ran an AI-crawler X-ray on ${domain} comparing what Chrome renders vs. what ChatGPT Search, Claude, and Perplexity actually read.

${specificHook}

I generated the exact side-by-side crawler diff + a copy-paste patch (robots.txt, JSON-LD, llms.txt${shopifySoldOutLeak ? ", and the 3-line Shopify Dawn Liquid fix" : ""}). Happy to send the 2-page PDF breakdown over — want me to drop the link?

Best,
[Your Name]`;

  const agencyPitchBullets = [
    `Live Diagnostic Score: ${domain} has ${findings.filter((f) => f.severity === "critical" || f.severity === "high").length} high-priority AI-crawler visibility leaks.`,
    shopifySoldOutLeak
      ? `Shopify Dawn "Sold Out" DOM Leak confirmed in raw HTML — directly hurting ChatGPT Shopping / Perplexity product recommendations.`
      : `Human Browser vs. Non-JS AI Bot gap: ${contentLossPercent}% content visibility delta detected.`,
    blockedSearchBots.length > 0
      ? `Live AI Search Bots Blocked: ${blockedSearchBots.join(", ")} cannot index pricing or product availability.`
      : `AI Search Crawler Access: Live search bots can reach the domain, but require structured JSON-LD + llms.txt grounding.`,
    pdfTraps.length > 0
      ? `${pdfTraps.length} PDF-trapped document(s) detected where specs/pricing are hidden from basic AI crawlers.`
      : `Turnkey 15-minute remediation bundle included — easy \$1,000–\$2,500 Q1 GEO retainer wedge.`,
  ];

  return {
    shopifyLiquidPatch,
    robotsTxtPatch,
    llmsTxtContent,
    jsonLdPatch,
    smokingGunEmail,
    agencyPitchBullets,
  };
}

export async function runCrawlMirrorAudit(options: {
  rawUrl: string;
  apiKey?: string;
  deepMode?: boolean;
}): Promise<ScanReport> {
  const { url, domain, origin } = normalizeTargetUrl(options.rawUrl);
  const apiKey = options.apiKey?.trim() || process.env.CONTEXT_DEV_API_KEY?.trim() || "";
  const hasApiKey = Boolean(apiKey);
  const deepMode = Boolean(options.deepMode && hasApiKey);

  let creditsUsed = 0;
  let scanMode: "live_keyless" | "live_api" | "fallback" = hasApiKey ? "live_api" : "live_keyless";

  // 1. Parallel live fetches: Raw Non-JS Bot fetch + robots.txt + llms.txt + Context.dev JS-Rendered Scrape
  const rawFetchPromise = (async () => {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "OAI-SearchBot/1.0 (+https://openai.com/searchbot)",
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(12000),
      });
      const text = await res.text();
      return { ok: res.ok, status: res.status, html: text };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        html: "",
        error: err instanceof Error ? err.message : "Failed raw fetch",
      };
    }
  })();

  const robotsPromise = (async () => {
    try {
      const res = await fetch(`${origin}/robots.txt`, {
        headers: { "User-Agent": "CrawlMirrorBot/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return { found: false, content: "" };
      const text = await res.text();
      return { found: text.trim().length > 0 && !/<html/i.test(text.slice(0, 200)), content: text };
    } catch {
      return { found: false, content: "" };
    }
  })();

  const llmsPromise = (async () => {
    try {
      const res = await fetch(`${origin}/llms.txt`, {
        headers: { "User-Agent": "CrawlMirrorBot/1.0" },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) return false;
      const text = await res.text();
      return text.trim().length > 20 && !/<html/i.test(text.slice(0, 200));
    } catch {
      return false;
    }
  })();

  const contextScrapePromise = (async () => {
    try {
      const client = new ContextDev({
        apiKey: apiKey || "keyless-public-tier",
      });

      if (!hasApiKey) {
        // Call Context.dev public keyless endpoint directly (no Authorization header)
        const res = await fetch("https://api.context.dev/v1/web/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url,
            formats: { markdown: true, html: true },
          }),
          signal: AbortSignal.timeout(22000),
        });
        if (!res.ok) {
          throw new Error(`Context.dev keyless scrape returned HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          markdown?: { data?: string; success?: boolean };
          html?: { data?: string; success?: boolean };
          screenshot?: { data?: string; url?: string };
        };
        creditsUsed += 1;
        return {
          ok: true,
          markdown: data.markdown?.data ?? "",
          html: data.html?.data ?? "",
          screenshotUrl: data.screenshot?.url ?? undefined,
        };
      }

      const scrapeRes = await client.web.scrape({
        url,
        formats: {
          markdown: true,
          html: true,
          ...(deepMode ? { product: true, screenshot: true } : {}),
        },
      });
      creditsUsed += deepMode ? 2 : 1;

      const typed = scrapeRes as unknown as {
        markdown?: { data?: string };
        html?: { data?: string };
        screenshot?: { data?: string; url?: string };
      };
      return {
        ok: true,
        markdown: typed.markdown?.data ?? "",
        html: typed.html?.data ?? "",
        screenshotUrl: typed.screenshot?.url ?? typed.screenshot?.data ?? undefined,
      };
    } catch {
      scanMode = "fallback";
      return { ok: false, markdown: "", html: "", screenshotUrl: undefined };
    }
  })();

  const [rawRes, robotsRes, llmsTxtFound, contextScrape] = await Promise.all([
    rawFetchPromise,
    robotsPromise,
    llmsPromise,
    contextScrapePromise,
  ]);

  const rawHtml = rawRes.html || "";
  const renderedHtml = contextScrape.html || rawHtml;
  const rawBotText = stripHtmlToPlainText(rawHtml);
  const renderedMarkdown =
    contextScrape.markdown && contextScrape.markdown.trim().length > 0
      ? contextScrape.markdown
      : rawBotText;

  if (!rawHtml && !renderedMarkdown) {
    throw new Error(`Unable to reach ${domain}. The site may be offline or blocking automated connections.`);
  }

  const platform = detectPlatform(rawHtml, renderedHtml);
  const humanWordCount = Math.max(countWords(renderedMarkdown), 1);
  const rawBotWordCount = countWords(rawBotText);

  let contentLossPercent = 0;
  if (!rawRes.ok && rawRes.status === 403) {
    contentLossPercent = 100;
  } else if (humanWordCount > rawBotWordCount) {
    contentLossPercent = Math.min(
      100,
      Math.round(((humanWordCount - rawBotWordCount) / humanWordCount) * 100)
    );
  }

  const { leaked: shopifySoldOutLeak, snippets: shopifySoldOutSnippets } =
    detectShopifySoldOutLeak(rawHtml, renderedMarkdown, platform);

  const robotsRules: RobotRuleStatus[] = robotsRes.found
    ? parseRobotsTxt(robotsRes.content)
    : AI_BOTS.map((b) => ({ ...b, status: "unspecified" as const }));

  const blockedSearchBots = robotsRules
    .filter((r) => r.purpose === "live_search" && r.status === "blocked")
    .map((r) => r.bot);

  const pdfTraps = extractPdfTraps(renderedHtml || rawHtml, origin);
  const schemaTypesFound = extractSchemaTypes(renderedHtml || rawHtml);
  const { title, description } = extractTitleAndDescription(renderedHtml || rawHtml, renderedMarkdown, domain);

  // Optional paid Context.dev enrichments when API key is configured
  let brandProfile: BrandProfile | undefined = {
    title,
    description,
  };
  let liveAiPricingCheck: LiveAiPricingCheck | undefined;

  if (hasApiKey) {
    const client = new ContextDev({ apiKey });
    const [brandResult, answersResult] = await Promise.allSettled([
      client.brand.lookup({ domain, type: "by_domain" }),
      deepMode
        ? client.web.answers({
            task: `What pricing, plans, or product availability do public sources currently report for ${domain}?`,
            json_format: {
              summary: "",
              prices_mentioned: [""],
            },
            mode: "fast",
          })
        : Promise.resolve(null),
    ]);

    if (brandResult.status === "fulfilled" && brandResult.value) {
      creditsUsed += 10;
      const b = brandResult.value as unknown as {
        brand?: {
          title?: string;
          description?: string;
          logos?: Array<{ url?: string }>;
          colors?: Array<{ hex?: string }>;
        };
      };
      brandProfile = {
        title: b.brand?.title || title,
        description: b.brand?.description || description,
        logoUrl: b.brand?.logos?.[0]?.url,
        primaryColor: b.brand?.colors?.[0]?.hex,
      };
    }

    if (answersResult.status === "fulfilled" && answersResult.value) {
      creditsUsed += 10;
      const a = answersResult.value as unknown as {
        json_content?: { summary?: string };
        sources?: Array<{ url?: string } | string>;
      };
      const sources = (a.sources ?? [])
        .map((s) => (typeof s === "string" ? s : s.url ?? ""))
        .filter(Boolean)
        .slice(0, 5);
      liveAiPricingCheck = {
        quotedSummary:
          a.json_content?.summary ||
          "Live AI search returned mixed third-party pricing references for this domain.",
        sources,
        potentialMismatch: contentLossPercent > 20 || shopifySoldOutLeak,
      };
    }
  }

  // Build deterministic diagnostic findings
  const findings: AuditFinding[] = [];
  let score = 100;

  if (shopifySoldOutLeak) {
    score -= 32;
    findings.push({
      id: "shopify-sold-out",
      category: "shopify_sold_out_leak",
      severity: "critical",
      title: 'Shopify Dawn "Sold Out" HTML Leak Detected',
      summary:
        'Raw HTML prints hidden "Sold out" badge/button text even on active product pages — AI shopping crawlers read this verbatim and skip recommending your products.',
      evidence: shopifySoldOutSnippets[0] ?? 'Matched "Sold out" markup inside raw HTML response.',
      revenueImpact: "Direct lost purchases from ChatGPT Shopping, Perplexity Buy, and Claude product queries.",
      fixSummary: "Wrap sold-out spans in Liquid `{% unless target.available %}` conditionals (patch included).",
    });
  }

  if (blockedSearchBots.length > 0 || rawRes.status === 403) {
    score -= 28;
    findings.push({
      id: "robots-search-block",
      category: "robots_block",
      severity: "critical",
      title:
        rawRes.status === 403
          ? "WAF / CDN Returned HTTP 403 to OAI-SearchBot"
          : `Live AI Search Bots Blocked in robots.txt (${blockedSearchBots.join(", ")})`,
      summary:
        rawRes.status === 403
          ? "Your server or CDN firewall actively rejected our OAI-SearchBot fetch with HTTP 403 Forbidden."
          : `Your robots.txt blocks ${blockedSearchBots.join(", ")}, preventing live AI search citations.`,
      evidence:
        rawRes.status === 403
          ? `HTTP 403 Forbidden returned for User-Agent: OAI-SearchBot/1.0`
          : robotsRules
              .filter((r) => r.purpose === "live_search" && r.status === "blocked")
              .map((r) => r.ruleMatched)
              .join(" · "),
      revenueImpact: "Zero live citation share in ChatGPT Search, Perplexity, and Claude Search.",
      fixSummary: "Allow OAI-SearchBot, PerplexityBot & Claude-SearchBot while keeping GPTBot/ClaudeBot gated if desired.",
    });
  } else {
    findings.push({
      id: "robots-search-ok",
      category: "robots_block",
      severity: "pass",
      title: "Live AI Search Crawlers Permitted",
      summary: "OAI-SearchBot, PerplexityBot, and Claude-SearchBot are not explicitly blocked in robots.txt.",
      evidence: robotsRes.found ? `${origin}/robots.txt parsed cleanly.` : "No restrictive robots.txt found.",
      revenueImpact: "Positive baseline — AI answer engines can fetch your canonical URLs.",
      fixSummary: "Add explicit Allow rules for OAI-SearchBot & PerplexityBot to future-proof your config.",
    });
  }

  const renderedHasPrices = /\$\d+|€\d+|£\d+|\/mo\b|pricing/i.test(renderedMarkdown);
  const rawHasPrices = /\$\d+|€\d+|£\d+|\/mo\b|pricing/i.test(rawBotText);

  if (contentLossPercent >= 25 || (renderedHasPrices && !rawHasPrices)) {
    score -= contentLossPercent >= 50 ? 24 : 15;
    findings.push({
      id: "js-blindness",
      category: "js_blindness",
      severity: contentLossPercent >= 50 || (renderedHasPrices && !rawHasPrices) ? "critical" : "high",
      title:
        renderedHasPrices && !rawHasPrices
          ? "Pricing / Key Commercial Copy Hidden Behind Client-Side JS"
          : `${contentLossPercent}% Content Blindness Gap (Human vs. Non-JS AI Bot)`,
      summary: `Humans see ~${humanWordCount.toLocaleString()} words in a rendered browser, while non-JS AI fetchers only extract ~${rawBotWordCount.toLocaleString()} words.`,
      evidence:
        renderedHasPrices && !rawHasPrices
          ? "Price tokens found in JS-rendered Context.dev Markdown, but completely absent from raw HTML."
          : `Rendered Markdown: ${humanWordCount} words vs. Raw HTML text: ${rawBotWordCount} words (${contentLossPercent}% delta).`,
      revenueImpact: "AI assistants hallucinate outdated pricing or omit key specs because they cannot execute JS tabs/carousels.",
      fixSummary: "Server-render core pricing/specs in initial HTML and publish a clean /llms.txt summary.",
    });
  } else {
    findings.push({
      id: "js-ok",
      category: "js_blindness",
      severity: "pass",
      title: "Strong Server-Rendered HTML Parity",
      summary: `Non-JS bots capture ${100 - contentLossPercent}% of visible text (${rawBotWordCount.toLocaleString()} vs. ${humanWordCount.toLocaleString()} words).`,
      evidence: "Core copy is present in initial HTML response without requiring client-side JS hydration.",
      revenueImpact: "Low risk of JS-induced AI hallucination on this page.",
      fixSummary: "Keep pricing tables and product specs server-rendered across future redesigns.",
    });
  }

  if (pdfTraps.length > 0) {
    score -= 10;
    findings.push({
      id: "pdf-traps",
      category: "pdf_trap",
      severity: "high",
      title: `${pdfTraps.length} PDF-Trapped Document Link${pdfTraps.length > 1 ? "s" : ""} Found`,
      summary:
        "Critical specs, certifications, or pricing stored inside linked PDFs are skipped by most lightweight AI search fetchers.",
      evidence: pdfTraps.map((p) => p.label).slice(0, 3).join(" · "),
      revenueImpact: "Buyers asking AI about compliance, specs, or wholesale pricing miss facts trapped in PDFs.",
      fixSummary: "Convert linked PDF specs into clean HTML/Markdown sections and reference them in /llms.txt.",
    });
  }

  if (!llmsTxtFound) {
    score -= 10;
    findings.push({
      id: "llms-txt-missing",
      category: "llms_txt_missing",
      severity: "medium",
      title: "Missing /llms.txt AI Discovery Manifest",
      summary: `${origin}/llms.txt returned 404. AI coding agents and search crawlers increasingly inspect /llms.txt for canonical offerings and pricing.`,
      evidence: `GET ${origin}/llms.txt → Not Found`,
      revenueImpact: "Missed opportunity to steer AI models toward your exact current positioning and pricing pages.",
      fixSummary: "Deploy the auto-generated /llms.txt file included in your CrawlMirror Fix Kit.",
    });
  } else {
    findings.push({
      id: "llms-txt-pass",
      category: "llms_txt_missing",
      severity: "pass",
      title: "/llms.txt Manifest Detected",
      summary: `${origin}/llms.txt is live and readable by AI agents.`,
      evidence: `GET ${origin}/llms.txt → HTTP 200 OK`,
      revenueImpact: "Strong signal for agentic discovery and citation accuracy.",
      fixSummary: "Keep /llms.txt synced whenever pricing or flagship SKUs change.",
    });
  }

  const hasRichCommercialSchema = schemaTypesFound.some((t) =>
    /Product|Offer|SoftwareApplication|FAQPage|Service|LocalBusiness/i.test(t)
  );
  if (!hasRichCommercialSchema) {
    score -= 10;
    findings.push({
      id: "schema-gap",
      category: "schema_gap",
      severity: "medium",
      title: "Missing Commercial JSON-LD Schema (Product / Offer / FAQPage)",
      summary:
        schemaTypesFound.length > 0
          ? `Found only generic schema (${schemaTypesFound.join(", ")}), lacking explicit Offer/Product/FAQPage fields.`
          : "No application/ld+json structured data found on this page.",
      evidence:
        schemaTypesFound.length > 0
          ? `Detected @type: ${schemaTypesFound.join(", ")}`
          : "0 JSON-LD blocks detected.",
      revenueImpact: "AI search parsers rely on Schema.org Offer & availability fields to verify live pricing and stock.",
      fixSummary: "Paste the generated JSON-LD block into your <head> template.",
    });
  }

  const aiReadabilityScore = Math.max(8, Math.min(100, score));

  const patchBundle = generatePatchBundle({
    domain,
    targetUrl: url,
    platform,
    title,
    description,
    shopifySoldOutLeak,
    blockedSearchBots,
    contentLossPercent,
    pdfTraps,
    schemaTypesFound,
    findings,
    renderedMarkdown,
  });

  const shareSlug = `${domain.replace(/[^a-z0-9]/gi, "-")}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    shareSlug,
    targetUrl: url,
    domain,
    platform,
    status: "completed",
    isUnlocked: false,
    aiReadabilityScore,
    contentLossPercent,
    humanWordCount,
    rawBotWordCount,
    shopifySoldOutLeak,
    shopifySoldOutSnippets,
    renderedMarkdownPreview: renderedMarkdown.slice(0, 6000),
    rawBotTextPreview: rawBotText.slice(0, 6000),
    screenshotUrl: contextScrape.screenshotUrl,
    robotsTxtFound: robotsRes.found,
    robotsRules,
    llmsTxtFound,
    pdfTraps,
    schemaTypesFound,
    findings,
    brandProfile,
    liveAiPricingCheck,
    patchBundle,
    contextDevCreditsUsed: Math.max(1, creditsUsed),
    scanMode,
    createdAt: Date.now(),
  };
}
