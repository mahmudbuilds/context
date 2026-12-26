"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  Code2,
  Copy,
  Eye,
  FileCode2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  EASE_OUT_EXPO,
  HeroFadeIn,
  SPRING_SNAPPY,
  ScrollFadeIn,
  ScrollProgressBar,
  StaggerGroup,
  StaggerItem,
} from "./ScrollReveal";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";

const LIVE_SEARCH_BOTS = [
  { name: "OAI-SearchBot", label: "ChatGPT Search" },
  { name: "PerplexityBot", label: "Perplexity" },
  { name: "Claude-SearchBot", label: "Claude Search" },
];

const TRAINING_BOTS = [
  { name: "GPTBot", label: "OpenAI training" },
  { name: "ClaudeBot", label: "Anthropic training" },
  { name: "Google-Extended", label: "Gemini training" },
];

const STEPS = [
  {
    id: "compare",
    step: "01",
    title: "Compare browser vs. AI view",
    caption:
      "We fetch your page twice in parallel—once with JavaScript rendered and once as raw HTML—so you immediately see what disappears.",
    previewLabel: "Word count comparison · nordicbrew.example.com",
    previewType: "diff" as const,
  },
  {
    id: "leaks",
    step: "02",
    title: "Spot hidden Shopify 'Sold out' leaks",
    caption:
      "Themes like Shopify Dawn hide Sold out badges with CSS. Non-JS AI shopping crawlers ignore CSS and tell shoppers your item is out of stock.",
    previewLabel: "Raw HTML caught by OAI-SearchBot",
    previewType: "leak" as const,
  },
  {
    id: "fix",
    step: "03",
    title: "Copy & paste the exact fixes",
    caption:
      "Download a tailored fix kit with Liquid guards, a clean robots.txt, /llms.txt, and JSON-LD schema—plus a branded PDF for clients.",
    previewLabel: "Included in every generated fix kit",
    previewType: "kit" as const,
  },
];

const CODE_TABS = [
  {
    id: "liquid",
    label: "Shopify Liquid",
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
  const [activeStep, setActiveStep] = useState(0);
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

  const currentStep = STEPS[activeStep];
  const currentCode = CODE_TABS.find((t) => t.id === activeCodeTab) ?? CODE_TABS[0];

  return (
    <div className="min-h-screen bg-[#0C0C0E] text-[#F5F5F7]">
      <ScrollProgressBar />

      {/* Clean Sticky Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.07] bg-[#0C0C0E]/82 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6B2C] text-[#0C0C0E]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-[18px] w-[18px]"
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
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-white">
              CrawlMirror
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 text-[14px] font-medium text-zinc-400 md:flex"
          >
            <a href="#how-it-works" className="transition-colors hover:text-white">
              How it works
            </a>
            <a href="#fix-kit" className="transition-colors hover:text-white">
              Fix kit
            </a>
            <a href="#pricing" className="transition-colors hover:text-white">
              Pricing
            </a>
            <Link href="/agency" className="transition-colors hover:text-white">
              Agency
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/auth"
              className="hidden px-3 py-2 text-[14px] font-medium text-zinc-400 transition-colors hover:text-white sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F4F5] px-4 py-2 text-[14px] font-semibold text-[#0C0C0E] transition-all duration-150 hover:bg-white active:scale-[0.98]"
            >
              Open dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO — Centered, Calm, Immediate Utility */}
      <section className="relative overflow-hidden pb-24 pt-20 sm:pb-32 sm:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
          style={{
            background:
              "radial-gradient(58% 48% at 50% 0%, rgba(255, 107, 44, 0.09) 0%, rgba(12, 12, 14, 0) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <HeroFadeIn blur>
              <h1 className="text-[40px] font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-[56px] lg:text-[62px]">
                See your website the way AI search sees it.
              </h1>
            </HeroFadeIn>

            <HeroFadeIn delay={0.08}>
              <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.6] text-zinc-400 sm:text-[18px]">
                ChatGPT, Perplexity, and Claude read raw HTML without running JavaScript. Paste any
                link to see what&apos;s missing and get ready-to-paste fixes in seconds.
              </p>
            </HeroFadeIn>

            {/* Primary URL Check Bar */}
            <HeroFadeIn delay={0.14} className="mx-auto mt-9 max-w-2xl">
              <form
                onSubmit={handleHeroScan}
                className="rounded-2xl border border-white/[0.11] bg-[#141418] p-2 shadow-[0_24px_64px_rgba(0,0,0,0.5)] transition-colors focus-within:border-[#FF6B2C]/55"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex flex-1 items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      value={heroUrl}
                      onChange={(e) => setHeroUrl(e.target.value)}
                      placeholder="Paste any website or Shopify product URL (e.g. context.dev)"
                      aria-label="Website URL to audit"
                      className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-[15px] text-white placeholder:text-zinc-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-[14px] font-semibold text-[#0C0C0E] transition-all duration-150 hover:bg-[#FF7E47] active:scale-[0.985]"
                  >
                    Check my site
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] text-zinc-500">
                <span>Try an example:</span>
                <Link
                  href="/dashboard?sample=shopify"
                  className="rounded-full border border-white/[0.08] bg-[#16161A] px-3 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                >
                  Shopify store
                </Link>
                <Link
                  href="/dashboard?sample=saas"
                  className="rounded-full border border-white/[0.08] bg-[#16161A] px-3 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                >
                  SaaS pricing page
                </Link>
                <Link
                  href="/dashboard?url=https%3A%2F%2Fwww.context.dev"
                  className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-emerald-300 transition-colors hover:bg-emerald-500/15"
                >
                  Live scan: context.dev
                </Link>
              </div>
            </HeroFadeIn>
          </div>

          {/* Instant Visual Comparison Window */}
          <HeroFadeIn delay={0.22} yOffset={20} className="mx-auto mt-14 max-w-4xl">
            <div className="surface-elevated overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-white/[0.07] bg-[#131317] px-4 py-3.5 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF6B2C]" />
                  <span className="truncate font-code text-zinc-300">
                    nordicbrew.example.com/products/kettle
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-[13px]">
                  <span className="whitespace-nowrap font-code font-medium text-[#FF8F5C] tabular-nums">
                    Score 34/100 · 61% hidden
                  </span>
                  <Link
                    href="/dashboard?sample=shopify"
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-white transition-colors hover:text-[#FF8F5C]"
                  >
                    Full report
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/[0.07] md:grid-cols-2 md:divide-x md:divide-y-0">
                {/* Browser Side */}
                <div className="bg-[#151519] p-6 sm:p-7">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="inline-flex items-center gap-2 font-medium text-emerald-300">
                      <Eye className="h-4 w-4" />
                      What shoppers see
                    </span>
                    <span className="font-code text-[12px] text-zinc-400 tabular-nums">
                      1,180 words
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5 rounded-xl border border-white/[0.06] bg-[#101013] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[15px] font-medium text-white">
                        Precision Pour-Over Kettle
                      </span>
                      <span className="font-code text-[14px] font-medium text-white tabular-nums">
                        $168.00
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[12px] font-medium text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      In Stock · Ships within 24 hours
                    </div>
                    <p className="text-[13px] leading-relaxed text-zinc-400">
                      1200W PID temperature control · 3-Year Warranty · 4.9★ from 412 verified
                      barista reviews.
                    </p>
                  </div>
                </div>

                {/* AI Crawler Side */}
                <div className="bg-[#171518] p-6 sm:p-7">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="inline-flex items-center gap-2 font-medium text-[#FF8F5C]">
                      <Bot className="h-4 w-4" />
                      What AI crawlers read
                    </span>
                    <span className="font-code text-[12px] text-[#FF8F5C] tabular-nums">
                      460 words (-61%)
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5 rounded-xl border border-[#FF6B2C]/20 bg-[#101013] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[15px] font-medium text-zinc-300">
                        Precision Pour-Over Kettle
                      </span>
                      <span className="font-code text-[14px] text-zinc-400 tabular-nums">
                        $168.00
                      </span>
                    </div>
                    <div className="rounded-lg bg-[#FF6B2C]/12 px-3 py-2 font-code text-[12px] text-[#FF9B6E] ring-1 ring-[#FF6B2C]/25">
                      &lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                    </div>
                    <p className="font-code text-[12px] leading-relaxed text-zinc-500">
                      Loading technical specs… · Loading reviews…
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </HeroFadeIn>
        </div>
      </section>

      {/* HOW IT WORKS — Clean 3-Step Interactive Switcher */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-t border-white/[0.06] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollFadeIn className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Three steps from blind spots to working fixes.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-zinc-400">
              No tracking pixels or theme permissions needed. Paste any public link and inspect the
              exact HTML crawlers receive.
            </p>
          </ScrollFadeIn>

          <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-3 lg:col-span-5">
              {STEPS.map((item, idx) => {
                const active = activeStep === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`relative w-full cursor-pointer rounded-2xl border p-5 text-left transition-all duration-200 ${
                      active
                        ? "border-white/[0.14] bg-[#16161A]"
                        : "border-transparent bg-transparent hover:border-white/[0.07] hover:bg-[#131317]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landing-step-indicator"
                        transition={SPRING_SNAPPY}
                        className="absolute top-4 bottom-4 left-0 w-[3px] rounded-r-full bg-[#FF6B2C]"
                      />
                    )}
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-code text-[12px] font-medium ${
                          active ? "text-[#FF8F5C]" : "text-zinc-500"
                        }`}
                      >
                        {item.step}
                      </span>
                      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 pl-7 text-[14px] leading-relaxed text-zinc-400">
                      {item.caption}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="surface-elevated overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#131317] px-5 py-3.5 text-[13px] text-zinc-400">
                  <span className="font-code text-[12px]">{currentStep.previewLabel}</span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 font-medium text-[#FF8F5C] hover:text-[#FFA57B]"
                  >
                    Try it live
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="min-h-[300px] p-6 sm:p-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStep.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    >
                      {currentStep.previewType === "diff" && (
                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center justify-between text-[14px]">
                              <span className="font-medium text-white">
                                Browser (JavaScript rendered)
                              </span>
                              <span className="font-code text-emerald-300 tabular-nums">
                                1,180 words
                              </span>
                            </div>
                            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                                className="h-full rounded-full bg-emerald-400"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[14px]">
                              <span className="font-medium text-white">
                                AI Crawler (Raw non-JS HTML)
                              </span>
                              <span className="font-code text-[#FF8F5C] tabular-nums">
                                460 words · 61% lost
                              </span>
                            </div>
                            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "39%" }}
                                transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT_EXPO }}
                                className="h-full rounded-full bg-[#FF6B2C]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                            <div className="rounded-xl border border-white/[0.07] bg-[#101013] p-4">
                              <div className="text-[12px] text-zinc-500">Missing from AI view</div>
                              <div className="mt-1 text-[14px] font-medium text-white">
                                Specs tab, warranty &amp; 412 reviews
                              </div>
                            </div>
                            <div className="rounded-xl border border-white/[0.07] bg-[#101013] p-4">
                              <div className="text-[12px] text-zinc-500">Platform detected</div>
                              <div className="mt-1 text-[14px] font-medium text-white">
                                Shopify Dawn storefront
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {currentStep.previewType === "leak" && (
                        <div className="space-y-4">
                          <div className="rounded-xl border border-[#FF6B2C]/25 bg-[#FF6B2C]/[0.06] p-4">
                            <div className="text-[12px] font-medium text-[#FF8F5C]">
                              Before — Hidden via CSS, still read by bots
                            </div>
                            <pre className="mt-2 overflow-x-auto font-code text-[13px] leading-relaxed text-zinc-200">
                              {`<span class="badge price__badge-sold-out">\n  Sold out\n</span>`}
                            </pre>
                          </div>

                          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                            <div className="text-[12px] font-medium text-emerald-300">
                              After — Server-side Liquid guard
                            </div>
                            <pre className="mt-2 overflow-x-auto font-code text-[13px] leading-relaxed text-zinc-200">
                              {`{%- unless product.available -%}\n  <span class="badge price__badge-sold-out">Sold out</span>\n{%- endunless -%}`}
                            </pre>
                          </div>
                        </div>
                      )}

                      {currentStep.previewType === "kit" && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {[
                            {
                              icon: FileCode2,
                              name: "snippets/price.liquid",
                              desc: "Removes false Sold out markup",
                            },
                            {
                              icon: ShieldCheck,
                              name: "robots.txt",
                              desc: "Allows live search, controls training",
                            },
                            {
                              icon: Code2,
                              name: "public/llms.txt",
                              desc: "Clean product & pricing summary",
                            },
                            {
                              icon: Sparkles,
                              name: "schema-jsonld.html",
                              desc: "Structured Product & Offer data",
                            },
                          ].map((file) => {
                            const Icon = file.icon;
                            return (
                              <div
                                key={file.name}
                                className="rounded-xl border border-white/[0.07] bg-[#101013] p-4"
                              >
                                <div className="flex items-center gap-2 font-code text-[13px] font-medium text-white">
                                  <Icon className="h-4 w-4 text-[#FF8F5C]" />
                                  {file.name}
                                </div>
                                <p className="mt-1.5 text-[13px] text-zinc-400">{file.desc}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GENERATED FIX KIT PREVIEW */}
      <section id="fix-kit" className="scroll-mt-20 border-t border-white/[0.06] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollFadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Ready-to-paste code, not vague checklists.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-zinc-400">
              Every audit outputs clean files tailored to your URL so you can copy, paste, and
              verify in minutes.
            </p>
          </ScrollFadeIn>

          <ScrollFadeIn delay={0.08} className="mx-auto mt-10 max-w-4xl">
            <div className="surface-elevated overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#131317] px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-1">
                  {CODE_TABS.map((tab) => {
                    const active = activeCodeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveCodeTab(tab.id)}
                        className={`relative cursor-pointer rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                          active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="landing-code-tab"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-lg bg-white/[0.09]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1C1C22] px-3 py-1.5 text-[12px] font-medium text-zinc-200 transition-colors hover:border-white/20 hover:text-white active:scale-[0.98]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy snippet
                    </>
                  )}
                </button>
              </div>

              <div className="border-b border-white/[0.06] bg-[#111114] px-5 py-2 font-code text-[12px] text-zinc-500">
                {currentCode.filename}
              </div>

              <AnimatePresence mode="wait">
                <motion.pre
                  key={currentCode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  className="code-scroll max-h-80 overflow-auto bg-[#101013] p-6 font-code text-[13px] leading-[1.7] text-zinc-200"
                >
                  {currentCode.code}
                </motion.pre>
              </AnimatePresence>
            </div>
          </ScrollFadeIn>
        </div>
      </section>

      {/* CRAWLER COVERAGE — Simple Two-Group Split */}
      <section className="border-t border-white/[0.06] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollFadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
              Separate live AI search from model training.
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-400">
              Blocking training crawlers often blocks ChatGPT Search and Perplexity by accident. We
              check all six bots individually.
            </p>
          </ScrollFadeIn>

          <StaggerGroup className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
            <StaggerItem className="surface-card rounded-2xl p-6">
              <div className="flex items-center gap-2 text-[13px] font-medium text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live search &amp; citations (recommended open)
              </div>
              <div className="mt-4 space-y-2.5">
                {LIVE_SEARCH_BOTS.map((bot) => (
                  <div
                    key={bot.name}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#101013] px-4 py-2.5 text-[13px]"
                  >
                    <span className="font-code font-medium text-white">{bot.name}</span>
                    <span className="text-zinc-400">{bot.label}</span>
                  </div>
                ))}
              </div>
            </StaggerItem>

            <StaggerItem className="surface-card rounded-2xl p-6">
              <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-[#FF6B2C]" />
                Model training crawlers (optional control)
              </div>
              <div className="mt-4 space-y-2.5">
                {TRAINING_BOTS.map((bot) => (
                  <div
                    key={bot.name}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#101013] px-4 py-2.5 text-[13px]"
                  >
                    <span className="font-code font-medium text-white">{bot.name}</span>
                    <span className="text-zinc-400">{bot.label}</span>
                  </div>
                ))}
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* PRICING */}
      <section className="border-t border-white/[0.06] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </section>

      {/* QUIET CLOSING CTA */}
      <section className="border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <ScrollFadeIn>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Check your first page in 10 seconds.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[16px] leading-relaxed text-zinc-400">
              No credit card or account required to run a live scan. Open the dashboard and paste
              any URL.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-3 text-[14px] font-semibold text-[#0C0C0E] transition-all duration-150 hover:bg-[#FF7E47] active:scale-[0.985]"
              >
                Open dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/agency"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#16161A] px-6 py-3 text-[14px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                Agency studio
              </Link>
            </div>
          </ScrollFadeIn>
        </div>
      </section>

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-white/[0.07] py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-[13px] text-zinc-500 sm:px-8">
          <span>CrawlMirror · AI-crawler visibility checks &amp; fix kits</span>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="transition-colors hover:text-zinc-200">
              Dashboard
            </Link>
            <Link href="/agency" className="transition-colors hover:text-zinc-200">
              Agency
            </Link>
            <Link href="/auth" className="transition-colors hover:text-zinc-200">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
