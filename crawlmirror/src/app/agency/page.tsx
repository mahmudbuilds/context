"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Key,
  Loader2,
  Mail,
  Play,
  Printer,
  ScanSearch,
  ShieldAlert,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { WhiteLabelReportModal } from "@/components/WhiteLabelReportModal";
import { EASE_OUT_EXPO } from "@/components/ScrollReveal";
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";
import type { AgencyBrandSettings, ScanReport } from "@/lib/types";

const BRAND_STORAGE_KEY = "crawlmirror_agency_brand_v1";

const DEFAULT_BRAND: AgencyBrandSettings = {
  agencyName: "Northstar Search Labs",
  agencyLogoUrl: "",
  agencyAccentColor: "#0055FF",
  agencyFooterCta:
    "Reply to this teardown to book a 15-minute implementation sprint — we deploy all Liquid, robots.txt, /llms.txt, and JSON-LD patches in 48 hours.",
  byoContextDevKey: "",
};

export default function AgencyStudioPage() {
  const [brand, setBrand] = useState<AgencyBrandSettings>(DEFAULT_BRAND);
  const [savedNotice, setSavedNotice] = useState(false);

  const [batchInput, setBatchInput] = useState("https://www.context.dev\nhttps://example.com");
  const [runningBatch, setRunningBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState("");
  const [results, setResults] = useState<ScanReport[]>([SAMPLE_SHOPIFY_DAWN_REPORT]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<ScanReport | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(BRAND_STORAGE_KEY);
        if (saved) {
          setBrand({ ...DEFAULT_BRAND, ...(JSON.parse(saved) as AgencyBrandSettings) });
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const updateBrand = (next: AgencyBrandSettings) => {
    setBrand(next);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrand(brand);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const runBatchScan = async () => {
    const urls = batchInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 10);

    if (urls.length === 0) return;

    setRunningBatch(true);
    const collected: ScanReport[] = [];

    for (let i = 0; i < urls.length; i++) {
      const target = urls[i];
      setBatchProgress(`Checking ${i + 1} of ${urls.length}: ${target}`);
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (brand.byoContextDevKey?.trim()) {
          headers["x-context-dev-key"] = brand.byoContextDevKey.trim();
        }
        const res = await fetch("/api/scan", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: target, deepMode: false }),
        });
        const text = await res.text();
        let data: { report?: ScanReport } = {};
        try {
          data = JSON.parse(text) as { report?: ScanReport };
        } catch {
          data = {};
        }
        if (res.ok && data.report) {
          collected.push(data.report);
          setResults((prev) => [
            data.report!,
            ...prev.filter((r) => r.targetUrl !== data.report!.targetUrl),
          ]);
        }
      } catch {
        // Continue to next prospect domain
      }
    }

    setBatchProgress(
      collected.length > 0
        ? `Finished ${collected.length} of ${urls.length} prospect checks.`
        : "No URLs succeeded. Make sure each link is publicly reachable."
    );
    setRunningBatch(false);
  };

  const copyOutreachEmail = async (report: ScanReport) => {
    await navigator.clipboard.writeText(report.patchBundle.smokingGunEmail);
    setCopiedId(report.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <DashboardShell
      pageTitle="Agency studio"
      pageSubtitle="Brand your client PDFs and batch-check up to 10 prospect URLs at once"
      headerRight={
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-3.5 py-1.5 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4]"
        >
          <ScanSearch className="h-3.5 w-3.5 text-[#0055FF]" />
          Single audit
        </Link>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        className="space-y-6"
      >
        <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Brand Settings Card */}
          <form
            onSubmit={handleSaveBrand}
            className="surface-elevated space-y-5 rounded-2xl p-6 lg:col-span-5"
          >
            <div className="border-b border-[#E5E4E1] pb-4">
              <h2 className="text-[16px] font-semibold text-[#111111]">Client report branding</h2>
              <p className="mt-1 text-[13px] text-[#57534E]">
                Applied automatically to every white-label PDF you export.
              </p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#292524]">Agency name</label>
              <input
                type="text"
                value={brand.agencyName}
                onChange={(e) => updateBrand({ ...brand, agencyName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 text-[14px] text-[#111111] transition-colors focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#292524]">Accent color</label>
              <div className="mt-1.5 flex items-center gap-2.5">
                <input
                  type="color"
                  value={brand.agencyAccentColor}
                  onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                  className="h-10 w-12 cursor-pointer rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] p-1"
                />
                <input
                  type="text"
                  value={brand.agencyAccentColor}
                  onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                  className="w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 font-code text-[13px] text-[#111111] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#292524]">
                PDF footer call-to-action
              </label>
              <textarea
                rows={3}
                value={brand.agencyFooterCta}
                onChange={(e) => updateBrand({ ...brand, agencyFooterCta: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#111111] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="border-t border-[#E5E4E1] pt-4">
              <label className="flex items-center gap-1.5 text-[13px] font-medium text-[#292524]">
                <Key className="h-3.5 w-3.5 text-[#0055FF]" />
                Own Context.dev API key (optional)
              </label>
              <input
                type="password"
                value={brand.byoContextDevKey ?? ""}
                onChange={(e) => updateBrand({ ...brand, byoContextDevKey: e.target.value })}
                placeholder="ctx_live_..."
                className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 font-code text-[13px] text-[#111111] placeholder:text-[#8E8983] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.985]"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4 text-[#4ADE80]" />
                  Branding saved
                </>
              ) : (
                "Save branding"
              )}
            </button>
          </form>

          {/* Batch Scanner Card */}
          <div className="surface-elevated flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
            <div>
              <div className="border-b border-[#E5E4E1] pb-4">
                <h2 className="text-[16px] font-semibold text-[#111111]">Batch prospect scanner</h2>
                <p className="mt-1 text-[13px] text-[#57534E]">
                  Paste up to 10 Shopify product links or domains, one per line.
                </p>
              </div>

              <textarea
                rows={10}
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder={"https://brand-one.com\nhttps://brand-two.com/products/hero-sku"}
                className="mt-4 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] p-4 font-code text-[13px] leading-[1.7] text-[#111111] placeholder:text-[#8E8983] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-[#57534E]">{batchProgress}</span>
              <button
                type="button"
                onClick={() => void runBatchScan()}
                disabled={runningBatch}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-[14px] font-medium text-white transition-all hover:bg-[#292524] active:scale-[0.985] disabled:opacity-60"
              >
                {runningBatch ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking prospects...
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Run batch check
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Prospect Queue Table */}
        <section className="no-print surface-elevated overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-[#E5E4E1] bg-[#FFFFFF] px-6 py-4">
            <h2 className="text-[16px] font-semibold text-[#111111]">
              Checked prospects ({results.length})
            </h2>
            <span className="font-code text-[12px] text-[#78736F]">Newest first</span>
          </div>

          <div className="overflow-x-auto bg-[#FFFFFF]">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E4E1] bg-[#F9F9F8] font-code text-[11px] font-medium uppercase tracking-[0.04em] text-[#78736F]">
                  <th className="px-6 py-3.5">Website</th>
                  <th className="px-4 py-3.5">Score</th>
                  <th className="px-4 py-3.5">Hidden copy</th>
                  <th className="px-4 py-3.5">Main finding</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBEAE7]">
                {results.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-[#FAF9F7]">
                    <td className="px-6 py-4">
                      <div className="text-[14px] font-medium text-[#111111]">{r.domain}</div>
                      <div className="max-w-xs truncate font-code text-[11.5px] text-[#78736F]">
                        {r.targetUrl}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-code text-[14px] font-medium tabular-nums">
                      <span
                        className={
                          r.aiReadabilityScore < 60
                            ? "text-[#E5391D]"
                            : r.aiReadabilityScore < 80
                              ? "text-[#B45309]"
                              : "text-[#14832B]"
                        }
                      >
                        {r.aiReadabilityScore}/100
                      </span>
                    </td>
                    <td className="px-4 py-4 font-code text-[#292524] tabular-nums">
                      {r.contentLossPercent}%
                    </td>
                    <td className="px-4 py-4">
                      {r.shopifySoldOutLeak ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EF] px-2.5 py-0.5 text-[12px] font-medium text-[#B91C1C]">
                          <ShieldAlert className="h-3 w-3 text-[#E5391D]" />
                          Sold-out leak
                        </span>
                      ) : r.findings.some((f) => f.severity === "critical") ? (
                        <span className="inline-flex items-center rounded-full bg-[#FEF7EA] px-2.5 py-0.5 text-[12px] font-medium text-[#9A4A06]">
                          Critical issue
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#EEFAF1] px-2.5 py-0.5 text-[12px] font-medium text-[#14832B]">
                          Looking good
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void copyOutreachEmail(r)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-1.5 text-[12.5px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4]"
                        >
                          {copiedId === r.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#14832B]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Mail className="h-3.5 w-3.5 text-[#0055FF]" />
                              Copy email
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewReport(r)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#292524]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </motion.div>

      <AnimatePresence>
        {previewReport && (
          <WhiteLabelReportModal
            report={previewReport}
            brand={brand}
            onUpdateBrand={updateBrand}
            onClose={() => setPreviewReport(null)}
          />
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
