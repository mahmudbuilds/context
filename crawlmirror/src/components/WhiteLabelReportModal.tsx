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

  const accent = localBrand.agencyAccentColor || "#2563EB";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0F172A]/50 p-4 backdrop-blur-xs sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 6, scale: 0.99 }}
        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        className="w-full max-w-4xl overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#F2F4F7] shadow-[0_32px_80px_-16px_rgba(15,23,42,0.35)]"
      >
        {/* Modal Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-[15.5px] font-bold text-[#0F172A]">Client PDF preview</h3>
            <p className="mt-0.5 text-[13px] text-[#64748B]">
              Customize your agency details below, then print or save directly as PDF.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print or save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F2F4F7] hover:text-[#0F172A]"
              aria-label="Close white-label preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Brand Controls */}
        <div className="no-print grid grid-cols-1 gap-4 border-b border-[#E2E8F0] bg-[#FAFAFB] px-5 py-4 sm:grid-cols-3 sm:px-6">
          <div>
            <label className="block text-[12px] font-semibold text-[#475569]">Agency name</label>
            <input
              type="text"
              value={localBrand.agencyName}
              onChange={(e) => handleField("agencyName", e.target.value)}
              placeholder="Northstar Search Labs"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#475569]">Accent color</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="color"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="h-8.5 w-10 cursor-pointer rounded-lg border border-[#CBD5E1] bg-white p-0.5"
              />
              <input
                type="text"
                value={localBrand.agencyAccentColor}
                onChange={(e) => handleField("agencyAccentColor", e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-code text-[12px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#475569]">
              Footer call-to-action
            </label>
            <input
              type="text"
              value={localBrand.agencyFooterCta}
              onChange={(e) => handleField("agencyFooterCta", e.target.value)}
              placeholder="Book a 15-min implementation sprint"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[13px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-5 sm:p-8">
          <div className="print-only-sheet mx-auto rounded-lg border border-[#E2E8F0] bg-white p-7 text-[#0F172A] shadow-sm sm:p-9">
            <div
              className="flex flex-wrap items-start justify-between gap-4 border-b-2 pb-5"
              style={{ borderColor: accent }}
            >
              <div>
                <div className="text-[12px] font-bold" style={{ color: accent }}>
                  {localBrand.agencyName || "AI Search Technical Audit"}
                </div>
                <h1 className="mt-1 text-[22px] font-bold tracking-[-0.025em] text-[#0F172A]">
                  AI-Crawler Visibility Report: {report.domain}
                </h1>
                <p className="mt-1 font-code text-[11.5px] text-[#64748B]">
                  {report.targetUrl} · {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] px-4 py-2.5 text-right">
                <div className="text-[11px] font-semibold text-[#64748B]">AI readability</div>
                <div className="tabular-nums text-[28px] font-bold leading-tight" style={{ color: accent }}>
                  {report.aiReadabilityScore}/100
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 divide-x divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] py-3.5 text-center">
              <div className="px-3">
                <div className="text-[11.5px] font-medium text-[#64748B]">Hidden from AI bots</div>
                <div className="mt-1 tabular-nums text-[22px] font-bold text-[#DC2626]">
                  {report.contentLossPercent}%
                </div>
              </div>
              <div className="px-3">
                <div className="text-[11.5px] font-medium text-[#64748B]">Browser / bot words</div>
                <div className="mt-1 tabular-nums text-[22px] font-bold text-[#0F172A]">
                  {report.humanWordCount.toLocaleString()} / {report.rawBotWordCount.toLocaleString()}
                </div>
              </div>
              <div className="px-3">
                <div className="text-[11.5px] font-medium text-[#64748B]">Sold-out HTML leak</div>
                <div
                  className={`mt-1 text-[22px] font-bold ${
                    report.shopifySoldOutLeak ? "text-[#DC2626]" : "text-[#059669]"
                  }`}
                >
                  {report.shopifySoldOutLeak ? "Detected" : "None"}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                Key findings affecting AI search &amp; shopping referrals
              </h2>
              <ul className="mt-3 space-y-2.5">
                {report.findings
                  .filter((f) => f.severity !== "pass")
                  .map((finding) => (
                    <li
                      key={finding.id}
                      className="rounded-lg border border-[#E2E8F0] px-4 py-3 text-[12.5px]"
                    >
                      <div className="font-semibold text-[#0F172A]">
                        [{finding.severity.toUpperCase()}] {finding.title}
                      </div>
                      <p className="mt-1 text-[#475569]">{finding.summary}</p>
                      <p className="mt-1 font-semibold text-[#0F172A]">
                        Fix: <span className="font-normal text-[#334155]">{finding.fixSummary}</span>
                      </p>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] p-4">
              <div className="text-[12px] font-bold text-[#0F172A]">Recommended next step</div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#475569]">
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
