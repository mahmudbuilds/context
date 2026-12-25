"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Building2,
  Check,
  Code2,
  Copy,
  Eye,
  LayoutDashboard,
  ScanSearch,
  ShieldAlert,
  Sparkles,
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
  "OAI-SearchBot",
  "PerplexityBot",
  "Claude-SearchBot",
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
];

const PRODUCT_PILLARS = [
  {
    index: "01",
    title: "Dual-Pass Crawler Mirror Diff",
    summary:
      "We fetch every target URL twice in parallel: once via Context.dev full JS-rendered browser scraping, and once as a raw non-JS OAI-SearchBot request. See every hidden spec, price, and review side by side.",
    tag: "CONTEXT.DEV + OAI-SEARCHBOT",
    accent: "#FF6600",
    previewTitle: "LIVE DIFF · nordicbrew.example.com",
    previewLines: [
      { kind: "human", text: "✓ HUMAN (JS):  $168.00 · In Stock · 1200W PID · 412 reviews (1,180 words)" },
      { kind: "bot", text: "✕ AI BOT (RAW): Sold out · Loading specs... · Loading reviews... (460 words)" },
      { kind: "meta", text: "→ 61% content blindness gap detected in 3.8s" },
    ],
  },
  {
    index: "02",
    title: 'Shopify Dawn "Sold out" Leak Detector',
    summary:
      'Shopify Dawn and popular themes output CSS-hidden <span class="price__badge-sold-out">Sold out</span> nodes directly into raw HTML. Non-JS AI shopping crawlers ignore CSS and tell ChatGPT buyers your in-stock SKU is sold out.',
    tag: "SHOPIFY LIQUID FIX KIT",
    accent: "#FF6600",
    previewTitle: "RAW HTML NODE LEAK · snippets/price.liquid",
    previewLines: [
      { kind: "bot", text: '- <span class="badge price__badge-sold-out">Sold out</span>' },
      { kind: "human", text: "+ {%- unless target_available -%}" },
      { kind: "human", text: '+   <span class="badge price__badge-sold-out">Sold out</span>' },
      { kind: "human", text: "+ {%- endunless -%}" },
    ],
  },
  {
    index: "03",
    title: "6-Bot robots.txt & /llms.txt Guard",
    summary:
      "Stop accidentally blocking PerplexityBot and OAI-SearchBot while trying to opt out of model training. CrawlMirror audits all 6 AI agents separately and generates drop-in robots.txt + /llms.txt files.",
    tag: "LIVE SEARCH VS. TRAINING",
    accent: "#383DD9",
    previewTitle: "ROBOTS.TXT MATRIX · 6 AGENTS",
    previewLines: [
      { kind: "human", text: "User-agent: OAI-SearchBot      -> Allow: /     [LIVE SEARCH]" },
      { kind: "human", text: "User-agent: PerplexityBot      -> Allow: /     [LIVE SEARCH]" },
      { kind: "meta", text: "User-agent: GPTBot             -> Disallow: /  [TRAINING]" },
    ],
  },
  {
    index: "04",
    title: "White-Label Agency Pitch Studio",
    summary:
      "Batch-scan up to 10 prospect domains, export executive white-label client PDFs under your agency's name & color, and copy bespoke Smoking-Gun cold emails that book $2,500+ technical retainers.",
    tag: "BUILT FOR AGENCIES · $0 COGS BYO KEY",
    accent: "#66F646",
    previewTitle: "AGENCY OUTREACH · BATCH CONSOLE",
    previewLines: [
      { kind: "meta", text: "Subject: AI search crawlers see nordicbrew.com as 'Sold out'" },
      { kind: "human", text: "✓ White-label PDF generated (Northstar Search Labs)" },
      { kind: "human", text: "✓ 5-file .zip remediation bundle packaged" },
    ],
  },
];

const CODE_TABS = [
  {
    id: "liquid",
    label: "Liquid Fix",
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

      {/* Crisp 64px Top Header matching AgentMail rhythm */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#111010]/88 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-5 sm:px-10">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FF6600] text-[#111010] shadow-[0_0_20px_rgba(255,102,0,0.28)] transition-transform group-hover:scale-[1.04]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="7" height="16" rx="1.5" />
                <rect x="14" y="4" width="7" height="16" rx="1.5" strokeDasharray="2.5 2.5" />
                <line x1="12" y1="2.5" x2="12" y2="21.5" />
              </svg>
            </div>
            <span className="text-[15px] font-medium tracking-tight text-white">CrawlMirror</span>
          </Link>

          <nav className="hidden items-center gap-7 font-code text-xs uppercase tracking-[0.12em] text-white/64 md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-white">
              Engine
            </a>
            <a href="#patch-kit" className="transition-colors hover:text-white">
              Fix Kit
            </a>
            <a href="#pricing" className="transition-colors hover:text-white">
              Pricing
            </a>
            <Link href="/agency" className="transition-colors hover:text-white">
              Agency Studio
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth"
              className="hidden rounded-md border border-white/[0.12] px-3.5 py-2 font-code text-xs uppercase tracking-[0.1em] text-white/75 transition-colors hover:border-white/30 hover:text-white sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#EAEAE6] px-4 py-2 text-xs font-medium text-[#111010] transition-colors hover:bg-white"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Open Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* HERO BAND (#111010) */}
      <section className="relative overflow-hidden border-b border-white/[0.06] pb-20 pt-16 sm:pb-28 sm:pt-24">
        <OrbitalBackdrop className="absolute inset-x-0 bottom-0 h-[420px]" />

        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-md border border-[#443F3D] bg-[#1E1B19] px-3 py-1 font-code text-[11px] uppercase tracking-[0.14em] text-white/75">
                <span className="h-1.5 w-1.5 rounded-full bg-[#66F646]" />
                POWERED BY CONTEXT.DEV · LIVE NON-JS CRAWLER X-RAY
              </div>

              <WordReveal
                as="h1"
                text="See what AI crawlers read when they skip your JavaScript."
                className="mt-6 text-[42px] font-normal leading-[1.02] tracking-[-0.02em] text-white sm:text-[58px]"
              />
            </div>

            <div className="lg:col-span-4 lg:pb-1">
              <ScrollFadeIn delay={0.18}>
                <p className="text-[15px] leading-[1.5] text-white/64">
                  ChatGPT Search, Perplexity, and Claude Search do not run client JS or CSS. They
                  read Shopify Dawn&rsquo;s hidden{" "}
                  <span className="font-code text-[#FF8B3D]">&ldquo;Sold out&rdquo;</span> tags
                  literally and miss up to 74% of your pricing copy.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md bg-[#EAEAE6] px-4 py-2.5 text-sm font-medium text-[#111010] transition-colors hover:bg-white"
                  >
                    Launch Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/agency"
                    className="inline-flex items-center gap-2 rounded-md border border-[#443F3D] bg-[#1E1B19] px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:border-white/35 hover:text-white"
                  >
                    <Building2 className="h-4 w-4 text-[#FF6600]" />
                    Agency Studio
                  </Link>
                </div>
              </ScrollFadeIn>
            </div>
          </div>

          {/* Live Instant Scanner Bar */}
          <ScrollFadeIn delay={0.25} className="mt-12">
            <form
              onSubmit={handleHeroScan}
              className="mx-auto max-w-4xl rounded-lg border border-[#443F3D] bg-[#1E1B19]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex flex-1 items-center">
                  <ScanSearch className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#FF6600]" />
                  <input
                    type="text"
                    value={heroUrl}
                    onChange={(e) => setHeroUrl(e.target.value)}
                    placeholder="Paste any Shopify product, pricing page, or domain (e.g. context.dev)"
                    aria-label="Website URL to inspect"
                    className="w-full rounded-md bg-[#272320] py-3 pl-10 pr-3 font-code text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-[#FF6600]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#FF6600] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#111010] transition-colors hover:bg-[#FF7B24]"
                >
                  Run Live X-Ray
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5 pb-1 font-code text-[11px] text-white/50">
                <div className="flex flex-wrap items-center gap-2">
                  <span>PRESETS:</span>
                  <Link
                    href="/dashboard?sample=shopify"
                    className="rounded border border-white/[0.1] bg-[#272320] px-2 py-0.5 text-white/80 transition-colors hover:border-[#FF6600] hover:text-white"
                  >
                    Shopify Dawn &ldquo;Sold out&rdquo; Leak
                  </Link>
                  <Link
                    href="/dashboard?sample=saas"
                    className="rounded border border-white/[0.1] bg-[#272320] px-2 py-0.5 text-white/80 transition-colors hover:border-[#FF6600] hover:text-white"
                  >
                    JS-Blind SaaS Pricing
                  </Link>
                  <Link
                    href="/dashboard?url=https%3A%2F%2Fwww.context.dev"
                    className="rounded border border-[#66F646]/35 bg-[#66F646]/10 px-2 py-0.5 text-[#66F646] transition-colors hover:bg-[#66F646]/20"
                  >
                    Live: context.dev
                  </Link>
                </div>
                <span className="hidden sm:inline">0 SIGNUP REQUIRED · 15S DIFF</span>
              </div>
            </form>
          </ScrollFadeIn>

          {/* Tactile AgentMail-Style Centerpiece: Orange Flap / Live Diff Card */}
          <ScrollParallax offset={24} className="mx-auto mt-10 max-w-4xl">
            <div className="overflow-hidden rounded-xl border border-[#443F3D] bg-[#1E1B19] shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
              {/* Signature Signal-Orange Top Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FF6600] px-5 py-3 text-[#111010]">
                <div className="flex items-center gap-2 font-code text-xs font-semibold uppercase tracking-[0.1em]">
                  <ShieldAlert className="h-4 w-4" />
                  SMOKING GUN DETECTED · NORDICBREW.EXAMPLE.COM
                </div>
                <span className="rounded bg-[#111010] px-2.5 py-0.5 font-code text-[10px] font-medium text-[#EAEAE6]">
                  AI SCORE: 34/100 · 61% BLIND
                </span>
              </div>

              {/* Fog Integration Bar (echoes AgentMail's opened envelope strip) */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#EAEAE6] px-5 py-2.5 font-code text-xs text-[#111010]">
                <span>
                  <span className="font-semibold text-[#FF6600]">$</span> crawlmirror diff
                  https://nordicbrew.example.com/products/kettle --bot OAI-SearchBot
                </span>
                <Link
                  href="/dashboard?sample=shopify"
                  className="font-semibold underline underline-offset-4 hover:text-[#FF6600]"
                >
                  Inspect Full Diff →
                </Link>
              </div>

              {/* Split Preview Pane */}
              <div className="grid grid-cols-1 divide-y divide-white/[0.08] md:grid-cols-2 md:divide-x md:divide-y-0">
                <div className="bg-[#1A1816] p-5">
                  <div className="flex items-center justify-between font-code text-[11px] text-[#66F646]">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      HUMAN BROWSER (JS-RENDERED)
                    </span>
                    <span>1,180 WORDS</span>
                  </div>
                  <div className="mt-3 space-y-1.5 font-code text-xs leading-relaxed text-white/85">
                    <div>Precision Pour-Over Kettle — $168.00</div>
                    <div className="text-[#66F646]">Status: In Stock — Ships within 24h</div>
                    <div className="text-white/55">1200W PID · 3-Year Warranty · 4.9★ (412)</div>
                  </div>
                </div>

                <div className="bg-[#231F1D] p-5">
                  <div className="flex items-center justify-between font-code text-[11px] text-[#FF8B3D]">
                    <span className="inline-flex items-center gap-1.5">
                      <Bot className="h-3.5 w-3.5" />
                      OAI-SEARCHBOT (RAW HTML)
                    </span>
                    <span>460 WORDS (-61%)</span>
                  </div>
                  <div className="mt-3 space-y-1.5 font-code text-xs leading-relaxed text-white/75">
                    <div>Precision Pour-Over Kettle — $168.00</div>
                    <div>
                      <span className="rounded bg-[#FF6600]/25 px-1.5 py-0.5 font-semibold text-[#FF9955]">
                        &lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                      </span>
                    </div>
                    <div className="text-white/45">Loading specs... · Loading reviews...</div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollParallax>
        </div>
      </section>

      {/* AI CRAWLER LOGO STRIP (#1F1E1E rounded-3xl container) */}
      <section className="py-12">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <ScrollFadeIn className="rounded-3xl border border-white/[0.08] bg-[#1F1E1E] px-6 py-7">
            <div className="text-center font-code text-[11px] uppercase tracking-[0.18em] text-white/48">
              AUDITING LIVE CITATION &amp; TRAINING ACCESS ACROSS EVERY MAJOR AI AGENT
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CRAWLERS.map((bot, idx) => (
                <div
                  key={bot}
                  className="flex items-center justify-center gap-2 rounded-md border border-white/[0.07] bg-[#161514] px-3 py-2.5 font-code text-xs text-white/80"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      idx < 3 ? "bg-[#66F646]" : "bg-[#FF6600]"
                    }`}
                  />
                  {bot}
                </div>
              ))}
            </div>
          </ScrollFadeIn>
        </div>
      </section>

      {/* INTERACTIVE NUMBERED PRODUCT SECTION (01–04) */}
      <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="max-w-2xl">
            <div className="font-code text-[11px] uppercase tracking-[0.16em] text-[#FF6600]">
              DETERMINISTIC INFRASTRUCTURE · ZERO GUESSWORK
            </div>
            <WordReveal
              as="h2"
              text="Not another prompt-tracking dashboard. Exact HTML proof and drop-in fixes."
              className="mt-3 text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-[42px]"
            />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Vertical Tabs (01–04) */}
            <div className="space-y-2 lg:col-span-5">
              {PRODUCT_PILLARS.map((pillar, idx) => {
                const active = activePillar === idx;
                return (
                  <button
                    key={pillar.index}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`relative w-full cursor-pointer rounded-lg border p-5 text-left transition-colors ${
                      active
                        ? "border-[#443F3D] bg-[#1E1B19]"
                        : "border-white/[0.06] bg-transparent hover:border-white/[0.14] hover:bg-[#1A1817]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pillar-top-bar"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute top-0 right-4 left-4 h-[2px] bg-[#FF6600]"
                      />
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-code text-xs ${
                          active ? "text-[#FF6600]" : "text-white/40"
                        }`}
                      >
                        {pillar.index}
                      </span>
                      <span className="font-code text-[10px] uppercase tracking-[0.14em] text-white/40">
                        {pillar.tag}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-medium text-white">{pillar.title}</h3>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.28 }}
                        className="mt-2 text-xs leading-relaxed text-white/64"
                      >
                        {pillar.summary}
                      </motion.p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Tactile Diagram Card */}
            <div className="lg:col-span-7">
              <div className="grain-surface flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#443F3D] bg-[#1E1B19] p-6 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <span className="font-code text-xs uppercase tracking-[0.14em] text-[#FF6600]">
                      MODULE {currentPillar.index} · {currentPillar.tag}
                    </span>
                    <span className="font-code text-[11px] text-white/40">
                      {"{deterministic: true}"}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPillar.index}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-6"
                    >
                      <h3 className="text-2xl font-normal tracking-tight text-white">
                        {currentPillar.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-white/68">
                        {currentPillar.summary}
                      </p>

                      {/* Tactile Dark Terminal Output Box */}
                      <div className="mt-6 overflow-hidden rounded-lg border border-white/[0.1] bg-[#272320] shadow-[1px_1px_0_rgba(255,255,255,0.12)]">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-code text-[11px] text-white/50">
                          <span className="inline-flex items-center gap-2">
                            <Terminal className="h-3.5 w-3.5 text-[#FF6600]" />
                            {currentPillar.previewTitle}
                          </span>
                          <span>VERIFIED</span>
                        </div>
                        <div className="space-y-2 p-4 font-code text-xs leading-relaxed">
                          {currentPillar.previewLines.map((line, i) => (
                            <div
                              key={i}
                              className={
                                line.kind === "bot"
                                  ? "text-[#FF8B3D]"
                                  : line.kind === "human"
                                    ? "text-[#66F646]"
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

                <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5">
                  <span className="font-code text-[11px] text-white/48">
                    BUILT FOR NEXT.JS, SHOPIFY, WEBFLOW &amp; WORDPRESS
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 font-code text-xs font-medium uppercase tracking-wider text-[#FF6600] hover:text-[#FF8B3D]"
                  >
                    Open Live Tool
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAGGERED SCALE STATS BAND (#1C1B1A + scroll-driven parallax) */}
      <section className="grain-surface border-y border-white/[0.06] bg-[#1C1B1A] py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="max-w-xl">
            <div className="font-code text-[11px] uppercase tracking-[0.16em] text-[#FF6600]">
              THE SILENT REVENUE LEAK
            </div>
            <WordReveal
              as="h2"
              text="Why brands lose ChatGPT & Perplexity buyers without realizing it."
              className="mt-3 text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-white sm:text-[40px]"
            />
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            <ScrollParallax offset={18}>
              <div className="flex h-full flex-col justify-between rounded-lg border border-[#443F3D] bg-[#1E1B19] p-7">
                <div className="font-code text-[11px] uppercase tracking-[0.14em] text-white/45">
                  01 · JS HYDRATION LOSS
                </div>
                <div className="my-8">
                  <div className="tabular-nums text-5xl font-normal tracking-tight text-[#FF6600] sm:text-6xl">
                    61%
                  </div>
                  <div className="mt-2 text-sm text-white/75">
                    Average commercial copy, specs, and review text missing when non-JS AI bots
                    fetch client-rendered pages.
                  </div>
                </div>
                <div className="font-code text-[11px] text-white/40">
                  Measured across Context.dev vs raw HTTP
                </div>
              </div>
            </ScrollParallax>

            <ScrollParallax offset={-18}>
              <div className="flex h-full flex-col justify-between rounded-lg border border-[#383DD9]/70 bg-[#1A1B2E] p-7 md:mt-8">
                <div className="font-code text-[11px] uppercase tracking-[0.14em] text-[#9AA0FF]">
                  02 · SHOPIFY DAWN BUG
                </div>
                <div className="my-8">
                  <div className="tabular-nums text-5xl font-normal tracking-tight text-white sm:text-6xl">
                    &ldquo;Sold out&rdquo;
                  </div>
                  <div className="mt-2 text-sm text-white/80">
                    Hidden CSS badge markup printed into raw HTML on in-stock Shopify products —
                    tricking AI shopping crawlers.
                  </div>
                </div>
                <div className="font-code text-[11px] text-[#9AA0FF]">
                  Fixed in 1 copy-paste Liquid guard
                </div>
              </div>
            </ScrollParallax>

            <ScrollParallax offset={24}>
              <div className="flex h-full flex-col justify-between rounded-lg border border-[#443F3D] bg-[#1E1B19] p-7 md:mt-16">
                <div className="font-code text-[11px] uppercase tracking-[0.14em] text-[#66F646]">
                  03 · TIME TO PATCH
                </div>
                <div className="my-8">
                  <div className="tabular-nums text-5xl font-normal tracking-tight text-[#66F646] sm:text-6xl">
                    15s
                  </div>
                  <div className="mt-2 text-sm text-white/75">
                    From pasting a domain to exporting a 5-file .zip Fix Kit and white-label client
                    PDF teardown.
                  </div>
                </div>
                <div className="font-code text-[11px] text-white/40">
                  Zero monthly subscription required
                </div>
              </div>
            </ScrollParallax>
          </div>
        </div>
      </section>

      {/* FRAMED CODE SHOWCASE (#1F1E1E + #EAEAE6 Fog Frame matching AgentMail!) */}
      <section id="patch-kit" className="grain-surface scroll-mt-20 bg-[#1F1E1E] py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-10">
          <div className="mx-auto max-w-4xl rounded-xl bg-[#EAEAE6] p-5 text-[#111010] shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-code text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF6600]">
                  DROP-IN REMEDIATION BUNDLE
                </div>
                <WordReveal
                  as="h2"
                  tone="dark"
                  text="Ship exact fixes in minutes."
                  className="mt-1.5 text-3xl font-normal tracking-[-0.02em] text-[#111010] sm:text-[36px]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CODE_TABS.map((tab) => {
                  const active = activeCodeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCodeTab(tab.id)}
                      className={`cursor-pointer rounded-md px-3 py-1.5 font-code text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#111010] text-white"
                          : "bg-black/[0.06] text-[#111010]/70 hover:bg-black/[0.12] hover:text-[#111010]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-lg bg-[#272320] text-white shadow-[1px_1px_0_rgba(255,255,255,0.16)]">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-code text-xs text-white/55">
                <span className="inline-flex items-center gap-2">
                  <Code2 className="h-3.5 w-3.5 text-[#FF6600]" />
                  <span className="text-[#FF6600]">$</span> {currentCode.filename}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/[0.12] bg-[#1E1B19] px-2.5 py-1 text-[11px] text-white/80 hover:text-white"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3 w-3 text-[#66F646]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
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

      {/* PRICING BAND (#111010) */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </section>

      {/* HIGH-CONTRAST LIGHT INVERSION CTA (#EAEAE6 Fog Card matching AgentMail finale) */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-10">
          <ScrollFadeIn className="relative overflow-hidden rounded-xl bg-[#EAEAE6] p-8 text-[#111010] sm:p-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 font-code text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF6600]">
                  <Sparkles className="h-3.5 w-3.5" />
                  START AUDITING IN SECONDS
                </div>
                <WordReveal
                  as="h2"
                  tone="dark"
                  text="Stop losing AI buyers to invisible JavaScript."
                  className="mt-3 text-3xl font-normal leading-[1.02] tracking-[-0.02em] text-[#111010] sm:text-[48px]"
                />
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#111010]/70">
                  Open the modern CrawlMirror Observatory dashboard to run unlimited free instant
                  X-Rays, inspect live HTML leaks, and export white-label client teardowns.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-md bg-[#111010] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#272320]"
                  >
                    Open X-Ray Dashboard
                    <ArrowRight className="h-4 w-4 text-[#FF6600]" />
                  </Link>
                  <Link
                    href="/agency"
                    className="inline-flex items-center gap-2 rounded-md border border-black/20 bg-white/70 px-5 py-3 text-sm font-medium text-[#111010] transition-colors hover:bg-white"
                  >
                    Open Agency Studio
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-lg border border-black/15 bg-[#1E1B19] p-5 text-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-code text-[11px] text-white/50">
                    <span>CRAWLMIRROR OBSERVATORY</span>
                    <span className="text-[#66F646]">● READY</span>
                  </div>
                  <div className="mt-4 space-y-2.5 font-code text-xs">
                    <div className="text-white/85">
                      <span className="text-[#FF6600]">01</span> Paste any URL or Shopify SKU
                    </div>
                    <div className="text-white/85">
                      <span className="text-[#FF6600]">02</span> Inspect JS vs. Non-JS Diff
                    </div>
                    <div className="text-white/85">
                      <span className="text-[#FF6600]">03</span> Export .zip Fix Kit or Client PDF
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollFadeIn>
        </div>
      </section>

      {/* FOOTER (#111010) */}
      <footer className="border-t border-white/[0.08] py-10">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 font-code text-xs uppercase tracking-[0.1em] text-white/48 sm:px-10">
          <div>CRAWLMIRROR · NEXT.JS + CONVEX + BETTER AUTH + CONTEXT.DEV</div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/agency" className="hover:text-white">
              Agency Studio
            </Link>
            <Link href="/auth" className="hover:text-white">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
