"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  Code2,
  Eye,
  FileText,
  FileWarning,
  Globe,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { EASE_OUT_EXPO } from "./ScrollReveal";
import type { AuditFinding, ScanReport } from "@/lib/types";

type ReportTab = "summary" | "diff" | "bots";

function scorePalette(score: number): {
  text: string;
  stroke: string;
  label: string;
  badge: string;
} {
  if (score >= 80) {
    return {
      text: "text-[#059669]",
      stroke: "#059669",
      label: "Healthy",
      badge: "bg-[#ECFDF5] text-[#059669] ring-[#A7F3D0]",
    };
  }
  if (score >= 55) {
    return {
      text: "text-[#D97706]",
      stroke: "#D97706",
      label: "Fair",
      badge: "bg-[#FFFBEB] text-[#B45309] ring-[#FDE68A]",
    };
  }
  return {
    text: "text-[#DC2626]",
    stroke: "#DC2626",
    label: "Critical",
    badge: "bg-[#FEF2F2] text-[#DC2626] ring-[#FECACA]",
  };
}

function severityStyles(severity: AuditFinding["severity"]) {
  switch (severity) {
    case "critical":
      return {
        bar: "bg-[#DC2626]",
        badge: "bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]",
        label: "Critical",
      };
    case "high":
      return {
        bar: "bg-[#D97706]",
        badge: "bg-[#FFFBEB] text-[#B45309] ring-1 ring-[#FDE68A]",
        label: "High",
      };
    case "medium":
      return {
        bar: "bg-[#2563EB]",
        badge: "bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]",
        label: "Medium",
      };
    case "pass":
      return {
        bar: "bg-[#059669]",
        badge: "bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]",
        label: "Passed",
      };
  }
}

function platformLabel(platform: ScanReport["platform"]): string {
  switch (platform) {
    case "shopify":
      return "Shopify";
    case "nextjs":
      return "Next.js / React";
    case "wordpress":
      return "WordPress";
    case "webflow":
      return "Webflow";
    default:
      return "Web";
  }
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg width="60" height="60" viewBox="0 0 60 60" className="shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="30" cy="30" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="5" />
      <circle
        cx="30"
        cy="30"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

export function ScanResultDashboard({
  report,
  onOpenWhiteLabel,
  onOpenFixKit,
}: {
  report: ScanReport;
  onOpenWhiteLabel: () => void;
  onOpenFixKit?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ReportTab>("summary");
  const [highlightSoldOut, setHighlightSoldOut] = useState(true);
  const [expandedFindingIds, setExpandedFindingIds] = useState<string[]>(() => {
    const firstUrgent = report.findings.find(
      (f) => f.severity === "critical" || f.severity === "high"
    );
    return firstUrgent ? [firstUrgent.id] : [];
  });

  const criticalCount = report.findings.filter((f) => f.severity === "critical").length;
  const nonPassCount = report.findings.filter((f) => f.severity !== "pass").length;
  const blockedLiveBots = report.robotsRules.filter(
    (r) => r.purpose === "live_search" && r.status === "blocked"
  ).length;

  const score = scorePalette(report.aiReadabilityScore);
  const visiblePercent = Math.max(0, Math.min(100, 100 - report.contentLossPercent));

  const toggleFinding = (id: string) => {
    setExpandedFindingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderHighlightedLine = (line: string) => {
    if (!highlightSoldOut) return line || " ";
    const parts = line.split(/(sold out|out of stock|unavailable|loading[\s\S]{0,28}\.\.\.)/gi);
    return parts.map((segment, idx) => {
      if (/^(sold out|out of stock|unavailable|loading[\s\S]{0,28}\.\.\.)$/i.test(segment)) {
        return (
          <mark
            key={idx}
            className="rounded bg-[#DC2626]/30 px-1 py-0.5 font-semibold text-[#FCA5A5] ring-1 ring-[#EF4444]/40"
          >
            {segment}
          </mark>
        );
      }
      return <span key={idx}>{segment}</span>;
    });
  };

  const renderedLines = (report.renderedMarkdownPreview || "(Rendered content empty)").split("\n");
  const rawBotLines = (
    report.rawBotTextPreview || "(No readable text returned in raw non-JS HTML response.)"
  ).split("\n");

  const subTabs: Array<{ id: ReportTab; label: string; count: string }> = [
    { id: "summary", label: "Summary & issues", count: `${nonPassCount}` },
    { id: "diff", label: "Browser vs. AI diff", count: `-${report.contentLossPercent}%` },
    { id: "bots", label: "Bots & schema", count: `${report.robotsRules.length}` },
  ];

  return (
    <section className="space-y-5">
      {/* Calibrated Diagnostic Header & Telemetry Strip */}
      <div className="panel-elevated overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FAFAFB] px-2 py-0.5 font-medium text-[#334155]">
                <Globe className="h-3 w-3 text-[#2563EB]" />
                {platformLabel(report.platform)}
              </span>
              {report.shopifySoldOutLeak && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] px-2 py-0.5 font-semibold text-[#B91C1C] ring-1 ring-[#FECACA]">
                  <ShieldAlert className="h-3 w-3 text-[#DC2626]" />
                  Hidden &ldquo;Sold out&rdquo; leak
                </span>
              )}
            </div>
            <h2 className="break-words text-[20px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[22px]">
              {report.domain}
            </h2>
            <p className="truncate font-code text-[12px] text-[#64748B]">{report.targetUrl}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenWhiteLabel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              <Printer className="h-3.5 w-3.5 text-[#475569]" />
              Client PDF
            </button>
            {onOpenFixKit && (
              <button
                type="button"
                onClick={onOpenFixKit}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#0F172A] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
              >
                Open fix kit
              </button>
            )}
          </div>
        </div>

        {/* 3-Column Metric Strip */}
        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] bg-[#FAFAFB]/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {/* Metric 1: AI Readability Ring */}
          <div className="flex items-center gap-4 p-5 sm:p-6">
            <ScoreRing score={report.aiReadabilityScore} color={score.stroke} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-medium text-[#475569]">AI readability</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ring-1 ${score.badge}`}
                >
                  {score.label}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span
                  className={`tabular-nums text-[30px] font-bold leading-none tracking-[-0.03em] ${score.text}`}
                >
                  {report.aiReadabilityScore}
                </span>
                <span className="font-code text-[13px] text-[#94A3B8]">/100</span>
              </div>
            </div>
          </div>

          {/* Metric 2: Content Visibility Retention */}
          <div className="flex flex-col justify-center p-5 sm:p-6">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[#475569]">Hidden from AI bots</span>
              <span className="font-code text-[12px] text-[#64748B] tabular-nums">
                {report.rawBotWordCount.toLocaleString()} / {report.humanWordCount.toLocaleString()} words
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`tabular-nums text-[30px] font-bold leading-none tracking-[-0.03em] ${
                  report.contentLossPercent >= 35
                    ? "text-[#DC2626]"
                    : report.contentLossPercent >= 15
                      ? "text-[#D97706]"
                      : "text-[#059669]"
                }`}
              >
                {report.contentLossPercent}%
              </span>
              <span className="text-[12.5px] text-[#64748B]">invisible without JS</span>
            </div>
            <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[#FECACA]">
              <div
                style={{ width: `${visiblePercent}%` }}
                className="h-full bg-[#059669]"
              />
            </div>
          </div>

          {/* Metric 3: Issues & Crawler Access */}
          <div className="flex flex-col justify-center p-5 sm:p-6">
            <div className="text-[12.5px] font-medium text-[#475569]">Issues to resolve</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`tabular-nums text-[30px] font-bold leading-none tracking-[-0.03em] ${
                  criticalCount > 0 ? "text-[#DC2626]" : "text-[#059669]"
                }`}
              >
                {nonPassCount}
              </span>
              <span className="text-[12.5px] text-[#64748B]">
                {criticalCount > 0 ? `${criticalCount} critical` : "no critical blockers"}
              </span>
            </div>
            <p className="mt-2.5 text-[12.5px] text-[#475569]">
              {blockedLiveBots > 0
                ? `${blockedLiveBots} live AI search bot${blockedLiveBots > 1 ? "s" : ""} blocked in robots.txt`
                : report.llmsTxtFound
                  ? "Live search bots open · /llms.txt present"
                  : "Live search bots open · /llms.txt missing"}
            </p>
          </div>
        </div>
      </div>

      {/* Crisp Underline Sub-Navigation */}
      <div className="border-b border-[#E2E8F0]">
        <div role="tablist" aria-label="Audit report views" className="-mb-px flex gap-6 overflow-x-auto">
          {subTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 border-b-2 pb-3 text-[13.5px] font-semibold transition-colors ${
                  active
                    ? "border-[#2563EB] text-[#0F172A]"
                    : "border-transparent text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-code text-[11px] font-medium ${
                    active
                      ? "bg-[#EFF6FF] text-[#1D4ED8]"
                      : "bg-[#F2F4F7] text-[#475569]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: SUMMARY & ISSUES */}
      {activeTab === "summary" && (
        <div className="space-y-4">
          {report.shopifySoldOutLeak && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-5">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DC2626] text-white">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-semibold text-[#0F172A]">
                    Your store tells AI bots this item is &ldquo;Sold out&rdquo;
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-[#475569]">
                    Shoppers see the product as <strong className="text-[#0F172A]">In Stock</strong>,
                    but your theme prints hidden{" "}
                    <code className="font-code text-[12.5px] text-[#B91C1C]">Sold out</code> HTML
                    that non-JS shopping bots read literally.
                  </p>

                  {report.shopifySoldOutSnippets.length > 0 && (
                    <div className="mt-3.5 space-y-2">
                      {report.shopifySoldOutSnippets.map((snippet, idx) => (
                        <pre
                          key={idx}
                          className="code-scroll-dark overflow-x-auto rounded-lg bg-[#0B1120] px-3.5 py-2.5 font-code text-[12px] text-[#FCA5A5]"
                        >
                          {snippet}
                        </pre>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Findings Stack */}
          <div className="panel divide-y divide-[#E2E8F0] overflow-hidden rounded-xl">
            {report.findings.map((finding) => {
              const style = severityStyles(finding.severity);
              const expanded = expandedFindingIds.includes(finding.id);

              return (
                <article key={finding.id} className="relative bg-white">
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 bottom-0 left-0 w-[3px] ${style.bar}`}
                  />

                  <button
                    type="button"
                    onClick={() => toggleFinding(finding.id)}
                    className="flex w-full cursor-pointer items-start justify-between gap-4 py-4 pr-5 pl-6 text-left transition-colors hover:bg-[#FAFAFB]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded px-2 py-0.5 text-[11.5px] font-semibold ${style.badge}`}
                        >
                          {style.label}
                        </span>
                        <h4 className="text-[14.5px] font-semibold text-[#0F172A]">
                          {finding.title}
                        </h4>
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#475569]">
                        {finding.summary}
                      </p>
                    </div>

                    <ChevronDown
                      className={`mt-1 h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                        expanded ? "rotate-180 text-[#0F172A]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 border-t border-[#E2E8F0] bg-[#FAFAFB] py-4 pr-5 pl-6">
                          <div>
                            <div className="text-[11.5px] font-semibold text-[#64748B]">
                              Raw HTML evidence
                            </div>
                            <div className="mt-1.5 overflow-x-auto rounded-lg bg-[#0B1120] px-3.5 py-2.5 font-code text-[12px] text-[#E2E8F0]">
                              {finding.evidence}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                              <div className="text-[12px] font-semibold text-[#475569]">
                                Commercial impact
                              </div>
                              <p className="mt-1 text-[13px] leading-[1.55] text-[#334155]">
                                {finding.revenueImpact}
                              </p>
                            </div>
                            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/60 p-3.5">
                              <div className="text-[12px] font-semibold text-[#047857]">
                                Recommended fix
                              </div>
                              <p className="mt-1 text-[13px] leading-[1.55] text-[#0F172A]">
                                {finding.fixSummary}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>

          {report.liveAiPricingCheck && (
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1D4ED8]">
                <Sparkles className="h-4 w-4" />
                Live AI pricing check
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#1E293B]">
                {report.liveAiPricingCheck.quotedSummary}
              </p>
            </div>
          )}

          {onOpenFixKit && (
            <div className="panel flex flex-wrap items-center justify-between gap-4 rounded-xl px-5 py-4">
              <div>
                <h4 className="text-[14.5px] font-semibold text-[#0F172A]">
                  Ready to patch {report.domain}?
                </h4>
                <p className="mt-0.5 text-[13px] text-[#475569]">
                  Copy tailored Liquid, robots.txt, /llms.txt, and JSON-LD files from the fix kit.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenFixKit}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Open fix kit
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE IDE DIFF */}
      {activeTab === "diff" && (
        <div className="panel-elevated overflow-hidden rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#FAFAFB] px-5 py-3.5">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
                Rendered browser vs. raw crawler HTML
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                Line-by-line comparison of full JS rendering against the raw non-JS response.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#334155]">
              <input
                type="checkbox"
                checked={highlightSoldOut}
                onChange={(e) => setHighlightSoldOut(e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              Highlight leak tokens
            </label>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {/* Left: Browser View */}
            <div className="flex flex-col bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#ECFDF5]/80 px-4 py-2.5 text-[12.5px] font-semibold text-[#047857]">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" />
                  Browser view (with JS)
                </span>
                <span className="font-code text-[12px] tabular-nums">
                  {report.humanWordCount.toLocaleString()} words
                </span>
              </div>
              <div className="code-scroll h-[440px] overflow-y-auto p-4 font-code text-[12px] leading-[1.75] text-[#0F172A]">
                {renderedLines.map((line, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-6 shrink-0 select-none text-right text-[11px] text-[#94A3B8] tabular-nums">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre-wrap break-words">{line || " "}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Raw Crawler Console */}
            <div className="flex flex-col bg-[#0B1120] text-[#E2E8F0]">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111827] px-4 py-2.5 text-[12.5px] font-semibold text-[#FCA5A5]">
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="h-3.5 w-3.5 text-[#EF4444]" />
                  AI bot view (raw HTML)
                </span>
                <span className="font-code text-[12px] tabular-nums">
                  {report.rawBotWordCount.toLocaleString()} words (-{report.contentLossPercent}%)
                </span>
              </div>
              <div className="code-scroll-dark h-[440px] overflow-y-auto p-4 font-code text-[12px] leading-[1.75] text-[#CBD5E1]">
                {rawBotLines.map((line, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-6 shrink-0 select-none text-right text-[11px] text-[#475569] tabular-nums">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre-wrap break-words">
                      {renderHighlightedLine(line)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BOTS & SCHEMA */}
      {activeTab === "bots" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="panel-elevated overflow-hidden rounded-xl lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#FAFAFB] px-5 py-3.5">
              <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                robots.txt crawler matrix
              </div>
              <span className="font-code text-[12px] text-[#64748B]">
                {report.robotsTxtFound ? "robots.txt found" : "No robots.txt"}
              </span>
            </div>

            <div className="overflow-x-auto bg-white">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#FAFAFB] text-[11.5px] font-semibold text-[#64748B]">
                    <th className="px-5 py-2.5">User-agent</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-5 py-2.5 text-right">Policy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {report.robotsRules.map((rule) => (
                    <tr key={rule.bot} className="hover:bg-[#FAFAFB]">
                      <td className="px-5 py-3">
                        <div className="font-code text-[13px] font-medium text-[#0F172A]">
                          {rule.bot}
                        </div>
                        <div className="text-[12px] text-[#64748B]">{rule.owner}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
                            rule.purpose === "live_search"
                              ? "bg-[#EFF6FF] text-[#1D4ED8]"
                              : "bg-[#F2F4F7] text-[#475569]"
                          }`}
                        >
                          {rule.purpose === "live_search" ? "Live search" : "Training"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {rule.status === "blocked" ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] px-2 py-0.5 text-[12px] font-semibold text-[#B91C1C]">
                            <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                            Blocked
                          </span>
                        ) : rule.status === "allowed" ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[12px] font-semibold text-[#047857]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                            Allowed
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-[#F2F4F7] px-2 py-0.5 text-[12px] font-medium text-[#475569]">
                            Open by default
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="panel rounded-xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-code text-[14px] font-semibold text-[#0F172A]">/llms.txt</span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${
                    report.llmsTxtFound
                      ? "bg-[#ECFDF5] text-[#047857]"
                      : "bg-[#FEF2F2] text-[#B91C1C]"
                  }`}
                >
                  {report.llmsTxtFound ? "Found" : "Missing"}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#475569]">
                {report.llmsTxtFound
                  ? "Your domain publishes an /llms.txt summary that AI tools can fetch directly."
                  : "No /llms.txt file found at the root. A tailored file is ready in your fix kit."}
              </p>
            </div>

            <div className="panel rounded-xl p-5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
                <Code2 className="h-4 w-4 text-[#059669]" />
                Structured data (JSON-LD)
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {report.schemaTypesFound.length > 0 ? (
                  report.schemaTypesFound.map((type) => (
                    <span
                      key={type}
                      className="rounded-md border border-[#E2E8F0] bg-[#FAFAFB] px-2.5 py-1 font-code text-[12px] text-[#0F172A]"
                    >
                      {type}
                    </span>
                  ))
                ) : (
                  <span className="text-[13px] text-[#B91C1C]">
                    No structured JSON-LD blocks detected on this page.
                  </span>
                )}
              </div>
            </div>

            <div className="panel rounded-xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]">
                  <FileWarning className="h-4 w-4 text-[#D97706]" />
                  Linked PDF documents
                </div>
                <span className="rounded bg-[#F2F4F7] px-2 py-0.5 font-code text-[12px] font-medium text-[#475569] tabular-nums">
                  {report.pdfTraps.length}
                </span>
              </div>
              {report.pdfTraps.length === 0 ? (
                <p className="mt-2 text-[13px] text-[#475569]">
                  No PDF-only documents detected on this page.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {report.pdfTraps.map((trap, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-[#E2E8F0] bg-[#FAFAFB] px-3 py-2.5 text-[12.5px]"
                    >
                      <div className="flex items-center gap-2 font-medium text-[#0F172A]">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                        <span className="truncate">{trap.label}</span>
                      </div>
                      <div className="mt-1 truncate font-code text-[11px] text-[#64748B]">
                        {trap.url}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
