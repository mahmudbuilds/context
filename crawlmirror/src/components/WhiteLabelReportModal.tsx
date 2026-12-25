"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import type { AgencyBrandSettings, ScanReport } from "@/lib/types";

export function WhiteLabelReportModal({
  report,
  brand,
  onUpdateBrand,
  onClose,
}: {
  report: ScanReport;
  brand: AgencyBrandSettings;
  onUpdateBrand: (next: AgencyBrandSettings) => void;
  onClose: () => void;
}) {
  const [localBrand, setLocalBrand] = useState<AgencyBrandSettings>(brand);

  const handleField = (field: keyof AgencyBrandSettings, value: string) => {
    const next = { ...localBrand, [field]: value };
    setLocalBrand(next);
    onUpdateBrand(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-8">
      <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-[#443F3D] bg-[#161514] shadow-2xl">
        {/* Top Modal Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#191716] px-5 py-4">
          <div>
            <h3 className="text-sm font-medium text-white">
              White-Label Agency Pitch Report (Print / Save as PDF)
            </h3>
            <p className="font-code text-[11px] text-white/50">
              Customize your agency brand below — prints as a clean white executive PDF sheet.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FF6600] px-4 py-2 text-xs font-medium text-[#111010] transition-colors hover:bg-[#FF7A22]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center rounded-md border border-white/[0.12] bg-[#272320] p-2 text-white/70 hover:text-white"
              aria-label="Close white-label preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Brand Editor Controls */}
        <div className="no-print grid grid-cols-1 gap-3 border-b border-white/[0.08] bg-[#1E1B19] px-5 py-4 sm:grid-cols-3">
          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              Agency Name
            </label>
            <input
              type="text"
              value={localBrand.agencyName}
              onChange={(e) => handleField("agencyName", e.target.value)}
              placeholder="Northstar Search Labs"
              className="mt-1 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-1.5 text-xs text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              Accent Color
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-[#443F3D] bg-[#272320] p-0.5"
              />
              <input
                type="text"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="w-full rounded-md border border-[#443F3D] bg-[#272320] px-2.5 py-1.5 font-code text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
              Footer Call-To-Action
            </label>
            <input
              type="text"
              value={localBrand.agencyFooterCta}
              onChange={(e) => handleField("agencyFooterCta", e.target.value)}
              placeholder="Book a 15-min technical fix sprint"
              className="mt-1 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-1.5 text-xs text-white focus:border-[#FF6600] focus:outline-none"
            />
          </div>
        </div>

        {/* Crisp White Printable Client Sheet */}
        <div className="p-5 sm:p-8">
          <div className="print-only-sheet mx-auto rounded-lg border border-[#E5E1D8] bg-white p-8 text-[#111010] shadow-xl">
            <div
              className="flex flex-wrap items-start justify-between gap-4 border-b-2 pb-5"
              style={{ borderColor: localBrand.agencyAccentColor || "#FF6600" }}
            >
              <div>
                <div
                  className="font-code text-xs font-bold uppercase tracking-[0.16em]"
                  style={{ color: localBrand.agencyAccentColor || "#FF6600" }}
                >
                  {localBrand.agencyName || "AI Search Technical Audit"}
                </div>
                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111010]">
                  AI-Crawler Visibility Teardown: {report.domain}
                </h1>
                <p className="mt-1 font-code text-xs text-[#585C68]">
                  Audited URL: {report.targetUrl} · Date:{" "}
                  {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-md border border-[#E5E1D8] bg-[#FAF9F5] px-4 py-3 text-right">
                <div className="font-code text-[10px] font-semibold uppercase tracking-wider text-[#585C68]">
                  AI Readability Score
                </div>
                <div
                  className="tabular-nums text-3xl font-bold"
                  style={{ color: localBrand.agencyAccentColor || "#FF6600" }}
                >
                  {report.aiReadabilityScore}/100
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 rounded-md border border-[#E5E1D8] bg-[#FAF9F5] p-4 text-center">
              <div>
                <div className="font-code text-[10px] font-semibold uppercase text-[#585C68]">
                  Non-JS Content Loss
                </div>
                <div className="mt-1 tabular-nums text-2xl font-bold text-[#D9432B]">
                  {report.contentLossPercent}%
                </div>
              </div>
              <div>
                <div className="font-code text-[10px] font-semibold uppercase text-[#585C68]">
                  Human vs. Bot Words
                </div>
                <div className="mt-1 tabular-nums text-2xl font-bold text-[#111010]">
                  {report.humanWordCount.toLocaleString()} / {report.rawBotWordCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="font-code text-[10px] font-semibold uppercase text-[#585C68]">
                  Sold-Out HTML Leak
                </div>
                <div
                  className={`mt-1 text-2xl font-bold ${
                    report.shopifySoldOutLeak ? "text-[#D9432B]" : "text-[#0D6E66]"
                  }`}
                >
                  {report.shopifySoldOutLeak ? "YES — CRITICAL" : "None"}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-code text-xs font-bold uppercase tracking-wider text-[#111010]">
                Key Commercial Issues Blocking AI Search &amp; Shopping Referrals
              </h2>
              <ul className="mt-3 space-y-2.5">
                {report.findings
                  .filter((f) => f.severity !== "pass")
                  .map((finding) => (
                    <li
                      key={finding.id}
                      className="rounded-md border border-[#E5E1D8] px-4 py-3 text-xs"
                    >
                      <div className="font-semibold text-[#111010]">
                        [{finding.severity.toUpperCase()}] {finding.title}
                      </div>
                      <p className="mt-1 text-[#484C57]">{finding.summary}</p>
                      <p className="mt-1 font-medium text-[#111010]">
                        Remediation: <span className="font-normal">{finding.fixSummary}</span>
                      </p>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 rounded-md border border-[#E5E1D8] bg-[#FAF9F5] p-4">
              <div className="text-xs font-semibold text-[#111010]">Recommended Next Step</div>
              <p className="mt-1 text-xs text-[#484C57]">
                {localBrand.agencyFooterCta ||
                  "We have already prepared the exact Shopify Liquid, robots.txt, /llms.txt, and JSON-LD remediation bundle for your engineering team."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
