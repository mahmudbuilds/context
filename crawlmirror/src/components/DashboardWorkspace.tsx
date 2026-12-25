"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Key,
  Loader2,
  Printer,
  ScanSearch,
} from "lucide-react";
import { DashboardShell, type DashboardSection } from "./DashboardShell";
import { ScanResultDashboard } from "./ScanResultDashboard";
import { PatchKitPanel } from "./PatchKitPanel";
import { PricingSection, type CheckoutTier } from "./PricingSection";
import { WhiteLabelReportModal } from "./WhiteLabelReportModal";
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
  agencyAccentColor: "#FF6600",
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
        setScanError("Enter a public website or Shopify product URL to run a live audit.");
        return;
      }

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
        setStatusBanner(
          params.get("demoUnlock") === "1"
            ? "Demo unlock active — copy any file or export the full .zip bundle."
            : "Payment confirmed. Your full fix kit and .zip export are unlocked."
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
    if (section === "patches") {
      document.getElementById("patches")?.scrollIntoView({ behavior: "smooth" });
    } else if (section === "pricing") {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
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
        setStatusBanner(
          "Local preview: Stripe keys are not set in .env.local yet, so this fix kit was unlocked for testing."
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

  return (
    <DashboardShell
      activeSection={activeSection}
      onSelectSection={handleSectionSelect}
      recentScans={history}
      activeReportId={activeReport.id}
      onSelectScan={(scan) => {
        setActiveReport(scan);
        setIsSampleView(false);
        setUrlInput(scan.targetUrl);
      }}
      pageTitle="Crawler X-Ray"
      pageSubtitle="Compare JS-rendered browser copy against raw OAI-SearchBot HTML"
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setShowWhiteLabelModal(true)}
            className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#1D1B19] px-3 py-1.5 text-[13px] font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white sm:inline-flex"
          >
            <Printer className="h-3.5 w-3.5 text-[#FF6600]" />
            Client PDF
          </button>
          <Link
            href="/agency"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#EAEAE6] px-3.5 py-1.5 text-[13px] font-medium text-[#111010] transition-colors hover:bg-white"
          >
            <Building2 className="h-3.5 w-3.5" />
            Batch studio
          </Link>
        </>
      }
    >
      {/* Live Scanner Bar */}
      <section className="no-print rounded-lg border border-white/[0.12] bg-[#1D1B19] p-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex flex-1 items-center">
              <ScanSearch className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#FF6600]" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Enter a Shopify product URL, pricing page, or domain (e.g. context.dev)"
                aria-label="Website URL to audit"
                className="w-full rounded-md border border-white/[0.08] bg-[#25221F] py-2.5 pl-10 pr-3 font-code text-[13px] text-white placeholder:text-white/42 focus:border-[#FF6600] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={scanning}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#FF6600] px-5 py-2.5 text-[14px] font-semibold text-[#111010] transition-colors hover:bg-[#FF791F] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Auditing...
                </>
              ) : (
                "Run live audit"
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-white/48">Samples:</span>
              <button
                type="button"
                onClick={() => {
                  setActiveReport(SAMPLE_SHOPIFY_DAWN_REPORT);
                  setIsSampleView(true);
                  setScanError(null);
                }}
                className="cursor-pointer rounded border border-white/[0.1] bg-[#25221F] px-2.5 py-1 text-white/82 transition-colors hover:border-[#FF6600] hover:text-white"
              >
                Shopify Dawn leak
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveReport(SAMPLE_SAAS_PRICING_REPORT);
                  setIsSampleView(true);
                  setScanError(null);
                }}
                className="cursor-pointer rounded border border-white/[0.1] bg-[#25221F] px-2.5 py-1 text-white/82 transition-colors hover:border-[#FF6600] hover:text-white"
              >
                Client-rendered SaaS
              </button>
              <button
                type="button"
                disabled={scanning}
                onClick={() => {
                  setUrlInput("https://www.context.dev");
                  void runLiveScan("https://www.context.dev");
                }}
                className="cursor-pointer rounded border border-[#34B37E]/38 bg-[#34B37E]/12 px-2.5 py-1 text-[#5CD19F] transition-colors hover:bg-[#34B37E]/22 disabled:opacity-50"
              >
                Audit context.dev live
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowKeyInput((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-white/58 hover:text-white"
            >
              <Key className="h-3.5 w-3.5 text-[#FF6600]" />
              {showKeyInput ? "Hide Context.dev key" : "Use own Context.dev key"}
            </button>
          </div>

          {showKeyInput && (
            <div className="flex flex-col gap-3 rounded-md border border-white/[0.08] bg-[#151413] p-3 sm:flex-row sm:items-center">
              <input
                type="password"
                value={byoKey}
                onChange={(e) => {
                  setByoKey(e.target.value);
                  handleBrandUpdate({ ...agencyBrand, byoContextDevKey: e.target.value });
                }}
                placeholder="Optional: Context.dev API key (enables Brand Lookup and Live AI Pricing Verification)"
                className="flex-1 rounded border border-white/[0.12] bg-[#25221F] px-3 py-2 font-code text-xs text-white placeholder:text-white/40 focus:border-[#FF6600] focus:outline-none"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-xs text-white/80">
                <input
                  type="checkbox"
                  checked={deepMode}
                  onChange={(e) => setDeepMode(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#FF6600]"
                />
                Include live AI pricing check
              </label>
            </div>
          )}
        </form>

        {scanError && (
          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-[#FF6600]/40 bg-[#271810] px-3.5 py-2.5 text-xs text-[#FFA05C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6600]" />
            <span>{scanError}</span>
          </div>
        )}

        {statusBanner && (
          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-[#34B37E]/35 bg-[#18241E] px-3.5 py-2.5 text-xs text-[#7FE0B5]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34B37E]" />
            <span>{statusBanner}</span>
          </div>
        )}
      </section>

      {/* Main Active Report */}
      <div className="mt-6 space-y-6">
        {isSampleView && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.08] bg-[#1B1A19] px-4 py-2.5 text-xs text-white/68">
            <span>
              <strong className="font-medium text-[#FF8B3D]">Sample audit:</strong> Viewing{" "}
              {activeReport.platform === "shopify"
                ? 'a Shopify Dawn "Sold out" HTML leak'
                : "a client-rendered SaaS pricing page"}
              . Paste any public URL above to run a live scan.
            </span>
            <Link href="/agency" className="font-medium text-[#5CD19F] hover:underline">
              Batch-scan 10 prospects
            </Link>
          </div>
        )}

        <ScanResultDashboard
          report={activeReport}
          onOpenWhiteLabel={() => setShowWhiteLabelModal(true)}
        />

        <PatchKitPanel
          report={activeReport}
          isUnlocked={isCurrentUnlocked}
          onUnlockClick={() => void handleCheckout("founder_79")}
          onDemoUnlock={() => {
            persistUnlocked(activeReport.shareSlug);
            setStatusBanner(
              `Demo unlock active for ${activeReport.domain}. Copy any file or download the .zip bundle.`
            );
          }}
          checkoutLoading={loadingTier !== null}
        />

        <div className="no-print border-t border-white/[0.08] pt-4">
          <PricingSection
            onSelectTier={(tier) => void handleCheckout(tier)}
            loadingTier={loadingTier}
          />
        </div>
      </div>

      {showWhiteLabelModal && (
        <WhiteLabelReportModal
          report={activeReport}
          brand={agencyBrand}
          onUpdateBrand={handleBrandUpdate}
          onClose={() => setShowWhiteLabelModal(false)}
        />
      )}
    </DashboardShell>
  );
}
