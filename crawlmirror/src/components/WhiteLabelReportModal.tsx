"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Printer, X } from "lucide-react";
import { EASE_OUT_EXPO } from "./ScrollReveal";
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleField = (field: keyof AgencyBrandSettings, value: string) => {
    const next = { ...localBrand, [field]: value };
    setLocalBrand(next);
    onUpdateBrand(next);
  };

  const accent = localBrand.agencyAccentColor || "#0055FF";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#111111]/45 p-4 backdrop-blur-sm sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.985 }}
        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E2E2DF] bg-[#F4F5F6] shadow-[0_32px_90px_rgba(17,17,17,0.28)]"
      >
        {/* Top Modal Controls */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E4E1] bg-[#FFFFFF] px-6 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#111111]">Client PDF preview</h3>
            <p className="mt-0.5 text-[13px] text-[#57534E]">
              Customize your agency details below, then print or save as PDF.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.98]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print or save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E2DF] bg-[#FFFFFF] text-[#57534E] transition-colors hover:bg-[#F6F5F4] hover:text-[#111111]"
              aria-label="Close white-label preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Inline Brand Controls */}
        <div className="no-print grid grid-cols-1 gap-4 border-b border-[#E5E4E1] bg-[#F9F9F8] px-6 py-4 sm:grid-cols-3">
          <div>
            <label className="block text-[12px] font-medium text-[#57534E]">Agency name</label>
            <input
              type="text"
              value={localBrand.agencyName}
              onChange={(e) => handleField("agencyName", e.target.value)}
              placeholder="Northstar Search Labs"
              className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#111111] focus:border-[#0055FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#57534E]">Accent color</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-lg border border-[#E2E2DF] bg-[#FFFFFF] p-0.5"
              />
              <input
                type="text"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="w-full rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-2 font-code text-[12px] text-[#111111] focus:border-[#0055FF] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#57534E]">
              Footer call-to-action
            </label>
            <input
              type="text"
              value={localBrand.agencyFooterCta}
              onChange={(e) => handleField("agencyFooterCta", e.target.value)}
              placeholder="Book a 15-min implementation sprint"
              className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#111111] focus:border-[#0055FF] focus:outline-none"
            />
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-6 sm:p-8">
          <div className="print-only-sheet mx-auto rounded-xl border border-[#E2E2DF] bg-white p-8 text-[#111111] shadow-[0_8px_28px_rgba(0,0,0,0.06)]">
            <div
              className="flex flex-wrap items-start justify-between gap-4 border-b-2 pb-5"
              style={{ borderColor: accent }}
            >
              <div>
                <div className="text-[12px] font-semibold" style={{ color: accent }}>
                  {localBrand.agencyName || "AI Search Technical Audit"}
                </div>
                <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#111114]">
                  AI-Crawler Visibility Report: {report.domain}
                </h1>
                <p className="mt-1 font-code text-[12px] text-zinc-500">
                  {report.targetUrl} · {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-right">
                <div className="text-[11px] font-medium text-zinc-500">AI readability</div>
                <div
                  className="tabular-nums text-3xl font-semibold"
                  style={{ color: accent }}
                >
                  {report.aiReadabilityScore}/100
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-center">
              <div>
                <div className="text-[12px] font-medium text-zinc-500">Hidden from AI bots</div>
                <div className="mt-1 tabular-nums text-2xl font-semibold text-[#D9432B]">
                  {report.contentLossPercent}%
                </div>
              </div>
              <div>
                <div className="text-[12px] font-medium text-zinc-500">Browser vs. bot words</div>
                <div className="mt-1 tabular-nums text-2xl font-semibold text-[#111114]">
                  {report.humanWordCount.toLocaleString()} /{" "}
                  {report.rawBotWordCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[12px] font-medium text-zinc-500">Sold-out HTML leak</div>
                <div
                  className={`mt-1 text-2xl font-semibold ${
                    report.shopifySoldOutLeak ? "text-[#D9432B]" : "text-emerald-700"
                  }`}
                >
                  {report.shopifySoldOutLeak ? "Detected" : "None"}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-[15px] font-semibold text-[#111114]">
                Key issues affecting AI search &amp; shopping referrals
              </h2>
              <ul className="mt-3 space-y-2.5">
                {report.findings
                  .filter((f) => f.severity !== "pass")
                  .map((finding) => (
                    <li
                      key={finding.id}
                      className="rounded-xl border border-zinc-200 px-4 py-3 text-[12.5px]"
                    >
                      <div className="font-semibold text-[#111114]">
                        [{finding.severity.toUpperCase()}] {finding.title}
                      </div>
                      <p className="mt-1 text-zinc-600">{finding.summary}</p>
                      <p className="mt-1 font-medium text-[#111114]">
                        Fix: <span className="font-normal text-zinc-700">{finding.fixSummary}</span>
                      </p>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="text-[12px] font-semibold text-[#111114]">Recommended next step</div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-600">
                {localBrand.agencyFooterCta ||
                  "We have prepared the exact Shopify Liquid, robots.txt, /llms.txt, and JSON-LD remediation files for your engineering team."}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
