"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  agencyAccentColor: "#FF6600",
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
      setBatchProgress(`Scanning ${i + 1} of ${urls.length}: ${target}`);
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
        ? `Completed ${collected.length} of ${urls.length} prospect audits.`
        : "No domains succeeded. Verify the URLs are publicly reachable."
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
      pageTitle="White-label studio"
      pageSubtitle="Customize client PDF branding and batch-scan up to ten prospect URLs"
      headerRight={
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#1D1B19] px-3 py-1.5 text-[13px] font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white"
        >
          <ScanSearch className="h-3.5 w-3.5 text-[#FF6600]" />
          Single audit
        </Link>
      }
    >
      <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveBrand}
          className="space-y-4 rounded-lg border border-white/[0.12] bg-[#1D1B19] p-5 lg:col-span-5"
        >
          <div className="border-b border-white/[0.08] pb-3">
            <h2 className="font-display text-base font-medium text-white">
              Client report branding
            </h2>
            <p className="mt-0.5 text-xs text-white/52">
              Applied to every white-label PDF you print or export.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/68">Agency name</label>
            <input
              type="text"
              value={brand.agencyName}
              onChange={(e) => updateBrand({ ...brand, agencyName: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#25221F] px-3 py-2 text-sm text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-white/68">Accent color</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={brand.agencyAccentColor}
                onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                className="h-9 w-11 cursor-pointer rounded border border-white/[0.12] bg-[#25221F] p-0.5"
              />
              <input
                type="text"
                value={brand.agencyAccentColor}
                onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                className="w-full rounded-md border border-white/[0.12] bg-[#25221F] px-3 py-2 font-code text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-white/68">PDF footer call-to-action</label>
            <textarea
              rows={3}
              value={brand.agencyFooterCta}
              onChange={(e) => updateBrand({ ...brand, agencyFooterCta: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#25221F] px-3 py-2 text-xs leading-relaxed text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/68">
              <Key className="h-3.5 w-3.5 text-[#FF6600]" />
              BYO Context.dev API key ($0 COGS)
            </label>
            <input
              type="password"
              value={brand.byoContextDevKey ?? ""}
              onChange={(e) => updateBrand({ ...brand, byoContextDevKey: e.target.value })}
              placeholder="ctx_live_..."
              className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#25221F] px-3 py-2 font-code text-xs text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#EAEAE6] px-4 py-2.5 text-[14px] font-medium text-[#111010] transition-colors hover:bg-white"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4 text-[#0D6E66]" />
                Settings saved
              </>
            ) : (
              "Save brand settings"
            )}
          </button>
        </form>

        <div className="flex flex-col justify-between rounded-lg border border-white/[0.12] bg-[#1D1B19] p-5 lg:col-span-7">
          <div>
            <div className="border-b border-white/[0.08] pb-3">
              <h2 className="font-display text-base font-medium text-white">
                Batch prospect scanner
              </h2>
              <p className="mt-0.5 text-xs text-white/54">
                Paste up to 10 Shopify product URLs or domains, one per line.
              </p>
            </div>

            <textarea
              rows={9}
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              placeholder={"https://brand-one.com\nhttps://brand-two.com/products/hero-sku"}
              className="mt-3.5 w-full rounded-md border border-white/[0.12] bg-[#25221F] p-3.5 font-code text-xs leading-relaxed text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-white/55">{batchProgress}</span>
            <button
              type="button"
              onClick={() => void runBatchScan()}
              disabled={runningBatch}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FF6600] px-4 py-2.5 text-[14px] font-semibold text-[#111010] transition-colors hover:bg-[#FF791F] disabled:opacity-60"
            >
              {runningBatch ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Auditing prospects...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run batch audit
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Prospect Results Table */}
      <section className="no-print mt-6 overflow-hidden rounded-lg border border-white/[0.12] bg-[#1D1B19]">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#181615] px-5 py-3.5">
          <h2 className="font-display text-base font-medium text-white">
            Prospect queue ({results.length})
          </h2>
          <span className="text-xs text-white/48">Most recent first</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#151413] text-xs font-medium text-white/52">
                <th className="px-5 py-3">Prospect domain</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Blindness gap</th>
                <th className="px-4 py-3">Primary finding</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {results.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-5 py-3.5">
                    <div className="text-sm font-medium text-white">{r.domain}</div>
                    <div className="max-w-xs truncate font-code text-[11px] text-white/46">
                      {r.targetUrl}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-code text-sm font-medium tabular-nums">
                    <span
                      className={
                        r.aiReadabilityScore < 60
                          ? "text-[#FF6600]"
                          : r.aiReadabilityScore < 80
                            ? "text-[#E09F3E]"
                            : "text-[#5CD19F]"
                      }
                    >
                      {r.aiReadabilityScore}/100
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-code tabular-nums text-white/80">
                    {r.contentLossPercent}% lost
                  </td>
                  <td className="px-4 py-3.5">
                    {r.shopifySoldOutLeak ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/38 bg-[#FF6600]/14 px-2 py-0.5 text-xs font-medium text-[#FF8B3D]">
                        <ShieldAlert className="h-3 w-3" />
                        Sold-out leak
                      </span>
                    ) : r.findings.some((f) => f.severity === "critical") ? (
                      <span className="inline-flex items-center rounded border border-[#E09F3E]/35 bg-[#E09F3E]/12 px-2 py-0.5 text-xs font-medium text-[#EBB866]">
                        Critical block
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded border border-[#34B37E]/30 bg-[#34B37E]/12 px-2 py-0.5 text-xs text-[#5CD19F]">
                        Minor gaps
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyOutreachEmail(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#25221F] px-2.5 py-1.5 text-xs font-medium text-white/85 hover:border-white/30 hover:text-white"
                      >
                        {copiedId === r.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#5CD19F]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Mail className="h-3 w-3 text-[#FF6600]" />
                            Copy email
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewReport(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#EAEAE6] px-2.5 py-1.5 text-xs font-medium text-[#111010] hover:bg-white"
                      >
                        <Printer className="h-3 w-3" />
                        Client PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {previewReport && (
        <WhiteLabelReportModal
          report={previewReport}
          brand={brand}
          onUpdateBrand={updateBrand}
          onClose={() => setPreviewReport(null)}
        />
      )}
    </DashboardShell>
  );
}
