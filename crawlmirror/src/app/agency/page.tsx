"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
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
import { SAMPLE_SHOPIFY_DAWN_REPORT } from "@/lib/sample-reports";
import type { AgencyBrandSettings, ScanReport } from "@/lib/types";

const BRAND_STORAGE_KEY = "crawlmirror_agency_brand_v1";

const DEFAULT_BRAND: AgencyBrandSettings = {
  agencyName: "Northstar Search Labs",
  agencyLogoUrl: "",
  agencyAccentColor: "#2563EB",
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

  const parsedUrls = batchInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10);

  const runBatchScan = async () => {
    if (parsedUrls.length === 0) return;

    setRunningBatch(true);
    const collected: ScanReport[] = [];

    for (let i = 0; i < parsedUrls.length; i++) {
      const target = parsedUrls[i];
      setBatchProgress(`Checking ${i + 1} of ${parsedUrls.length}: ${target}`);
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
        // Continue to next domain
      }
    }

    setBatchProgress(
      collected.length > 0
        ? `Finished ${collected.length} of ${parsedUrls.length} prospect checks.`
        : "No URLs succeeded. Make sure each link is publicly reachable."
    );
    setRunningBatch(false);
  };

  const copyOutreachEmail = async (report: ScanReport) => {
    await navigator.clipboard.writeText(report.patchBundle.smokingGunEmail);
    setCopiedId(report.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const accentColor = brand.agencyAccentColor || "#2563EB";

  return (
    <DashboardShell
      pageTitle="Agency studio"
      pageSubtitle="Brand your client PDFs and batch-check up to 10 prospect URLs at once"
      headerRight={
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
        >
          <ScanSearch className="h-3.5 w-3.5 text-[#2563EB]" />
          Single audit
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="no-print grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Brand Settings Card with Live Header Preview */}
          <form
            onSubmit={handleSaveBrand}
            className="panel-elevated space-y-4 rounded-xl p-5 sm:p-6 lg:col-span-5"
          >
            <div className="border-b border-[#E2E8F0] pb-3.5">
              <h2 className="text-[15.5px] font-bold text-[#0F172A]">White-label branding</h2>
              <p className="mt-0.5 text-[13px] text-[#64748B]">
                Applied automatically to every client PDF you export.
              </p>
            </div>

            {/* Live Mini PDF Header Preview */}
            <div
              className="rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] p-3.5"
              style={{ borderTopWidth: 3, borderTopColor: accentColor }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-bold" style={{ color: accentColor }}>
                    {brand.agencyName || "Your Agency Name"}
                  </div>
                  <div className="text-[13px] font-semibold text-[#0F172A]">
                    AI-Crawler Visibility Report
                  </div>
                </div>
                <span
                  className="shrink-0 rounded px-2 py-0.5 font-code text-[12px] font-bold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  34/100
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#334155]">Agency name</label>
              <input
                type="text"
                value={brand.agencyName}
                onChange={(e) => updateBrand({ ...brand, agencyName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#334155]">
                Accent color
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="color"
                  value={brand.agencyAccentColor}
                  onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                  className="h-9.5 w-11 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white p-0.5"
                />
                <input
                  type="text"
                  value={brand.agencyAccentColor}
                  onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-code text-[12.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#334155]">
                PDF footer call-to-action
              </label>
              <textarea
                rows={3}
                value={brand.agencyFooterCta}
                onChange={(e) => updateBrand({ ...brand, agencyFooterCta: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="border-t border-[#E2E8F0] pt-4">
              <label className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#334155]">
                <Key className="h-3.5 w-3.5 text-[#2563EB]" />
                Own Context.dev API key (optional)
              </label>
              <input
                type="password"
                value={brand.byoContextDevKey ?? ""}
                onChange={(e) => updateBrand({ ...brand, byoContextDevKey: e.target.value })}
                placeholder="ctx_live_..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-code text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4 text-[#34D399]" />
                  Branding saved
                </>
              ) : (
                "Save branding"
              )}
            </button>
          </form>

          {/* Batch Scanner Card */}
          <div className="panel-elevated flex flex-col justify-between rounded-xl p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <div>
                  <h2 className="text-[15.5px] font-bold text-[#0F172A]">Batch prospect scanner</h2>
                  <p className="mt-0.5 text-[13px] text-[#64748B]">
                    Paste up to 10 Shopify product links or domains, one per line.
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-[#F2F4F7] px-2.5 py-1 font-code text-[12px] font-semibold text-[#334155] tabular-nums">
                  {parsedUrls.length} / 10 URLs
                </span>
              </div>

              <textarea
                rows={12}
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder={"https://brand-one.com\nhttps://brand-two.com/products/hero-sku"}
                className="mt-4 w-full rounded-lg border border-[#CBD5E1] bg-[#FAFAFB] p-3.5 font-code text-[13px] leading-[1.7] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-[#475569]">{batchProgress}</span>
              <button
                type="button"
                onClick={() => void runBatchScan()}
                disabled={runningBatch || parsedUrls.length === 0}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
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
        <section className="no-print panel-elevated overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-3.5 sm:px-6">
            <h2 className="text-[15.5px] font-bold text-[#0F172A]">
              Checked prospects ({results.length})
            </h2>
            <span className="font-code text-[12px] text-[#64748B]">Newest first</span>
          </div>

          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#FAFAFB] text-[11.5px] font-semibold text-[#64748B]">
                  <th className="px-5 py-3 sm:px-6">Website</th>
                  <th className="px-4 py-3">Readability</th>
                  <th className="px-4 py-3">Hidden copy</th>
                  <th className="px-4 py-3">Main finding</th>
                  <th className="px-5 py-3 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {results.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-[#FAFAFB]">
                    <td className="px-5 py-3.5 sm:px-6">
                      <div className="text-[13.5px] font-semibold text-[#0F172A]">{r.domain}</div>
                      <div className="max-w-xs truncate font-code text-[11.5px] text-[#64748B]">
                        {r.targetUrl}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-12 font-code text-[13px] font-semibold tabular-nums ${
                            r.aiReadabilityScore < 60
                              ? "text-[#DC2626]"
                              : r.aiReadabilityScore < 80
                                ? "text-[#D97706]"
                                : "text-[#059669]"
                          }`}
                        >
                          {r.aiReadabilityScore}/100
                        </span>
                        <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#E2E8F0] sm:block">
                          <div
                            style={{ width: `${r.aiReadabilityScore}%` }}
                            className={`h-full rounded-full ${
                              r.aiReadabilityScore < 60
                                ? "bg-[#DC2626]"
                                : r.aiReadabilityScore < 80
                                  ? "bg-[#D97706]"
                                  : "bg-[#059669]"
                            }`}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-code text-[#334155] tabular-nums">
                      {r.contentLossPercent}%
                    </td>
                    <td className="px-4 py-3.5">
                      {r.shopifySoldOutLeak ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] px-2 py-0.5 text-[12px] font-semibold text-[#B91C1C]">
                          <ShieldAlert className="h-3 w-3 text-[#DC2626]" />
                          Sold-out leak
                        </span>
                      ) : r.findings.some((f) => f.severity === "critical") ? (
                        <span className="inline-flex items-center rounded-md bg-[#FFFBEB] px-2 py-0.5 text-[12px] font-semibold text-[#B45309]">
                          Critical issue
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[12px] font-semibold text-[#047857]">
                          Looking good
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right sm:px-6">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void copyOutreachEmail(r)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
                        >
                          {copiedId === r.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#059669]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Mail className="h-3.5 w-3.5 text-[#2563EB]" />
                              Copy email
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewReport(r)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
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
      </div>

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
