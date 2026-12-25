"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Building2,
  Check,
  Code2,
  Copy,
  Eye,
  LayoutDashboard,
  ScanSearch,
  Terminal,
} from "lucide-react";
import {
  OrbitalBackdrop,
  ScrollFadeIn,
  ScrollParallax,
  ScrollProgressBar,
  WordReveal,
} from "./ScrollReveal";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";

const CRAWLERS = [
  { name: "OAI-SearchBot", role: "ChatGPT live search" },
  { name: "PerplexityBot", role: "Perplexity citations" },
  { name: "Claude-SearchBot", role: "Claude web search" },
  { name: "GPTBot", role: "OpenAI training" },
  { name: "ClaudeBot", role: "Anthropic training" },
  { name: "Google-Extended", role: "Gemini training" },
];

const PRODUCT_PILLARS = [
  {
    id: "diff",
    title: "Dual-pass crawler mirror",
    summary:
      "Each URL is fetched twice in parallel: once with full JavaScript rendering via Context.dev and once as raw OAI-SearchBot HTML. Compare word counts, prices, and specs side by side.",
    previewTitle: "Sample diff · nordicbrew.example.com",
    previewLines: [
      { kind: "human", text: "Browser (JS):   $168.00 · In Stock · 1200W PID · 412 reviews (1,180 words)" },
      { kind: "bot", text: "Raw AI bot:     Sold out · Loading specs... · Loading reviews... (460 words)" },
      { kind: "meta", text: "Measured gap:   61% of visible copy missing from raw HTML" },
    ],
  },
  {
    id: "shopify",
    title: "Shopify Dawn 'Sold out' leak detection",
    summary:
      "Shopify Dawn prints hidden Sold out badge markup into raw HTML and hides it with CSS. Non-JS shopping bots ignore CSS and report in-stock products as unavailable.",
    previewTitle: "snippets/price.liquid patch",
    previewLines: [
      { kind: "bot", text: '- <span class="badge price__badge-sold-out">Sold out</span>' },
      { kind: "human", text: "+ {%- unless target_available -%}" },
      { kind: "human", text: '+   <span class="badge price__badge-sold-out">Sold out</span>' },
      { kind: "human", text: "+ {%- endunless -%}" },
    ],
  },
  {
    id: "robots",
    title: "Separate live search from model training",
    summary:
      "Blocking training crawlers often blocks PerplexityBot or OAI-SearchBot by mistake. CrawlMirror checks all six bots individually and writes clean robots.txt and /llms.txt files.",
    previewTitle: "robots.txt policy",
    previewLines: [
      { kind: "human", text: "User-agent: OAI-SearchBot      Allow: /      (live search)" },
      { kind: "human", text: "User-agent: PerplexityBot      Allow: /      (live search)" },
      { kind: "meta", text: "User-agent: GPTBot             Disallow: /   (model training)" },
    ],
  },
  {
    id: "agency",
    title: "White-label agency client reports",
    summary:
      "Batch-scan up to ten prospect domains at once, add your agency name and color, print clean client PDFs, and copy personalized outreach emails referencing live HTML evidence.",
    previewTitle: "Agency delivery bundle",
    previewLines: [
      { kind: "meta", text: "Subject: AI search crawlers see nordicbrew.example.com as 'Sold out'" },
      { kind: "human", text: "Included: White-label executive PDF teardown" },
      { kind: "human", text: "Included: 5-file .zip remediation patch bundle" },
    ],
  },
];

const CODE_TABS = [
  {
    id: "liquid",
    label: "Liquid fix",
    filename: "snippets/price.liquid",
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.shopifyLiquidPatch,
  },
  {
    id: "robots",
    label: "robots.txt",
    filename: "robots.txt",
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.robotsTxtPatch,
  },
  {
    id: "llms",
    label: "/llms.txt",
    filename: "public/llms.txt",
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.llmsTxtContent,
  },
  {
    id: "jsonld",
    label: "JSON-LD",
    filename: "schema-jsonld.html",
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.jsonLdPatch,
  },
] as const;

export function LandingExperience() {
  const router = useRouter();
  const [heroUrl, setHeroUrl] = useState("");
  const [activePillar, setActivePillar] = useState(0);
  const [activeCodeTab, setActiveCodeTab] = useState<(typeof CODE_TABS)[number]["id"]>("liquid");
  const [copiedCode, setCopiedCode] = useState(false);
  const [loadingTier, setLoadingTier] = useState<CheckoutTier | null>(null);

  const handleHeroScan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = heroUrl.trim();
    if (!cleaned) {
      router.push("/dashboard");
      return;
    }
    router.push(`/dashboard?url=${encodeURIComponent(cleaned)}`);
  };

  const handleCopySnippet = async () => {
    const active = CODE_TABS.find((t) => t.id === activeCodeTab);
    if (!active) return;
    await navigator.clipboard.writeText(active.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCheckout = async (tier: CheckoutTier) => {
    setLoadingTier(tier);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const text = await res.text();
      let data: { url?: string; demoMode?: boolean } = {};
      try {
        data = JSON.parse(text) as { url?: string; demoMode?: boolean };
      } catch {
        // Fallback straight to dashboard
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      router.push(`/dashboard?demoUnlock=1&tier=${tier}`);
    } finally {
      setLoadingTier(null);
    }
  };

  const currentPillar = PRODUCT_PILLARS[activePillar];
  const currentCode = CODE_TABS.find((t) => t.id === activeCodeTab) ?? CODE_TABS[0];

  return (
    <div className="min-h-screen bg-[#111010] text-white">
      <ScrollProgressBar />

      {/* Clean 64px Header — Menu at 15px Instrument Sans native spacing */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.09] bg-[#111010]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between px-5 sm:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FF6600] text-[#111010]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="7" height="16" rx="1.5" />
                <rect x="14" y="4" width="7" height="16" rx="1.5" strokeDasharray="2.5 2.5" />
                <line x1="12" y1="2.5" x2="12" y2="21.5" />
              </svg>
            </div>
            <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white">
              CrawlMirror
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[15px] font-medium text-white/68 md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#patch-kit" className="transition-colors hover:text-white">
              Fix kit
            </a>
            <a href="#pricing" className="transition-colors hover:text-white">
              Pricing
            </a>
            <Link href="/agency" className="transition-colors hover:text-white">
              Agency studio
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth"
              className="hidden rounded-md border border-white/[0.14] px-3.5 py-2 text-[14px] font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#EAEAE6] px-4 py-2 text-[14px] font-medium text-[#111010] transition-colors hover:bg-white"
            >
              <LayoutDashboard className="h-4 w-4" />
              Open dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/[0.08] pb-20 pt-16 sm:pb-28 sm:pt-24">
        <OrbitalBackdrop className="absolute inset-x-0 bottom-0 h-[420px]" />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <WordReveal
                as="h1"
                text="See what AI crawlers read when they skip your JavaScript."
                className="font-display text-[42px] font-medium leading-[0.98] tracking-[-0.03em] text-white sm:text-[64px]"
              />
            </div>

            <div className="lg:col-span-4 lg:pb-1">
              <ScrollFadeIn delay={0.14}>
                <p className="text-[16px] leading-[1.52] text-white/68">
                  Most AI search fetchers read raw HTML without running scripts or CSS. Audit any
                  page to expose missing pricing, hidden Shopify{" "}
                  <span className="font-code text-[14px] text-[#FF8B3D]">Sold out</span> tags, and
                  blocked search bots.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center rounded-md bg-[#EAEAE6] px-4 py-2.5 text-[14px] font-medium text-[#111010] transition-colors hover:bg-white"
                  >
                    Open dashboard
                  </Link>
                  <Link
                    href="/agency"
                    className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#1D1B19] px-4 py-2.5 text-[14px] font-medium text-white/88 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Building2 className="h-4 w-4 text-[#FF6600]" />
                    Agency studio
                  </Link>
                </div>
              </ScrollFadeIn>
            </div>
          </div>

          {/* Live URL Audit Bar */}
          <ScrollFadeIn delay={0.2} className="mt-12">
            <form
              onSubmit={handleHeroScan}
              className="mx-auto max-w-4xl rounded-lg border border-white/[0.14] bg-[#1D1B19]/96 p-2 shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex flex-1 items-center">
                  <ScanSearch className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#FF6600]" />
                  <input
                    type="text"
                    value={heroUrl}
                    onChange={(e) => setHeroUrl(e.target.value)}
                    placeholder="Enter a Shopify product URL, pricing page, or domain (e.g. context.dev)"
                    aria-label="Website URL to audit"
                    className="w-full rounded-md bg-[#25221F] py-3 pl-10 pr-3 font-code text-[13px] text-white placeholder:text-white/42 focus:outline-none focus:ring-1 focus:ring-[#FF6600]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#FF6600] px-5 py-3 text-[14px] font-semibold text-[#111010] transition-colors hover:bg-[#FF791F]"
                >
                  Run live audit
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 text-xs text-white/54">
                <div className="flex flex-wrap items-center gap-2">
                  <span>Try a sample:</span>
                  <Link
                    href="/dashboard?sample=shopify"
                    className="rounded border border-white/[0.1] bg-[#25221F] px-2.5 py-1 text-white/82 transition-colors hover:border-[#FF6600] hover:text-white"
                  >
                    Shopify Dawn leak
                  </Link>
                  <Link
                    href="/dashboard?sample=saas"
                    className="rounded border border-white/[0.1] bg-[#25221F] px-2.5 py-1 text-white/82 transition-colors hover:border-[#FF6600] hover:text-white"
                  >
                    Client-rendered SaaS
                  </Link>
                  <Link
                    href="/dashboard?url=https%3A%2F%2Fwww.context.dev"
                    className="rounded border border-[#34B37E]/40 bg-[#34B37E]/12 px-2.5 py-1 text-[#6AD4A5] transition-colors hover:bg-[#34B37E]/22"
                  >
                    Audit context.dev live
                  </Link>
                </div>
                <span className="hidden sm:inline">Powered by Context.dev · No signup required</span>
              </div>
            </form>
          </ScrollFadeIn>

          {/* Signature Product Window — Scroll-linked parallax centerpiece */}
          <ScrollParallax offset={22} className="mx-auto mt-10 max-w-4xl">
            <div className="overflow-hidden rounded-xl border border-white/[0.14] bg-[#1D1B19] shadow-[0_32px_90px_rgba(0,0,0,0.62)]">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FF6600] px-5 py-3 text-[#111010]">
                <span className="text-[13px] font-semibold">
                  Sample audit: nordicbrew.example.com — hidden &ldquo;Sold out&rdquo; HTML leak
                </span>
                <span className="rounded bg-[#111010] px-2.5 py-0.5 font-code text-xs text-[#EAEAE6] tabular-nums">
                  Score 34/100 · 61% lost
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.09] bg-[#EAEAE6] px-5 py-2.5 font-code text-xs text-[#111010]">
                <span>
                  <span className="font-semibold text-[#FF6600]">$</span> compare
                  https://nordicbrew.example.com/products/kettle --agent OAI-SearchBot
                </span>
                <Link
                  href="/dashboard?sample=shopify"
                  className="font-sans text-xs font-semibold text-[#111010] underline underline-offset-4 hover:text-[#FF6600]"
                >
                  Inspect full sample
                </Link>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/[0.08] md:grid-cols-2 md:divide-x md:divide-y-0">
                <div className="bg-[#181615] p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#5CD19F]">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      Browser view (JS rendered)
                    </span>
                    <span className="font-code tabular-nums">1,180 words</span>
                  </div>
                  <div className="mt-3 space-y-1.5 font-code text-xs leading-relaxed text-white/85">
                    <div>Precision Pour-Over Kettle — $168.00</div>
                    <div className="text-[#5CD19F]">Status: In Stock — Ships within 24 hours</div>
                    <div className="text-white/52">1200W PID · 3-Year Warranty · 4.9★ (412)</div>
                  </div>
                </div>

                <div className="bg-[#211E1C] p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#FF8B3D]">
                    <span className="inline-flex items-center gap-1.5">
                      <Bot className="h-3.5 w-3.5" />
                      OAI-SearchBot (raw HTML)
                    </span>
                    <span className="font-code tabular-nums">460 words (-61%)</span>
                  </div>
                  <div className="mt-3 space-y-1.5 font-code text-xs leading-relaxed text-white/75">
                    <div>Precision Pour-Over Kettle — $168.00</div>
                    <div>
                      <span className="rounded bg-[#FF6600]/22 px-1.5 py-0.5 font-medium text-[#FFA05C]">
                        &lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                      </span>
                    </div>
                    <div className="text-white/46">Loading specs... · Loading reviews...</div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollParallax>
        </div>
      </section>

      {/* AI CRAWLER COVERAGE STRIP */}
      <section className="py-12">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="rounded-2xl border border-white/[0.08] bg-[#1B1A19] px-6 py-7">
            <p className="text-center text-sm text-white/56">
              Checks live citation bots and model-training crawlers separately in every robots.txt
              audit
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CRAWLERS.map((bot, idx) => (
                <div
                  key={bot.name}
                  className="rounded-md border border-white/[0.07] bg-[#151413] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2 font-code text-xs text-white/90">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        idx < 3 ? "bg-[#34B37E]" : "bg-[#FF6600]"
                      }`}
                    />
                    <span className="truncate">{bot.name}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-white/46">{bot.role}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRODUCT WALKTHROUGH */}
      <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="max-w-2xl">
            <WordReveal
              as="h2"
              text="Exact HTML evidence and copy-paste fixes, not vague prompt scores."
              className="font-display text-3xl font-medium leading-[1.05] tracking-[-0.025em] text-white sm:text-[44px]"
            />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              {PRODUCT_PILLARS.map((pillar, idx) => {
                const active = activePillar === idx;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`relative w-full cursor-pointer rounded-lg border p-5 text-left transition-colors ${
                      active
                        ? "border-white/[0.16] bg-[#1D1B19]"
                        : "border-white/[0.07] bg-transparent hover:border-white/[0.14] hover:bg-[#191716]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pillar-top-bar"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute top-0 right-4 left-4 h-[2px] bg-[#FF6600]"
                      />
                    )}
                    <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-white">
                      {pillar.title}
                    </h3>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.25 }}
                        className="mt-2 text-sm leading-relaxed text-white/64"
                      >
                        {pillar.summary}
                      </motion.p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="grain-surface flex h-full flex-col justify-between overflow-hidden rounded-xl border border-white/[0.12] bg-[#1D1B19] p-6 sm:p-8">
                <div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPillar.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-white">
                        {currentPillar.title}
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-relaxed text-white/68">
                        {currentPillar.summary}
                      </p>

                      <div className="mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#25221F]">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-code text-xs text-white/55">
                          <span className="inline-flex items-center gap-2">
                            <Terminal className="h-3.5 w-3.5 text-[#FF6600]" />
                            {currentPillar.previewTitle}
                          </span>
                        </div>
                        <div className="space-y-2 p-4 font-code text-xs leading-relaxed">
                          {currentPillar.previewLines.map((line, i) => (
                            <div
                              key={i}
                              className={
                                line.kind === "bot"
                                  ? "text-[#FF8B3D]"
                                  : line.kind === "human"
                                    ? "text-[#5CD19F]"
                                    : "text-white/70"
                              }
                            >
                              {line.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5 text-sm">
                  <span className="text-white/50">
                    Works on Shopify, Next.js, Webflow, WordPress, and custom stacks
                  </span>
                  <Link
                    href="/dashboard"
                    className="shrink-0 font-medium text-[#FF6600] hover:text-[#FF8B3D]"
                  >
                    Open dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC EVIDENCE SPREAD (Taste Skill: focal card beside stacked facts, no equal trio) */}
      <section className="grain-surface border-y border-white/[0.08] bg-[#1B1A19] py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="max-w-xl">
            <WordReveal
              as="h2"
              text="Three technical leaks quietly hiding stores from AI buyers."
              className="font-display text-3xl font-medium leading-[1.06] tracking-[-0.025em] text-white sm:text-[42px]"
            />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Dominant Focal Evidence Card (7 cols) */}
            <ScrollFadeIn className="flex flex-col justify-between rounded-xl border border-white/[0.12] bg-[#1D1B19] p-8 lg:col-span-7">
              <div>
                <span className="text-sm font-medium text-white/54">
                  Sample Shopify Dawn product audit
                </span>
                <div className="font-display mt-5 tabular-nums text-6xl font-medium tracking-[-0.03em] text-[#FF6600] sm:text-7xl">
                  61%
                </div>
                <h3 className="font-display mt-3 text-2xl font-medium tracking-[-0.02em] text-white">
                  Visible page copy missing from raw non-JS HTML
                </h3>
                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/66">
                  In our sample storefront comparison, browsers render 1,180 words of specs,
                  warranty terms, and customer reviews while raw OAI-SearchBot HTML returns only
                  460 words.
                </p>
              </div>
              <div className="mt-8 border-t border-white/[0.08] pt-4 font-code text-xs text-white/48">
                Measured by comparing Context.dev rendered Markdown against raw HTTP HTML
              </div>
            </ScrollFadeIn>

            {/* Stacked Secondary Findings (5 cols) */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <ScrollFadeIn
                delay={0.08}
                className="flex-1 rounded-xl border border-[#4B55E8]/45 bg-[#191B2D] p-7"
              >
                <div className="font-display text-3xl font-medium tracking-[-0.02em] text-white">
                  Hidden &ldquo;Sold out&rdquo; HTML
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  CSS-hidden badge nodes stay in raw Shopify markup, leading non-JS shopping
                  crawlers to mark in-stock items unavailable. One server-side Liquid guard removes
                  it cleanly.
                </p>
              </ScrollFadeIn>

              <ScrollFadeIn
                delay={0.14}
                className="flex-1 rounded-xl border border-white/[0.12] bg-[#1D1B19] p-7"
              >
                <div className="font-display text-3xl font-medium tracking-[-0.02em] text-[#5CD19F]">
                  5-file fix kit export
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-white/66">
                  Every scan generates tailored Liquid, robots.txt, /llms.txt, JSON-LD, and a
                  client-ready outreach email you can copy or export as a .zip bundle.
                </p>
              </ScrollFadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* FRAMED LIGHT-FOG PATCH CODE SHOWCASE */}
      <section id="patch-kit" className="grain-surface scroll-mt-20 bg-[#1F1E1C] py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="mx-auto max-w-4xl rounded-xl bg-[#EAEAE6] p-5 text-[#111010] shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <WordReveal
                  as="h2"
                  tone="dark"
                  text="Ship exact fixes instead of writing tickets."
                  className="font-display text-3xl font-medium tracking-[-0.025em] text-[#111010] sm:text-[38px]"
                />
                <p className="mt-1.5 text-sm text-[#111010]/68">
                  Sample patch output generated from the NordicBrew Shopify Dawn audit.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CODE_TABS.map((tab) => {
                  const active = activeCodeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCodeTab(tab.id)}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#111010] text-white"
                          : "bg-black/[0.07] text-[#111010]/72 hover:bg-black/[0.13] hover:text-[#111010]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg bg-[#25221F] text-white">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-code text-xs text-white/58">
                <span className="inline-flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-[#FF6600]" />
                  {currentCode.filename}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/[0.12] bg-[#1D1B19] px-2.5 py-1 text-xs text-white/85 hover:text-white"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3 w-3 text-[#5CD19F]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy file
                    </>
                  )}
                </button>
              </div>
              <pre className="code-scroll max-h-80 overflow-auto p-5 font-code text-[13px] leading-relaxed text-white/90">
                {currentCode.code}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </section>

      {/* LIGHT-FOG FINAL CTA */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          <div className="rounded-xl bg-[#EAEAE6] p-8 text-[#111010] sm:p-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <WordReveal
                  as="h2"
                  tone="dark"
                  text="Audit your first URL in the observatory."
                  className="font-display text-3xl font-medium leading-[1.02] tracking-[-0.025em] text-[#111010] sm:text-[48px]"
                />
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#111010]/72">
                  Run free live comparisons right inside the CrawlMirror dashboard, inspect raw
                  HTML evidence, and unlock fix kits only when you need the export.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center rounded-md bg-[#111010] px-5 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#25221F]"
                  >
                    Open dashboard
                  </Link>
                  <Link
                    href="/agency"
                    className="inline-flex items-center rounded-md border border-black/20 bg-white/75 px-5 py-3 text-[14px] font-medium text-[#111010] transition-colors hover:bg-white"
                  >
                    Open agency studio
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-lg border border-black/15 bg-[#1D1B19] p-5 text-white">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-xs text-white/58">
                    <span className="font-medium text-white">Audit workflow</span>
                    <span className="font-code text-[#5CD19F]">Context.dev live</span>
                  </div>
                  <ol className="mt-4 space-y-2.5 text-sm text-white/82">
                    <li>1. Paste any public store or pricing URL</li>
                    <li>2. Compare JS-rendered copy vs. raw AI bot HTML</li>
                    <li>3. Export the 5-file .zip patch kit or client PDF</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.09] py-10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 text-sm text-white/52 sm:px-10">
          <div>CrawlMirror — Built with Next.js, Convex, Better Auth, and Context.dev</div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/agency" className="hover:text-white">
              Agency studio
            </Link>
            <Link href="/auth" className="hover:text-white">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
