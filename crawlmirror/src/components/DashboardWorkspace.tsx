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
  agencyAccentColor: "#2563EB",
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
      subtitle: "Compare rendered browser output against raw AI crawler HTML",
    },
    patches: {
      title: "Fix kit",
      subtitle: `Generated remediation files for ${activeReport.domain}`,
    },
    pricing: {
      title: "Passes",
      subtitle: "One-time unlock passes with zero recurring fees",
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
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
          >
            <Printer className="h-3.5 w-3.5 text-[#475569]" />
            Client PDF
          </button>
        ) : (
          <Link
            href="/agency"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
          >
            <Building2 className="h-3.5 w-3.5 text-[#475569]" />
            Batch scan
          </Link>
        )
      }
    >
      {activeSection === "scanner" && (
        <div className="space-y-5">
          {/* Operational URL Command Bar */}
          <section className="no-print panel-elevated rounded-xl p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex flex-1 items-center">
                  <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste any website or Shopify product URL (e.g. context.dev)"
                    aria-label="Website URL to audit"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-[#FAFAFB] py-2.5 pl-10 pr-3.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={scanning}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-65"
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[#64748B]">Samples:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReport(SAMPLE_SHOPIFY_DAWN_REPORT);
                      setIsSampleView(true);
                      setScanError(null);
                    }}
                    className="cursor-pointer rounded-md border border-[#E2E8F0] bg-[#FAFAFB] px-2.5 py-1 font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-[#F2F4F7]"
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
                    className="cursor-pointer rounded-md border border-[#E2E8F0] bg-[#FAFAFB] px-2.5 py-1 font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-[#F2F4F7]"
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
                    className="cursor-pointer rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 font-medium text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] disabled:opacity-50"
                  >
                    Scan context.dev live
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowKeyInput((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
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
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] p-3 sm:flex-row sm:items-center">
                      <input
                        type="password"
                        value={byoKey}
                        onChange={(e) => {
                          setByoKey(e.target.value);
                          handleBrandUpdate({ ...agencyBrand, byoContextDevKey: e.target.value });
                        }}
                        placeholder="Optional Context.dev API key (for deep mode & brand lookup)"
                        className="flex-1 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 font-code text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#334155]">
                        <input
                          type="checkbox"
                          checked={deepMode}
                          onChange={(e) => setDeepMode(e.target.checked)}
                          className="h-4 w-4 rounded accent-[#2563EB]"
                        />
                        Live AI pricing check
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>

            {scanError && (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{scanError}</span>
              </div>
            )}

            {statusBanner && (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-[13px] text-[#047857]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>{statusBanner}</span>
              </div>
            )}
          </section>

          {isSampleView && (
            <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px] text-[#475569]">
              <span>
                <strong className="font-semibold text-[#0F172A]">Sample audit:</strong>{" "}
                {activeReport.platform === "shopify"
                  ? 'Shopify store with a hidden "Sold out" HTML leak'
                  : "Client-rendered SaaS pricing page"}
                . Paste any URL above to inspect your own site.
              </span>
              <Link
                href="/agency"
                className="font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
              >
                Batch scan 10 URLs
              </Link>
            </div>
          )}

          <ScanResultDashboard
            report={activeReport}
            onOpenWhiteLabel={() => setShowWhiteLabelModal(true)}
            onOpenFixKit={() => handleSectionSelect("patches")}
          />
        </div>
      )}

      {activeSection === "patches" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleSectionSelect("scanner")}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {activeReport.domain} audit
            </button>

            {statusBanner && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ECFDF5] px-3 py-1 text-[12px] font-medium text-[#047857] ring-1 ring-[#A7F3D0]">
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
        </div>
      )}

      {activeSection === "pricing" && (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => handleSectionSelect("scanner")}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site audit
          </button>

          <PricingSection
            compact
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      )}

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
