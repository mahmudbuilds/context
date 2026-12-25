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
        : "No domains succeeded. Verify URLs are publicly reachable."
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
      pageTitle="Agency White-Label Studio"
      pageSubtitle="Batch-scan prospects, customize white-label PDF branding, and export Smoking-Gun outreach"
      headerRight={
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md border border-[#443F3D] bg-[#1E1B19] px-3 py-1.5 font-code text-[11px] uppercase tracking-wider text-white/85 transition-colors hover:border-white/35 hover:text-white"
        >
          <ScanSearch className="h-3.5 w-3.5 text-[#FF6600]" />
          Single X-Ray
        </Link>
      }
    >
      <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: White-Label Brand & BYO Key Settings */}
        <form
          onSubmit={handleSaveBrand}
          className="space-y-4 rounded-lg border border-[#443F3D]/80 bg-[#1E1B19] p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h2 className="text-sm font-medium text-white">White-Label PDF &amp; BYO Key</h2>
            <span className="font-code text-[10px] uppercase tracking-wider text-[#FF6600]">
              01 · BRAND
            </span>
          </div>

          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              Agency Name
            </label>
            <input
              type="text"
              value={brand.agencyName}
              onChange={(e) => updateBrand({ ...brand, agencyName: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-xs text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              Brand Accent Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={brand.agencyAccentColor}
                onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                className="h-9 w-11 cursor-pointer rounded border border-[#443F3D] bg-[#272320] p-0.5"
              />
              <input
                type="text"
                value={brand.agencyAccentColor}
                onChange={(e) => updateBrand({ ...brand, agencyAccentColor: e.target.value })}
                className="w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 font-code text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              PDF Footer Call-To-Action
            </label>
            <textarea
              rows={3}
              value={brand.agencyFooterCta}
              onChange={(e) => updateBrand({ ...brand, agencyFooterCta: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-xs text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <label className="flex items-center gap-1.5 font-code text-[10px] uppercase tracking-[0.14em] text-white/55">
              <Key className="h-3.5 w-3.5 text-[#FF6600]" />
              BYO Context.dev API Key ($0 COGS)
            </label>
            <input
              type="password"
              value={brand.byoContextDevKey ?? ""}
              onChange={(e) => updateBrand({ ...brand, byoContextDevKey: e.target.value })}
              placeholder="ctx_live_..."
              className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 font-code text-xs text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#EAEAE6] px-4 py-2.5 text-xs font-medium text-[#111010] transition-colors hover:bg-white"
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0D6E66]" />
                Saved White-Label Settings
              </>
            ) : (
              "Save White-Label Settings"
            )}
          </button>
        </form>

        {/* Right: Batch Prospect Scanner */}
        <div className="flex flex-col justify-between rounded-lg border border-[#443F3D]/80 bg-[#1E1B19] p-5 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="text-sm font-medium text-white">
                Batch Prospect Scanner (Up to 10 URLs)
              </h2>
              <span className="font-code text-[10px] uppercase tracking-wider text-[#66F646]">
                02 · PROSPECT QUEUE
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-white/60">
              Paste one Shopify product URL or prospect domain per line. CrawlMirror audits each
              live and generates a bespoke Smoking-Gun cold email + white-label PDF teardown.
            </p>

            <textarea
              rows={8}
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              placeholder={"https://brand-one.com\nhttps://brand-two.com/products/hero-sku"}
              className="mt-3 w-full rounded-md border border-[#443F3D] bg-[#272320] p-3.5 font-code text-xs leading-relaxed text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-code text-[11px] text-white/55">{batchProgress}</span>
            <button
              type="button"
              onClick={() => void runBatchScan()}
              disabled={runningBatch}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FF6600] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#111010] transition-colors hover:bg-[#FF7B24] disabled:opacity-60"
            >
              {runningBatch ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Scanning Prospects...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run Batch Prospect Audit
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Prospect Results Table */}
      <section className="no-print mt-6 overflow-hidden rounded-lg border border-[#443F3D]/80 bg-[#1E1B19]">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#191716] px-5 py-3.5">
          <h2 className="text-sm font-medium text-white">
            Prospect Lead Queue ({results.length})
          </h2>
          <span className="font-code text-[11px] uppercase tracking-wider text-white/45">
            READY FOR OUTBOUND
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#161514] font-code text-[10px] uppercase tracking-[0.14em] text-white/48">
                <th className="px-5 py-3">Prospect Domain</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Blindness Gap</th>
                <th className="px-4 py-3">Smoking Gun</th>
                <th className="px-5 py-3 text-right">Agency Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {results.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-white">{r.domain}</div>
                    <div className="max-w-xs truncate font-code text-[11px] text-white/45">
                      {r.targetUrl}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-code font-semibold tabular-nums">
                    <span
                      className={
                        r.aiReadabilityScore < 60
                          ? "text-[#FF6600]"
                          : r.aiReadabilityScore < 80
                            ? "text-[#FFB020]"
                            : "text-[#66F646]"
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
                      <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/40 bg-[#FF6600]/14 px-2 py-0.5 font-code text-[10px] font-semibold uppercase text-[#FF8B3D]">
                        <ShieldAlert className="h-3 w-3" />
                        SOLD-OUT LEAK
                      </span>
                    ) : r.findings.some((f) => f.severity === "critical") ? (
                      <span className="inline-flex items-center rounded border border-[#FFB020]/35 bg-[#FFB020]/12 px-2 py-0.5 font-code text-[10px] font-semibold uppercase text-[#FFC966]">
                        CRITICAL BLOCK
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded border border-[#66F646]/30 bg-[#66F646]/10 px-2 py-0.5 font-code text-[10px] uppercase text-[#66F646]">
                        MINOR GAPS
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyOutreachEmail(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#443F3D] bg-[#272320] px-2.5 py-1.5 font-code text-[11px] text-white/85 hover:border-white/35 hover:text-white"
                      >
                        {copiedId === r.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#66F646]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Mail className="h-3 w-3 text-[#FF6600]" />
                            Cold Email
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewReport(r)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#EAEAE6] px-2.5 py-1.5 text-[11px] font-medium text-[#111010] hover:bg-white"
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
