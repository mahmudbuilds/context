"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  Printer,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { DashboardShell, type DashboardSection } from "./DashboardShell";
import { ScanResultDashboard } from "./ScanResultDashboard";
import { PatchKitPanel } from "./PatchKitPanel";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { WhiteLabelReportModal } from "./WhiteLabelReportModal";
import { EASE_OUT_EXPO } from "./ScrollReveal";
import {
  SAMPLE_SAAS_PRICING_REPORT,
  SAMPLE_SHOPIFY_DAWN_REPORT,
} from "@/lib/sample-reports";
import type { AgencyBrandSettings, ScanReport } from "@/lib/types";

const HISTORY_STORAGE_KEY = "crawlmirror_scan_history_v1";
const BRAND_STORAGE_KEY = "crawlmirror_agency_brand_v1";
const UNLOCKED_STORAGE_KEY = "crawlmirror_unlocked_slugs_v1";

const DEFAULT_BRAND: AgencyBrandSettings = {
  agencyName: "Northstar Search Labs",
  agencyLogoUrl: "",
  agencyAccentColor: "#FF6B2C",
  agencyFooterCta:
    "Reply to this teardown to book a 15-minute implementation sprint — we deploy all Liquid, robots.txt, /llms.txt, and JSON-LD patches in 48 hours.",
  byoContextDevKey: "",
};

async function safeParseJson<T>(res: Response): Promise<{ parsed: T | null; rawText: string }> {
  const rawText = await res.text();
  try {
    return { parsed: JSON.parse(rawText) as T, rawText };
  } catch {
    return { parsed: null, rawText };
  }
}

export function DashboardWorkspace() {
  const [activeSection, setActiveSection] = useState<DashboardSection>("scanner");
  const [urlInput, setUrlInput] = useState("");
  const [deepMode, setDeepMode] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [byoKey, setByoKey] = useState("");

  const [activeReport, setActiveReport] = useState<ScanReport>(SAMPLE_SHOPIFY_DAWN_REPORT);
  const [isSampleView, setIsSampleView] = useState(true);
  const [history, setHistory] = useState<ScanReport[]>([]);
  const [unlockedSlugs, setUnlockedSlugs] = useState<string[]>([]);
  const [agencyBrand, setAgencyBrand] = useState<AgencyBrandSettings>(DEFAULT_BRAND);

  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [loadingTier, setLoadingTier] = useState<CheckoutTier | null>(null);
  const [showWhiteLabelModal, setShowWhiteLabelModal] = useState(false);

  const persistUnlocked = useCallback((slug: string) => {
    setUnlockedSlugs((prev) => {
      const next = prev.includes(slug) ? prev : [...prev, slug];
      try {
        localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleBrandUpdate = useCallback((next: AgencyBrandSettings) => {
    setAgencyBrand(next);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const runLiveScan = useCallback(
    async (targetUrl: string, overrideKey?: string) => {
      const trimmed = targetUrl.trim();
      if (!trimmed) {
        setScanError("Enter a public website or Shopify product URL to run a live check.");
        return;
      }

      setActiveSection("scanner");
      setScanning(true);
      setScanError(null);
      setStatusBanner(null);

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        const effectiveKey = (overrideKey ?? byoKey).trim();
        if (effectiveKey) {
          headers["x-context-dev-key"] = effectiveKey;
        }

        const res = await fetch("/api/scan", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: trimmed, deepMode }),
        });

        const { parsed, rawText } = await safeParseJson<{ report?: ScanReport; error?: string }>(
          res
        );

        if (!res.ok || !parsed?.report) {
          const fallbackMessage =
            parsed?.error ||
            (rawText && rawText.length < 180 ? rawText : `Scan request returned HTTP ${res.status}.`);
          throw new Error(fallbackMessage);
        }

        const report = parsed.report;
        setActiveReport(report);
        setIsSampleView(false);
        setUrlInput(report.targetUrl);

        setHistory((prev) => {
          const filtered = prev.filter((item) => item.targetUrl !== report.targetUrl);
          const next = [report, ...filtered].slice(0, 12);
          try {
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      } catch (err) {
        setScanError(err instanceof Error ? err.message : "Unable to complete live scan.");
      } finally {
        setScanning(false);
      }
    },
    [byoKey, deepMode]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let storedKey = "";
      try {
        const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (savedHistory) {
          const parsed = JSON.parse(savedHistory) as ScanReport[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHistory(parsed);
          }
        }
        const savedBrand = localStorage.getItem(BRAND_STORAGE_KEY);
        if (savedBrand) {
          const parsedBrand = JSON.parse(savedBrand) as AgencyBrandSettings;
          setAgencyBrand({ ...DEFAULT_BRAND, ...parsedBrand });
          if (parsedBrand.byoContextDevKey) {
            storedKey = parsedBrand.byoContextDevKey;
            setByoKey(storedKey);
          }
        }
        const savedUnlocked = localStorage.getItem(UNLOCKED_STORAGE_KEY);
        if (savedUnlocked) {
          const parsedUnlocked = JSON.parse(savedUnlocked) as string[];
          if (Array.isArray(parsedUnlocked)) {
            setUnlockedSlugs(parsedUnlocked);
          }
        }
      } catch {
        // ignore storage errors
      }

      const params = new URLSearchParams(window.location.search);
      const urlParam = params.get("url");
      const sampleParam = params.get("sample");
      const hash = window.location.hash;

      if (hash === "#patches") {
        setActiveSection("patches");
      } else if (hash === "#pricing") {
        setActiveSection("pricing");
      }

      if (sampleParam === "saas") {
        setActiveReport(SAMPLE_SAAS_PRICING_REPORT);
        setIsSampleView(true);
      } else if (sampleParam === "shopify") {
        setActiveReport(SAMPLE_SHOPIFY_DAWN_REPORT);
        setIsSampleView(true);
      }

      if (params.get("unlocked") === "1" || params.get("demoUnlock") === "1") {
        const slug = params.get("slug") || SAMPLE_SHOPIFY_DAWN_REPORT.shareSlug;
        persistUnlocked(slug);
        setActiveSection("patches");
        setStatusBanner(
          params.get("demoUnlock") === "1"
            ? "Demo unlock active — copy any file or download the .zip bundle."
            : "Payment confirmed. Your fix kit and .zip export are unlocked."
        );
      }

      if (urlParam) {
        setUrlInput(urlParam);
        void runLiveScan(urlParam, storedKey);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [persistUnlocked, runLiveScan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLiveScan(urlInput);
  };

  const handleSectionSelect = (section: DashboardSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCheckout = async (tier: CheckoutTier) => {
    setLoadingTier(tier);
    setStatusBanner(null);
    setScanError(null);

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          scanSlug: activeReport.shareSlug,
          domain: activeReport.domain,
        }),
      });
      const { parsed, rawText } = await safeParseJson<{
        url?: string;
        demoMode?: boolean;
        message?: string;
        error?: string;
      }>(res);

      if (!res.ok) {
        throw new Error(parsed?.error || rawText || `Checkout failed (HTTP ${res.status}).`);
      }

      if (parsed?.url) {
        window.location.href = parsed.url;
        return;
      }

      if (parsed?.demoMode) {
        persistUnlocked(activeReport.shareSlug);
        setActiveSection("patches");
        setStatusBanner(
          "Local preview: Stripe keys are not configured yet, so this fix kit was unlocked for testing."
        );
      }
    } catch (err) {
      setScanError(err instanceof Error ? err.message : "Could not launch checkout.");
    } finally {
      setLoadingTier(null);
    }
  };

  const isCurrentUnlocked =
    activeReport.isUnlocked || unlockedSlugs.includes(activeReport.shareSlug);

  const sectionMeta: Record<DashboardSection, { title: string; subtitle: string }> = {
    scanner: {
      title: "Site audit",
      subtitle: "Compare what shoppers see against what AI search bots read",
    },
    patches: {
      title: "Fix kit",
      subtitle: `Ready-to-paste remediation files for ${activeReport.domain}`,
    },
    pricing: {
      title: "Passes",
      subtitle: "One-time unlock passes with no recurring subscription",
    },
  };

  return (
    <DashboardShell
      activeSection={activeSection}
      onSelectSection={handleSectionSelect}
      recentScans={history}
      activeReportId={activeReport.id}
      fixKitBadge={isCurrentUnlocked ? "Open" : "5"}
      onSelectScan={(scan) => {
        setActiveReport(scan);
        setIsSampleView(false);
        setUrlInput(scan.targetUrl);
        setActiveSection("scanner");
      }}
      pageTitle={sectionMeta[activeSection].title}
      pageSubtitle={sectionMeta[activeSection].subtitle}
      headerRight={
        activeSection === "patches" ? (
          <button
            type="button"
            onClick={() => setShowWhiteLabelModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.11] bg-[#16161A] px-3.5 py-2 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <Printer className="h-3.5 w-3.5 text-zinc-400" />
            Client PDF
          </button>
        ) : (
          <Link
            href="/agency"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.11] bg-[#16161A] px-3.5 py-2 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <Building2 className="h-3.5 w-3.5 text-zinc-400" />
            Batch scan
          </Link>
        )
      }
    >
      <AnimatePresence mode="wait">
        {activeSection === "scanner" && (
          <motion.div
            key="view-scanner"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="space-y-6"
          >
            {/* Clean URL Check Bar */}
            <section className="no-print surface-card rounded-2xl p-4 sm:p-5">
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="relative flex flex-1 items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Paste any website or Shopify product URL (e.g. context.dev)"
                      aria-label="Website URL to audit"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#101013] py-3 pl-10 pr-3.5 text-[14px] text-white placeholder:text-zinc-500 transition-colors focus:border-[#FF6B2C]/60 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={scanning}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-[14px] font-semibold text-[#0C0C0E] transition-all hover:bg-[#FF7E47] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {scanning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      "Run check"
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-zinc-500">Examples:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReport(SAMPLE_SHOPIFY_DAWN_REPORT);
                        setIsSampleView(true);
                        setScanError(null);
                      }}
                      className="cursor-pointer rounded-full border border-white/[0.08] bg-[#101013] px-3 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                    >
                      Shopify store
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReport(SAMPLE_SAAS_PRICING_REPORT);
                        setIsSampleView(true);
                        setScanError(null);
                      }}
                      className="cursor-pointer rounded-full border border-white/[0.08] bg-[#101013] px-3 py-1 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
                    >
                      SaaS pricing
                    </button>
                    <button
                      type="button"
                      disabled={scanning}
                      onClick={() => {
                        setUrlInput("https://www.context.dev");
                        void runLiveScan("https://www.context.dev");
                      }}
                      className="cursor-pointer rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-emerald-300 transition-colors hover:bg-emerald-500/15 disabled:opacity-50"
                    >
                      Scan context.dev live
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowKeyInput((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-zinc-400 transition-colors hover:text-white"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {showKeyInput ? "Hide options" : "API options"}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {showKeyInput && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-[#101013] p-3.5 sm:flex-row sm:items-center">
                        <input
                          type="password"
                          value={byoKey}
                          onChange={(e) => {
                            setByoKey(e.target.value);
                            handleBrandUpdate({ ...agencyBrand, byoContextDevKey: e.target.value });
                          }}
                          placeholder="Optional Context.dev API key (for deep mode & brand lookup)"
                          className="flex-1 rounded-lg border border-white/[0.1] bg-[#16161A] px-3 py-2 font-code text-[12px] text-white placeholder:text-zinc-500 focus:border-[#FF6B2C]/60 focus:outline-none"
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-[12.5px] text-zinc-300">
                          <input
                            type="checkbox"
                            checked={deepMode}
                            onChange={(e) => setDeepMode(e.target.checked)}
                            className="h-4 w-4 rounded accent-[#FF6B2C]"
                          />
                          Live AI pricing check
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>

              <AnimatePresence>
                {scanError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#FF6B2C]/30 bg-[#FF6B2C]/10 px-4 py-3 text-[13px] text-[#FF9B6E]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                    <span>{scanError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {statusBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-[13px] text-emerald-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{statusBanner}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {isSampleView && (
              <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#131317] px-4 py-3 text-[13px] text-zinc-400">
                <span>
                  <strong className="font-medium text-zinc-200">Example report:</strong>{" "}
                  {activeReport.platform === "shopify"
                    ? 'Shopify store with a hidden "Sold out" HTML leak'
                    : "Client-rendered SaaS pricing page"}
                  . Paste any URL above to check your own site.
                </span>
                <Link
                  href="/agency"
                  className="font-medium text-[#FF8F5C] transition-colors hover:text-[#FFA57B]"
                >
                  Batch scan 10 URLs →
                </Link>
              </div>
            )}

            <ScanResultDashboard
              report={activeReport}
              onOpenWhiteLabel={() => setShowWhiteLabelModal(true)}
              onOpenFixKit={() => handleSectionSelect("patches")}
            />
          </motion.div>
        )}

        {activeSection === "patches" && (
          <motion.div
            key="view-patches"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleSectionSelect("scanner")}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-zinc-400 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to {activeReport.domain} audit
              </button>

              {statusBanner && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-[12px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {statusBanner}
                </span>
              )}
            </div>

            <PatchKitPanel
              report={activeReport}
              isUnlocked={isCurrentUnlocked}
              onUnlockClick={() => void handleCheckout("founder_79")}
              onDemoUnlock={() => {
                persistUnlocked(activeReport.shareSlug);
                setStatusBanner(`Demo unlock active for ${activeReport.domain}.`);
              }}
              checkoutLoading={loadingTier !== null}
            />
          </motion.div>
        )}

        {activeSection === "pricing" && (
          <motion.div
            key="view-pricing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="space-y-5"
          >
            <button
              type="button"
              onClick={() => handleSectionSelect("scanner")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-zinc-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to site audit
            </button>

            <PricingSection
              compact
              onSelectTier={(tier) => void handleCheckout(tier)}
              loadingTier={loadingTier}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWhiteLabelModal && (
          <WhiteLabelReportModal
            report={activeReport}
            brand={agencyBrand}
            onUpdateBrand={handleBrandUpdate}
            onClose={() => setShowWhiteLabelModal(false)}
          />
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
