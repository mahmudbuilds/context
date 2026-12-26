"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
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
  DotMatrixHorizon,
  EASE_OUT_EXPO,
  HairlineDivider,
  HeroFadeIn,
  SPRING_SNAPPY,
  ScrollFadeIn,
  ScrollProgressBar,
  ScrollScaleStage,
} from "./ScrollReveal";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";

const LIVE_SEARCH_BOTS = [
  { name: "OAI-SearchBot", label: "ChatGPT Search", status: "Allowed" },
  { name: "PerplexityBot", label: "Perplexity", status: "Allowed" },
  { name: "Claude-SearchBot", label: "Claude Search", status: "Allowed" },
];

const TRAINING_BOTS = [
  { name: "GPTBot", label: "OpenAI training", status: "Controlled" },
  { name: "ClaudeBot", label: "Anthropic training", status: "Controlled" },
  { name: "Google-Extended", label: "Gemini training", status: "Controlled" },
];

const STEPS = [
  {
    id: "compare",
    step: "01",
    title: "Compare browser vs. AI view",
    caption:
      "We fetch your page twice in parallel—once with JavaScript rendered and once as raw HTML—so you immediately see what disappears before bots ever parse a word.",
    previewLabel: "Word retention · nordicbrew.example.com",
    previewType: "diff" as const,
  },
  {
    id: "leaks",
    step: "02",
    title: "Spot hidden Shopify 'Sold out' leaks",
    caption:
      "Themes like Shopify Dawn hide Sold out badges with CSS. Non-JS AI shopping crawlers ignore stylesheets and tell shoppers your in-stock flagship item is unavailable.",
    previewLabel: "Raw HTML caught by OAI-SearchBot",
    previewType: "leak" as const,
  },
  {
    id: "fix",
    step: "03",
    title: "Copy & paste the exact fixes",
    caption:
      "Download a tailored 5-file fix kit with Liquid guards, a clean robots.txt, /llms.txt, and JSON-LD schema—plus a white-label PDF ready for clients.",
    previewLabel: "Generated fix kit manifest",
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

type HeroLens = "split" | "shopper" | "crawler";

export function LandingExperience() {
  const router = useRouter();
  const { scrollY } = useScroll();
  const [navScrolled, setNavScrolled] = useState(false);
  const [heroUrl, setHeroUrl] = useState("");
  const [heroLens, setHeroLens] = useState<HeroLens>("split");
  const [activeStep, setActiveStep] = useState(0);
  const [activeCodeTab, setActiveCodeTab] = useState<(typeof CODE_TABS)[number]["id"]>("liquid");
  const [copiedCode, setCopiedCode] = useState(false);
  const [loadingTier, setLoadingTier] = useState<CheckoutTier | null>(null);

  useEffect(() => {
    const unsubscribe = scrollY.on("change", (latest) => {
      setNavScrolled(latest > 72);
    });
    return () => unsubscribe();
  }, [scrollY]);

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
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111]">
      <ScrollProgressBar />

      {/* Adaptive Sticky Header — Notion-inspired scroll CTA morph */}
      <header
        className={`sticky top-0 z-40 h-16 transition-all duration-200 ${
          navScrolled
            ? "border-b border-[#E5E4E1] bg-[#FFFFFF]/92 backdrop-blur-md"
            : "border-b border-transparent bg-[#FFFFFF]"
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-85">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-[17px] w-[17px]"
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
            <span className="text-[16px] font-semibold tracking-[-0.025em] text-[#111111]">
              CrawlMirror
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 text-[14px] font-medium text-[#57534E] md:flex"
          >
            <a href="#how-it-works" className="transition-colors hover:text-[#111111]">
              How it works
            </a>
            <a href="#fix-kit" className="transition-colors hover:text-[#111111]">
              Fix kit
            </a>
            <a href="#crawlers" className="transition-colors hover:text-[#111111]">
              Crawlers
            </a>
            <a href="#pricing" className="transition-colors hover:text-[#111111]">
              Pricing
            </a>
            <Link href="/agency" className="transition-colors hover:text-[#111111]">
              Agency
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth"
              className="hidden rounded-full px-3.5 py-1.5 text-[14px] font-medium text-[#57534E] transition-colors hover:bg-[#F6F5F4] hover:text-[#111111] sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-medium transition-all duration-200 active:scale-[0.98] ${
                navScrolled
                  ? "bg-[#111111] text-white hover:bg-[#292524]"
                  : "bg-[#F6F5F4] text-[#111111] hover:bg-[#EAE8E4]"
              }`}
            >
              Open dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO — Editorial Display Type + Tactile Search + Scroll-Linked Comparison */}
      <section className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <HeroFadeIn blur>
              <h1 className="text-[42px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#111111] sm:text-[58px] lg:text-[66px]">
                See your website the way{" "}
                <span className="font-editorial font-normal italic text-[#111111]">
                  AI search
                </span>{" "}
                sees it.
              </h1>
            </HeroFadeIn>

            <HeroFadeIn delay={0.08}>
              <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-[1.6] text-[#57534E] sm:text-[19px]">
                ChatGPT, Perplexity, and Claude read raw HTML without running JavaScript. Paste any
                link to expose missing specs or hidden &ldquo;Sold out&rdquo; markup and download
                ready-to-paste fixes in seconds.
              </p>
            </HeroFadeIn>

            {/* Primary URL Check Bar — Notion multi-stop shadow + tactile pill button */}
            <HeroFadeIn delay={0.14} className="mx-auto mt-9 max-w-2xl">
              <form
                onSubmit={handleHeroScan}
                className="surface-showcase rounded-2xl p-2 transition-shadow duration-200 focus-within:ring-2 focus-within:ring-[#0055FF]/35"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex flex-1 items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#78736F]" />
                    <input
                      type="text"
                      value={heroUrl}
                      onChange={(e) => setHeroUrl(e.target.value)}
                      placeholder="Paste any website or Shopify product URL (e.g. context.dev)"
                      aria-label="Website URL to audit"
                      className="w-full rounded-xl bg-transparent py-3 pl-10 pr-3 text-[15px] text-[#111111] placeholder:text-[#8E8983] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-[14px] font-medium text-white transition-all duration-150 hover:bg-[#292524] active:scale-[0.98]"
                  >
                    Check my site
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] text-[#78736F]">
                <span>Try an example:</span>
                <Link
                  href="/dashboard?sample=shopify"
                  className="rounded-full bg-[#F6F5F4] px-3 py-1 font-medium text-[#292524] transition-colors hover:bg-[#EAE8E4]"
                >
                  Shopify store
                </Link>
                <Link
                  href="/dashboard?sample=saas"
                  className="rounded-full bg-[#F6F5F4] px-3 py-1 font-medium text-[#292524] transition-colors hover:bg-[#EAE8E4]"
                >
                  SaaS pricing page
                </Link>
                <Link
                  href="/dashboard?url=https%3A%2F%2Fwww.context.dev"
                  className="rounded-full bg-[#EEF4FF] px-3 py-1 font-medium text-[#0055FF] transition-colors hover:bg-[#DCE8FF]"
                >
                  Live scan: context.dev
                </Link>
              </div>
            </HeroFadeIn>
          </div>

          {/* Scroll-Reactive Dot-Matrix Horizon Wave (SpaceX/xAI signature) */}
          <div className="relative -mx-5 mt-8 sm:-mx-8">
            <DotMatrixHorizon variant="signal" className="h-24 w-full sm:h-32" />
          </div>

          {/* Scroll-Driven Comparison Showcase Window */}
          <ScrollScaleStage className="relative z-10 mx-auto -mt-8 max-w-5xl sm:-mt-12">
            <div className="surface-showcase overflow-hidden rounded-2xl">
              {/* Top Browser Window Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E4E1] bg-[#F9F9F8] px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5391D]" />
                  <span className="truncate font-code text-[#292524]">
                    nordicbrew.example.com/products/kettle
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Interactive Lens Switcher */}
                  <div className="inline-flex rounded-full border border-[#E2E2DF] bg-white p-0.5 text-[12px] font-medium">
                    {(
                      [
                        { id: "split", label: "Split" },
                        { id: "shopper", label: "Browser" },
                        { id: "crawler", label: "AI bot" },
                      ] as const
                    ).map((lens) => {
                      const active = heroLens === lens.id;
                      return (
                        <button
                          key={lens.id}
                          type="button"
                          onClick={() => setHeroLens(lens.id)}
                          className={`relative cursor-pointer rounded-full px-3 py-1 transition-colors ${
                            active ? "text-[#111111]" : "text-[#78736F] hover:text-[#111111]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-lens-pill"
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 rounded-full bg-[#F2EFE9]"
                            />
                          )}
                          <span className="relative z-10">{lens.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <Link
                    href="/dashboard?sample=shopify"
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-code text-[12px] font-medium text-[#0055FF] transition-colors hover:text-[#0044CC]"
                  >
                    Score 34/100
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Dual-Lens Content Grid */}
              <div
                className={`grid grid-cols-1 divide-y divide-[#E5E4E1] ${
                  heroLens === "split" ? "md:grid-cols-2 md:divide-x md:divide-y-0" : ""
                }`}
              >
                {heroLens !== "crawler" && (
                  <motion.div layout transition={SPRING_SNAPPY} className="bg-[#FFFFFF] p-6 sm:p-8">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="inline-flex items-center gap-2 font-medium text-[#14832B]">
                        <Eye className="h-4 w-4" />
                        What shoppers see
                      </span>
                      <span className="font-code text-[12px] text-[#57534E] tabular-nums">
                        1,180 words
                      </span>
                    </div>

                    <div className="mt-5 space-y-4 rounded-xl border border-[#EBEAE7] bg-[#F9F9F8] p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[16px] font-semibold tracking-[-0.015em] text-[#111111]">
                          Precision Pour-Over Kettle
                        </span>
                        <span className="font-code text-[15px] font-medium text-[#111111] tabular-nums">
                          $168.00
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEFAF1] px-3 py-1 text-[12px] font-medium text-[#14832B]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#14832B]" />
                        In Stock · Ships within 24 hours
                      </div>
                      <p className="text-[13.5px] leading-[1.6] text-[#57534E]">
                        1200W PID temperature control · 3-Year Warranty · 4.9★ from 412 verified
                        barista reviews.
                      </p>
                    </div>
                  </motion.div>
                )}

                {heroLens !== "shopper" && (
                  <motion.div layout transition={SPRING_SNAPPY} className="bg-[#FAF9F7] p-6 sm:p-8">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="inline-flex items-center gap-2 font-medium text-[#E5391D]">
                        <Bot className="h-4 w-4" />
                        What AI crawlers read
                      </span>
                      <span className="font-code text-[12px] font-medium text-[#E5391D] tabular-nums">
                        460 words (-61%)
                      </span>
                    </div>

                    <div className="mt-5 space-y-4 rounded-xl border border-[#F3D5CF] bg-[#FFFFFF] p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[16px] font-semibold tracking-[-0.015em] text-[#57534E]">
                          Precision Pour-Over Kettle
                        </span>
                        <span className="font-code text-[15px] text-[#78736F] tabular-nums">
                          $168.00
                        </span>
                      </div>
                      <div className="rounded-lg border border-[#F5C5BC] bg-[#FFF2EF] px-3.5 py-2 font-code text-[12px] text-[#B91C1C]">
                        &lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                      </div>
                      <p className="font-code text-[12px] leading-[1.6] text-[#78736F]">
                        Loading technical specs… · Loading reviews…
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </ScrollScaleStage>
        </div>
      </section>

      {/* ARCHITECTURAL TELEMETRY STRIP (SpaceX/xAI Swiss Grid Pattern) */}
      <section className="bg-[#F9F9F8]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <HairlineDivider />
          <div className="grid grid-cols-1 divide-y divide-[#E0E1E2] py-8 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-10">
            <div className="py-4 md:py-0 md:pr-8">
              <div className="font-code text-[30px] font-medium tracking-[-0.03em] text-[#111111] tabular-nums">
                2&times; fetch
              </div>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#57534E]">
                Parallel full-JS browser render against raw non-JS HTML so every missing word is
                measured directly.
              </p>
            </div>
            <div className="py-4 md:px-8 md:py-0">
              <div className="font-code text-[30px] font-medium tracking-[-0.03em] text-[#111111] tabular-nums">
                6 bots
              </div>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#57534E]">
                Individual <code className="font-code text-[#111111]">robots.txt</code> checks for
                live AI search engines vs. model training crawlers.
              </p>
            </div>
            <div className="py-4 md:py-0 md:pl-8">
              <div className="font-code text-[30px] font-medium tracking-[-0.03em] text-[#111111] tabular-nums">
                5 files
              </div>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#57534E]">
                Tailored Shopify Liquid, <code className="font-code text-[#111111]">robots.txt</code>
                , <code className="font-code text-[#111111]">/llms.txt</code>, JSON-LD, and client
                outreach copy.
              </p>
            </div>
          </div>
          <HairlineDivider withTick={false} />
        </div>
      </section>

      {/* HOW IT WORKS — Scroll-Driven Sticky Walkthrough */}
      <section id="how-it-works" className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <HairlineDivider className="mb-12" />

          <ScrollFadeIn className="max-w-2xl">
            <h2 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
              Three steps from blind spots to{" "}
              <span className="font-editorial font-normal italic">working fixes.</span>
            </h2>
            <p className="mt-3.5 text-[16px] leading-[1.6] text-[#57534E]">
              No tracking pixels or store collaborator access needed. Paste any public URL and
              inspect the exact markup AI crawlers parse.
            </p>
          </ScrollFadeIn>

          <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Scroll-Synced + Clickable Narrative Steps */}
            <div className="space-y-4 lg:col-span-5">
              {STEPS.map((item, idx) => {
                const active = activeStep === idx;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    onViewportEnter={() => setActiveStep(idx)}
                    viewport={{ amount: 0.65, margin: "-18% 0px -32% 0px" }}
                    className={`relative w-full cursor-pointer rounded-2xl border p-6 text-left transition-all duration-200 ${
                      active
                        ? "border-[#D6D4CF] bg-[#F9F9F8]"
                        : "border-transparent bg-transparent hover:border-[#E5E4E1] hover:bg-[#FAF9F7]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landing-step-indicator"
                        transition={SPRING_SNAPPY}
                        className="absolute top-5 bottom-5 left-0 w-[3px] rounded-r-full bg-[#0055FF]"
                      />
                    )}
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-code text-[12px] font-medium ${
                          active ? "text-[#0055FF]" : "text-[#8E8983]"
                        }`}
                      >
                        {item.step}
                      </span>
                      <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111111]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 pl-7 text-[14.5px] leading-[1.6] text-[#57534E]">
                      {item.caption}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* Right: Pinned Sticky Visual Stage */}
            <div className="lg:sticky lg:top-24 lg:col-span-7">
              <div className="surface-showcase overflow-hidden rounded-2xl">
                <div className="flex items-center justify-between border-b border-[#E5E4E1] bg-[#F9F9F8] px-5 py-3.5 text-[13px] text-[#57534E]">
                  <span className="font-code text-[12px] text-[#292524]">
                    {currentStep.previewLabel}
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 font-medium text-[#0055FF] transition-colors hover:text-[#0044CC]"
                  >
                    Try it live
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="min-h-[332px] bg-[#FFFFFF] p-6 sm:p-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStep.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    >
                      {currentStep.previewType === "diff" && (
                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center justify-between text-[14px]">
                              <span className="font-medium text-[#111111]">
                                Browser (JavaScript rendered)
                              </span>
                              <span className="font-code font-medium text-[#14832B] tabular-nums">
                                1,180 words
                              </span>
                            </div>
                            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                                className="h-full rounded-full bg-[#14832B]"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[14px]">
                              <span className="font-medium text-[#111111]">
                                AI Crawler (Raw non-JS HTML)
                              </span>
                              <span className="font-code font-medium text-[#E5391D] tabular-nums">
                                460 words · 61% lost
                              </span>
                            </div>
                            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "39%" }}
                                transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT_EXPO }}
                                className="h-full rounded-full bg-[#E5391D]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#E5E4E1] bg-[#F9F9F8] p-4">
                              <div className="font-code text-[11px] uppercase tracking-[0.04em] text-[#78736F]">
                                Missing from AI view
                              </div>
                              <div className="mt-1.5 text-[14px] font-medium text-[#111111]">
                                Specs tab, warranty &amp; 412 reviews
                              </div>
                            </div>
                            <div className="rounded-xl border border-[#E5E4E1] bg-[#F9F9F8] p-4">
                              <div className="font-code text-[11px] uppercase tracking-[0.04em] text-[#78736F]">
                                Platform detected
                              </div>
                              <div className="mt-1.5 text-[14px] font-medium text-[#111111]">
                                Shopify Dawn storefront
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {currentStep.previewType === "leak" && (
                        <div className="space-y-4">
                          <div className="rounded-xl border border-[#F5C5BC] bg-[#FFF2EF] p-4">
                            <div className="text-[12px] font-medium text-[#B91C1C]">
                              Before — Hidden via CSS, still read by bots
                            </div>
                            <pre className="mt-2 overflow-x-auto font-code text-[13px] leading-[1.65] text-[#111111]">
                              {`<span class="badge price__badge-sold-out">\n  Sold out\n</span>`}
                            </pre>
                          </div>

                          <div className="rounded-xl border border-[#BFE6C8] bg-[#EEFAF1] p-4">
                            <div className="text-[12px] font-medium text-[#14832B]">
                              After — Server-side Liquid guard
                            </div>
                            <pre className="mt-2 overflow-x-auto font-code text-[13px] leading-[1.65] text-[#111111]">
                              {`{%- unless product.available -%}\n  <span class="badge price__badge-sold-out">Sold out</span>\n{%- endunless -%}`}
                            </pre>
                          </div>
                        </div>
                      )}

                      {currentStep.previewType === "kit" && (
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                                className="rounded-xl border border-[#E5E4E1] bg-[#F9F9F8] p-4 transition-colors hover:border-[#C9C7C2]"
                              >
                                <div className="flex items-center gap-2 font-code text-[13px] font-medium text-[#111111]">
                                  <Icon className="h-4 w-4 text-[#0055FF]" />
                                  {file.name}
                                </div>
                                <p className="mt-1.5 text-[13px] leading-[1.5] text-[#57534E]">
                                  {file.desc}
                                </p>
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

      {/* GENERATED FIX KIT PREVIEW — Light Header + High-Contrast Jet Code Stage */}
      <section id="fix-kit" className="scroll-mt-20 bg-[#F9F9F8] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <HairlineDivider className="mb-12" />

          <ScrollFadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
              Ready-to-paste code, not{" "}
              <span className="font-editorial font-normal italic">vague checklists.</span>
            </h2>
            <p className="mt-3.5 text-[16px] leading-[1.6] text-[#57534E]">
              Every audit outputs clean files tailored to your URL so your team can copy, paste,
              and verify in minutes.
            </p>
          </ScrollFadeIn>

          <ScrollScaleStage className="mx-auto mt-12 max-w-4xl">
            <div className="surface-showcase overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E4E1] bg-[#FFFFFF] px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-1">
                  {CODE_TABS.map((tab) => {
                    const active = activeCodeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveCodeTab(tab.id)}
                        className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                          active ? "text-[#111111]" : "text-[#78736F] hover:text-[#111111]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="landing-code-tab"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-full bg-[#F2EFE9]"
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-3.5 py-1.5 text-[12px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4] active:scale-[0.98]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#14832B]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#57534E]" />
                      Copy snippet
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#161616] px-5 py-2.5 font-code text-[12px] text-[#A39E98]">
                <span className="min-w-0 truncate">{currentCode.filename}</span>
                <span className="shrink-0 text-[#78736F]">nordicbrew.example.com</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.pre
                  key={currentCode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="code-scroll-dark max-h-80 overflow-auto bg-[#111111] p-6 font-code text-[13px] leading-[1.7] text-[#F2F1EE]"
                >
                  {currentCode.code}
                </motion.pre>
              </AnimatePresence>
            </div>
          </ScrollScaleStage>
        </div>
      </section>

      {/* CRAWLER ROUTING DIAGRAM — Notion-inspired Connected Node Architecture */}
      <section id="crawlers" className="scroll-mt-20 bg-[#FFFFFF] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <HairlineDivider className="mb-12" />

          <ScrollFadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
              Separate live AI search from{" "}
              <span className="font-editorial font-normal italic">model training.</span>
            </h2>
            <p className="mt-3.5 text-[16px] leading-[1.6] text-[#57534E]">
              Blocking training crawlers often blocks ChatGPT Search and Perplexity by accident. We
              audit all six user-agents individually and route each policy cleanly.
            </p>
          </ScrollFadeIn>

          <div className="mt-14 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-4">
            {/* Left Column: Live Search Bots */}
            <div className="space-y-3 lg:col-span-4">
              <div className="flex items-center gap-2 px-1 text-[12px] font-medium text-[#14832B]">
                <span className="h-2 w-2 rounded-full bg-[#14832B]" />
                Live search &amp; citations (recommended open)
              </div>
              {LIVE_SEARCH_BOTS.map((bot) => (
                <div
                  key={bot.name}
                  className="surface-card flex items-center justify-between rounded-xl px-4 py-3.5 transition-colors hover:border-[#C9C7C2]"
                >
                  <div>
                    <div className="font-code text-[13px] font-medium text-[#111111]">
                      {bot.name}
                    </div>
                    <div className="text-[12px] text-[#78736F]">{bot.label}</div>
                  </div>
                  <span className="rounded-full bg-[#EEFAF1] px-2.5 py-0.5 font-code text-[11px] font-medium text-[#14832B]">
                    {bot.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Center Column: Animated SVG Routing Hub */}
            <div className="flex flex-col items-center justify-center lg:col-span-4">
              <div className="relative flex w-full items-center justify-center py-2">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 210"
                  className="hidden h-52 w-full lg:block"
                  fill="none"
                >
                  {/* Left incoming dashed rails (green/cobalt) */}
                  <path
                    d="M 0 34 C 58 34, 62 105, 114 105"
                    stroke="#14832B"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 0 105 L 114 105"
                    stroke="#0055FF"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 0 176 C 58 176, 62 105, 114 105"
                    stroke="#14832B"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />

                  {/* Right outgoing dashed rails (amber/signal) */}
                  <path
                    d="M 206 105 C 258 105, 262 34, 320 34"
                    stroke="#E5391D"
                    strokeOpacity="0.42"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 206 105 L 320 105"
                    stroke="#E5391D"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />
                  <path
                    d="M 206 105 C 258 105, 262 176, 320 176"
                    stroke="#E5391D"
                    strokeOpacity="0.42"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    className="animate-dash-flow"
                  />
                </svg>

                {/* Center Gateway Card */}
                <div className="surface-elevated relative z-10 w-full max-w-[220px] rounded-2xl p-5 text-center lg:absolute">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="mt-3 font-code text-[13px] font-medium text-[#111111]">
                    robots.txt + /llms.txt
                  </div>
                  <p className="mt-1 text-[12px] leading-[1.45] text-[#57534E]">
                    Allow citations, isolate training bots
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Training Crawlers */}
            <div className="space-y-3 lg:col-span-4">
              <div className="flex items-center gap-2 px-1 text-[12px] font-medium text-[#E5391D]">
                <span className="h-2 w-2 rounded-full bg-[#E5391D]" />
                Model training crawlers (optional control)
              </div>
              {TRAINING_BOTS.map((bot) => (
                <div
                  key={bot.name}
                  className="surface-card flex items-center justify-between rounded-xl px-4 py-3.5 transition-colors hover:border-[#C9C7C2]"
                >
                  <div>
                    <div className="font-code text-[13px] font-medium text-[#111111]">
                      {bot.name}
                    </div>
                    <div className="text-[12px] text-[#78736F]">{bot.label}</div>
                  </div>
                  <span className="rounded-full bg-[#FFF2EF] px-2.5 py-0.5 font-code text-[11px] font-medium text-[#B91C1C]">
                    {bot.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="bg-[#F9F9F8] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <HairlineDivider className="mb-12" />
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </section>

      {/* EDITORIAL CLOSING CTA + MONOCHROME HORIZON */}
      <section className="relative overflow-hidden bg-[#FFFFFF] pt-24 pb-12">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <ScrollFadeIn>
            <h2 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111111] sm:text-[46px]">
              Check your first page in{" "}
              <span className="font-editorial font-normal italic">10 seconds.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-[1.6] text-[#57534E]">
              No credit card or account required to run a live scan. Open the dashboard and paste
              any URL.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-[14px] font-medium text-white transition-all duration-150 hover:bg-[#292524] active:scale-[0.985]"
              >
                Open dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/agency"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-6 py-3 text-[14px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4]"
              >
                Agency studio
              </Link>
            </div>
          </ScrollFadeIn>
        </div>

        <div className="mt-14">
          <DotMatrixHorizon variant="mono" className="h-24 w-full sm:h-28" />
        </div>
      </section>

      {/* EDITORIAL MULTI-COLUMN FOOTER (Notion + Ambi warmth) */}
      <footer className="border-t border-[#E5E4E1] bg-[#F9F9F8] py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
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
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
                CrawlMirror
              </span>
            </Link>
            <p className="font-editorial mt-4 max-w-sm text-[17px] italic leading-[1.5] text-[#57534E]">
              &ldquo;What a crawler cannot read in raw HTML does not exist to AI search.&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-[14px] sm:grid-cols-3 md:col-span-7">
            <div>
              <div className="font-medium text-[#111111]">Product</div>
              <ul className="mt-3 space-y-2.5 text-[#57534E]">
                <li>
                  <a href="#how-it-works" className="transition-colors hover:text-[#111111]">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#fix-kit" className="transition-colors hover:text-[#111111]">
                    Fix kit files
                  </a>
                </li>
                <li>
                  <a href="#crawlers" className="transition-colors hover:text-[#111111]">
                    Crawler matrix
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="transition-colors hover:text-[#111111]">
                    One-time passes
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-medium text-[#111111]">Workspace</div>
              <ul className="mt-3 space-y-2.5 text-[#57534E]">
                <li>
                  <Link href="/dashboard" className="transition-colors hover:text-[#111111]">
                    Site audit
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard?sample=shopify"
                    className="transition-colors hover:text-[#111111]"
                  >
                    Shopify sample
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard?sample=saas"
                    className="transition-colors hover:text-[#111111]"
                  >
                    SaaS sample
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-medium text-[#111111]">Teams</div>
              <ul className="mt-3 space-y-2.5 text-[#57534E]">
                <li>
                  <Link href="/agency" className="transition-colors hover:text-[#111111]">
                    Agency studio
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="transition-colors hover:text-[#111111]">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#E5E4E1] px-5 pt-6 text-[12.5px] text-[#78736F] sm:px-8">
          <span>CrawlMirror · AI-crawler visibility checks &amp; fix kits</span>
          <span className="font-code">Light editorial edition</span>
        </div>
      </footer>
    </div>
  );
}
