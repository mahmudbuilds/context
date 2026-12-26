"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  FileCode2,
  GripVertical,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";

const CRAWLER_ROWS = [
  { bot: "OAI-SearchBot", owner: "ChatGPT Search", type: "Live search", policy: "Allow" },
  { bot: "PerplexityBot", owner: "Perplexity", type: "Live search", policy: "Allow" },
  { bot: "Claude-SearchBot", owner: "Claude Search", type: "Live search", policy: "Allow" },
  { bot: "GPTBot", owner: "OpenAI training", type: "Training", policy: "Control" },
  { bot: "ClaudeBot", owner: "Anthropic training", type: "Training", policy: "Control" },
  { bot: "Google-Extended", owner: "Gemini training", type: "Training", policy: "Control" },
] as const;

const CODE_FILES = [
  {
    id: "liquid",
    label: "price.liquid",
    path: "snippets/price.liquid",
    note: "Removes CSS-hidden Sold out HTML",
    icon: FileCode2,
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.shopifyLiquidPatch,
  },
  {
    id: "robots",
    label: "robots.txt",
    path: "robots.txt",
    note: "Separates live search from training",
    icon: ShieldCheck,
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.robotsTxtPatch,
  },
  {
    id: "llms",
    label: "llms.txt",
    path: "public/llms.txt",
    note: "Structured product & pricing summary",
    icon: Code2,
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.llmsTxtContent,
  },
  {
    id: "jsonld",
    label: "schema-jsonld.html",
    path: "snippets/schema-jsonld.html",
    note: "Verified Product & Offer markup",
    icon: Sparkles,
    code: SAMPLE_SHOPIFY_DAWN_REPORT.patchBundle.jsonLdPatch,
  },
] as const;

const RAW_HTML_LINES: Array<{
  num: string;
  text: string;
  tone?: "normal" | "danger" | "muted" | "accent";
  tag?: string;
}> = [
  { num: "01", text: "<main id=\"MainContent\" class=\"product-page\">", tone: "muted" },
  { num: "02", text: "  <h1 class=\"product__title\">Precision Pour-Over Kettle</h1>", tone: "normal" },
  { num: "03", text: "  <span class=\"price-item price-item--regular\">$168.00</span>", tone: "normal" },
  { num: "04", text: "  <span class=\"badge price__badge-sale\">Sale</span>", tone: "muted" },
  {
    num: "05",
    text: "  <span class=\"badge price__badge-sold-out\">Sold out</span>",
    tone: "danger",
    tag: "CSS-hidden, read literally",
  },
  {
    num: "06",
    text: "  <span class=\"hidden\" data-sold-out-message>Sold out — Notify me</span>",
    tone: "danger",
  },
  { num: "07", text: "  <button type=\"submit\">Add to cart</button>", tone: "normal" },
  { num: "08", text: "  <!-- JS specs tab not hydrated for non-JS crawlers -->", tone: "muted" },
  { num: "09", text: "  <div id=\"specs-panel\">Loading technical specifications...</div>", tone: "accent" },
  { num: "10", text: "  <div id=\"reviews-widget\">Loading reviews...</div>", tone: "accent" },
  { num: "11", text: "  <a href=\"/files/kettle-specs.pdf\">Download spec sheet (PDF)</a>", tone: "muted" },
  { num: "12", text: "</main>", tone: "muted" },
];

type MirrorMode = "compare" | "browser" | "crawler";

function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[60%] w-[60%]"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="7" height="16" rx="1.2" />
        <rect x="14" y="4" width="7" height="16" rx="1.2" strokeDasharray="2.5 2.5" />
        <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#60A5FA" />
      </svg>
    </div>
  );
}

export function LandingExperience() {
  const router = useRouter();
  const [heroUrl, setHeroUrl] = useState("");
  const [mirrorMode, setMirrorMode] = useState<MirrorMode>("compare");
  const [splitPos, setSplitPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeFileId, setActiveFileId] = useState<(typeof CODE_FILES)[number]["id"]>("liquid");
  const [copiedCode, setCopiedCode] = useState(false);
  const [loadingTier, setLoadingTier] = useState<CheckoutTier | null>(null);

  const effectiveSplit = mirrorMode === "browser" ? 100 : mirrorMode === "crawler" ? 0 : splitPos;

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(88, Math.max(12, pct));
    setMirrorMode("compare");
    setSplitPos(Math.round(clamped));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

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
    const active = CODE_FILES.find((f) => f.id === activeFileId);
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
        // Fallback to dashboard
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

  const activeFile = CODE_FILES.find((f) => f.id === activeFileId) ?? CODE_FILES[0];
  const activeCodeLines = activeFile.code.split("\n");

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-[#0F172A]">
      {/* Sticky Crisp Navigation */}
      <header className="sticky top-0 z-40 h-15 border-b border-[#E2E8F0] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="text-[15.5px] font-bold tracking-[-0.025em] text-[#0F172A]">
              CrawlMirror
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[14px] font-medium text-[#475569] md:flex"
          >
            <a href="#diagnostics" className="transition-colors hover:text-[#0F172A]">
              How it works
            </a>
            <a href="#fix-kit" className="transition-colors hover:text-[#0F172A]">
              Fix kit
            </a>
            <a href="#pricing" className="transition-colors hover:text-[#0F172A]">
              Pricing
            </a>
            <Link href="/agency" className="transition-colors hover:text-[#0F172A]">
              Agency studio
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth"
              className="hidden rounded-lg px-3 py-1.5 text-[13.5px] font-medium text-[#475569] transition-colors hover:bg-[#F2F4F7] hover:text-[#0F172A] sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-[#0F172A] px-3.5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
            >
              Launch scanner
            </Link>
          </div>
        </div>
      </header>

      {/* HERO + INTERACTIVE OPTICAL SPLIT-MIRROR */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white">
        <div
          aria-hidden="true"
          className="bg-optical-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_35%,transparent_95%)]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pt-14 pb-20 sm:px-8 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-[38px] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F172A] sm:text-[54px] lg:text-[60px]">
              See what AI crawlers actually read on your site.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[16.5px] leading-[1.6] text-[#475569] sm:text-[18px]">
              ChatGPT, Perplexity, and Claude fetch raw HTML without running JavaScript. Paste any
              link to expose missing specs or hidden &ldquo;Sold out&rdquo; markup and download
              ready-to-paste fixes.
            </p>

            {/* Primary URL Command Bar */}
            <form
              onSubmit={handleHeroScan}
              className="panel-elevated mx-auto mt-8 max-w-2xl rounded-xl p-1.5 transition-shadow focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20"
            >
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                <div className="relative flex flex-1 items-center">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={heroUrl}
                    onChange={(e) => setHeroUrl(e.target.value)}
                    placeholder="Paste a website or Shopify product URL (e.g. context.dev)"
                    aria-label="Website URL to audit"
                    className="w-full rounded-lg bg-transparent py-2.5 pl-10 pr-3 text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Run free check
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] text-[#64748B]">
              <span>Inspect an example:</span>
              <Link
                href="/dashboard?sample=shopify"
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
              >
                Shopify product
              </Link>
              <Link
                href="/dashboard?sample=saas"
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
              >
                SaaS pricing page
              </Link>
              <Link
                href="/dashboard?url=https%3A%2F%2Fwww.context.dev"
                className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 font-medium text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE]"
              >
                Live scan: context.dev
              </Link>
            </div>
          </div>

          {/* SIGNATURE PIECE: Draggable Browser vs. Raw HTML Optical Mirror */}
          <div className="panel-showcase mx-auto mt-12 max-w-5xl overflow-hidden rounded-xl">
            {/* Inspector Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                </div>
                <div className="flex min-w-0 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 font-code text-[12px] text-[#334155]">
                  <Lock className="h-3 w-3 shrink-0 text-[#059669]" />
                  <span className="truncate">nordicbrew.example.com/products/kettle</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-0.5 text-[12px] font-medium">
                  {(
                    [
                      { id: "compare", label: "Split mirror" },
                      { id: "browser", label: "Browser" },
                      { id: "crawler", label: "Raw HTML" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setMirrorMode(mode.id);
                        if (mode.id === "compare" && (splitPos < 15 || splitPos > 85)) {
                          setSplitPos(50);
                        }
                      }}
                      className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                        mirrorMode === mode.id
                          ? "bg-[#0F172A] text-white"
                          : "text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <Link
                  href="/dashboard?sample=shopify"
                  className="hidden shrink-0 items-center gap-1.5 rounded-md bg-[#FEF2F2] px-2.5 py-1 font-code text-[12px] font-semibold text-[#DC2626] ring-1 ring-[#FECACA] transition-colors hover:bg-[#FEE2E2] sm:inline-flex"
                >
                  Score 34/100
                </Link>
              </div>
            </div>

            {/* Interactive Split Viewport */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative min-h-[370px] select-none overflow-hidden sm:min-h-[360px] ${
                dragging ? "cursor-ew-resize" : "cursor-ew-resize"
              }`}
            >
              {/* UNDERLAY: Raw Crawler HTML Console (Dark #0B1120) */}
              <div className="flex h-full min-h-[370px] flex-col justify-between bg-[#0B1120] text-[#E2E8F0] sm:min-h-[360px]">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111827] px-5 py-2 font-code text-[11.5px]">
                  <span className="text-[#94A3B8]">AI crawler response · OAI-SearchBot (no JS)</span>
                  <span className="font-semibold text-[#F87171] tabular-nums">
                    460 words (-61%)
                  </span>
                </div>

                <div className="flex-1 overflow-x-auto px-4 py-4 font-code text-[12px] leading-[1.85] sm:px-6 sm:text-[12.5px]">
                  {RAW_HTML_LINES.map((line) => (
                    <div
                      key={line.num}
                      className={`flex items-center gap-4 rounded px-2 ${
                        line.tone === "danger"
                          ? "bg-[#DC2626]/20 text-[#FCA5A5] ring-1 ring-[#EF4444]/35"
                          : line.tone === "accent"
                            ? "text-[#FCD34D]"
                            : line.tone === "muted"
                              ? "text-[#64748B]"
                              : "text-[#E2E8F0]"
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right text-[11px] text-[#475569] tabular-nums">
                        {line.num}
                      </span>
                      <span className="whitespace-pre">{line.text}</span>
                      {line.tag && (
                        <span className="ml-auto hidden shrink-0 rounded bg-[#DC2626] px-2 py-0.5 font-sans text-[11px] font-semibold text-white lg:inline-block">
                          {line.tag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#111827] px-5 py-2 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#FCA5A5]">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                    Shopify Dawn prints hidden &ldquo;Sold out&rdquo; HTML on in-stock products
                  </span>
                  <span className="font-code text-[11.5px] text-[#94A3B8]">Drag divider to inspect</span>
                </div>
              </div>

              {/* OVERLAY: Human Browser View (Clipped to Split Position) */}
              <div
                style={{ clipPath: `inset(0 ${100 - effectiveSplit}% 0 0)` }}
                className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-white"
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2 font-code text-[11.5px]">
                  <span className="text-[#475569]">Rendered browser · JavaScript enabled</span>
                  <span className="font-semibold text-[#059669] tabular-nums">1,180 words</span>
                </div>

                <div className="grid flex-1 grid-cols-1 items-center gap-6 px-6 py-6 sm:grid-cols-12 sm:px-8">
                  {/* Minimal Product Silhouette Card */}
                  <div className="hidden aspect-[4/3] items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F2F4F7] sm:col-span-5 sm:flex">
                    <svg
                      viewBox="0 0 180 140"
                      fill="none"
                      className="h-28 w-36 text-[#334155]"
                      aria-hidden="true"
                    >
                      <rect x="44" y="102" width="92" height="10" rx="5" fill="#CBD5E1" />
                      <path
                        d="M58 46h56l6 56H52l6-56Z"
                        fill="#1E293B"
                      />
                      <path
                        d="M66 46c0-7 8-12 20-12s20 5 20 12"
                        stroke="#475569"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx="86" cy="32" r="4" fill="#0F172A" />
                      <path
                        d="M54 88C34 86 30 62 24 46"
                        stroke="#1E293B"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M116 54h14c8 0 12 6 12 16s-4 18-12 18h-10"
                        stroke="#1E293B"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Storefront Product Details */}
                  <div className="space-y-3.5 sm:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ECFDF5] px-2.5 py-0.5 font-semibold text-[#059669] ring-1 ring-[#A7F3D0]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                        In Stock · Ships in 24 hours
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#475569]">
                        <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        <strong className="font-semibold text-[#0F172A]">4.9</strong> (412 reviews)
                      </span>
                    </div>

                    <div>
                      <h2 className="text-[20px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[22px]">
                        Precision Pour-Over Kettle
                      </h2>
                      <div className="mt-1 font-code text-[18px] font-semibold text-[#0F172A] tabular-nums">
                        $168.00
                      </div>
                    </div>

                    <p className="text-[13.5px] leading-[1.55] text-[#475569]">
                      Variable 1200W PID temperature control (140°F–212°F), 0.9L 304 stainless
                      steel body, counterbalanced gooseneck spout, and 3-year warranty.
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {["1200W PID", "0.9L 304 Steel", "UL & NSF Certified", "3-Yr Warranty"].map(
                        (spec) => (
                          <span
                            key={spec}
                            className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-code text-[11.5px] text-[#334155]"
                          >
                            {spec}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-2 text-[12px] text-[#475569]">
                  <span>Shoppers see full specs, stock status, and 412 reviews</span>
                  <span className="font-code text-[11.5px] text-[#059669]">100% rendered</span>
                </div>
              </div>

              {/* Optical Split Axis & Drag Handle */}
              {mirrorMode === "compare" && (
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Compare browser view and raw AI crawler HTML"
                  aria-valuemin={12}
                  aria-valuemax={88}
                  aria-valuenow={splitPos}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") setSplitPos((p) => Math.max(12, p - 4));
                    if (e.key === "ArrowRight") setSplitPos((p) => Math.min(88, p + 4));
                  }}
                  style={{ left: `${effectiveSplit}%` }}
                  className="pointer-events-none absolute top-0 bottom-0 z-20 -translate-x-1/2"
                >
                  <div className="h-full w-[2px] bg-[#2563EB] shadow-[0_0_16px_rgba(37,99,235,0.6)]" />
                  <div className="absolute top-1/2 left-1/2 flex h-9 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border-2 border-[#2563EB] bg-white text-[#2563EB] shadow-md">
                    <GripVertical className="h-4 w-4" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* THREE DIAGNOSTIC CAPABILITIES — Architectural Hairline Grid */}
      <section id="diagnostics" className="scroll-mt-16 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-[#0F172A] sm:text-[36px]">
              One URL scan exposes every AI visibility leak.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#475569]">
              No scripts to install or store permissions required. CrawlMirror fetches your page
              as both a real browser and a non-JS crawler, then diffs the output directly.
            </p>
          </div>

          <div className="panel mt-10 grid grid-cols-1 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {/* Column 1: Dual-Fetch Word Loss */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                  Parallel JS vs. raw HTML diff
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#475569]">
                  Measures the exact share of product specs, pricing tables, and reviews that
                  disappear when JavaScript does not run.
                </p>
              </div>

              <div className="mt-6 space-y-4 rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] p-4">
                <div>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#0F172A]">Rendered browser</span>
                    <span className="font-code font-semibold text-[#059669] tabular-nums">
                      1,180 words
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-[#E2E8F0]">
                    <div className="h-full w-full rounded-full bg-[#059669]" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#0F172A]">Raw crawler HTML</span>
                    <span className="font-code font-semibold text-[#DC2626] tabular-nums">
                      460 words (-61%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-[#E2E8F0]">
                    <div className="h-full w-[39%] rounded-full bg-[#DC2626]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Hidden Shopify Markup */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                  Hidden &ldquo;Sold out&rdquo; detection
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#475569]">
                  Flags themes like Shopify Dawn that hide out-of-stock badges with CSS, tricking AI
                  shopping engines into skipping in-stock SKUs.
                </p>
              </div>

              <div className="mt-6 space-y-2 rounded-lg border border-[#E2E8F0] bg-[#0B1120] p-4 font-code text-[11.5px] leading-[1.65]">
                <div className="rounded bg-[#DC2626]/20 px-2 py-1 text-[#FCA5A5]">
                  - &lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                </div>
                <div className="rounded bg-[#059669]/20 px-2 py-1 text-[#6EE7B7]">
                  + &#123;%- unless product.available -%&#125;
                  <br />
                  + &nbsp;&nbsp;&lt;span class=&quot;price__badge-sold-out&quot;&gt;Sold out&lt;/span&gt;
                  <br />
                  + &#123;%- endunless -%&#125;
                </div>
              </div>
            </div>

            {/* Column 3: Bot Policy Matrix */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                  Search vs. training crawler audit
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#475569]">
                  Checks all six major AI user-agents in <code className="font-code text-[13px]">robots.txt</code> so blocking model training never blocks live search.
                </p>
              </div>

              <div className="mt-6 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FAFAFB]">
                <div className="divide-y divide-[#E2E8F0] text-[12px]">
                  {CRAWLER_ROWS.map((row) => (
                    <div
                      key={row.bot}
                      className="flex items-center justify-between px-3 py-1.5"
                    >
                      <span className="font-code font-medium text-[#0F172A]">{row.bot}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-code text-[11px] font-medium ${
                          row.policy === "Allow"
                            ? "bg-[#ECFDF5] text-[#059669]"
                            : "bg-[#F2F4F7] text-[#475569]"
                        }`}
                      >
                        {row.policy}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GENERATED FIX KIT WORKBENCH — IDE File Explorer + Line-Numbered Editor */}
      <section id="fix-kit" className="scroll-mt-16 border-y border-[#E2E8F0] bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-[#0F172A] sm:text-[36px]">
                Tailored code files, ready to drop in.
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.6] text-[#475569]">
                Every scan generates a domain-specific fix kit so your developer or agency can ship
                fixes in minutes instead of writing tickets from scratch.
              </p>
            </div>
            <Link
              href="/dashboard?sample=shopify#patches"
              className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              Inspect full bundle
            </Link>
          </div>

          <div className="panel-elevated mt-10 grid grid-cols-1 overflow-hidden rounded-xl lg:grid-cols-12">
            {/* Left File Rail */}
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] p-3 lg:col-span-4 lg:border-r lg:border-b-0">
              <div className="px-2.5 py-1.5 font-code text-[11.5px] font-medium text-[#64748B]">
                fix-kit / nordicbrew.example.com
              </div>
              <div className="mt-1 space-y-1">
                {CODE_FILES.map((file) => {
                  const Icon = file.icon;
                  const active = file.id === activeFileId;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setActiveFileId(file.id)}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        active
                          ? "bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#E2E8F0]"
                          : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? "text-[#2563EB]" : "text-[#64748B]"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="truncate font-code text-[13px] font-medium">
                          {file.label}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#64748B]">{file.note}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Dark Code Editor */}
            <div className="flex flex-col bg-[#0B1120] lg:col-span-8">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111827] px-4 py-2.5 sm:px-5">
                <span className="truncate font-code text-[12.5px] text-[#CBD5E1]">
                  {activeFile.path}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-3 py-1 text-[12px] font-medium text-[#E2E8F0] transition-colors hover:bg-white/[0.12]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#94A3B8]" />
                      Copy file
                    </>
                  )}
                </button>
              </div>

              <div className="code-scroll-dark max-h-[360px] flex-1 overflow-auto p-4 font-code text-[12.5px] leading-[1.7] text-[#E2E8F0] sm:p-5">
                {activeCodeLines.map((line, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="w-6 shrink-0 select-none text-right text-[11.5px] text-[#475569] tabular-nums">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre">{line || " "}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </section>

      {/* COMPACT CLOSING CTA */}
      <section className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="text-[24px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[28px]">
              Run your first live check in 10 seconds.
            </h2>
            <p className="mt-1.5 text-[15px] text-[#475569]">
              No account or credit card needed to inspect any public URL.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Open scanner
            </Link>
            <Link
              href="/agency"
              className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              Agency studio
            </Link>
          </div>
        </div>
      </section>

      {/* GROUNDED SINGLE-BAND FOOTER */}
      <footer className="border-t border-[#E2E8F0] bg-[#FAFAFB] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-[13px] text-[#64748B] sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark size={22} />
            <span className="font-semibold text-[#0F172A]">CrawlMirror</span>
            <span className="text-[#CBD5E1]">|</span>
            <span>AI-crawler diagnostics &amp; fix kits</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium text-[#475569]">
            <Link href="/dashboard" className="transition-colors hover:text-[#0F172A]">
              Site audit
            </Link>
            <Link href="/dashboard?sample=shopify" className="transition-colors hover:text-[#0F172A]">
              Shopify demo
            </Link>
            <Link href="/agency" className="transition-colors hover:text-[#0F172A]">
              Agency studio
            </Link>
            <Link href="/auth" className="transition-colors hover:text-[#0F172A]">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
