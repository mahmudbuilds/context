"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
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
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "./ScrollReveal";
import type { AuditFinding, ScanReport } from "@/lib/types";

type ReportTab = "summary" | "diff" | "bots";

function scoreInfo(score: number): { color: string; bar: string; label: string } {
  if (score >= 80) {
    return { color: "text-[#14832B]", bar: "bg-[#14832B]", label: "Healthy" };
  }
  if (score >= 55) {
    return { color: "text-[#B45309]", bar: "bg-[#D97706]", label: "Fair" };
  }
  return { color: "text-[#E5391D]", bar: "bg-[#E5391D]", label: "Needs attention" };
}

function severityStyles(severity: AuditFinding["severity"]) {
  switch (severity) {
    case "critical":
      return {
        badge: "bg-[#FFF2EF] text-[#B91C1C] ring-1 ring-[#F5C5BC]",
        dot: "bg-[#E5391D]",
        label: "Critical",
      };
    case "high":
      return {
        badge: "bg-[#FEF7EA] text-[#9A4A06] ring-1 ring-[#F3D8A8]",
        dot: "bg-[#D97706]",
        label: "High",
      };
    case "medium":
      return {
        badge: "bg-[#EEF4FF] text-[#0055FF] ring-1 ring-[#C9DCFF]",
        dot: "bg-[#0055FF]",
        label: "Medium",
      };
    case "pass":
      return {
        badge: "bg-[#EEFAF1] text-[#14832B] ring-1 ring-[#BFE6C8]",
        dot: "bg-[#14832B]",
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

  const score = scoreInfo(report.aiReadabilityScore);

  const toggleFinding = (id: string) => {
    setExpandedFindingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderRawBotPreview = () => {
    const text =
      report.rawBotTextPreview || "(No readable text returned in raw non-JS HTML response.)";
    if (!highlightSoldOut) {
      return text;
    }
    const parts = text.split(/(sold out|out of stock|unavailable|loading[\s\S]{0,24}\.\.\.)/gi);
    return parts.map((segment, idx) => {
      if (/^(sold out|out of stock|unavailable|loading[\s\S]{0,24}\.\.\.)$/i.test(segment)) {
        return (
          <mark
            key={idx}
            className="rounded bg-[#FFE4DE] px-1 py-0.5 font-medium text-[#991B1B]"
          >
            {segment}
          </mark>
        );
      }
      return <span key={idx}>{segment}</span>;
    });
  };

  const subTabs: Array<{ id: ReportTab; label: string; count?: string }> = [
    {
      id: "summary",
      label: "Summary & issues",
      count: `${nonPassCount}`,
    },
    {
      id: "diff",
      label: "Side-by-side diff",
      count: `${report.contentLossPercent}% gap`,
    },
    {
      id: "bots",
      label: "Bots & schema",
      count: `${report.robotsRules.length} bots`,
    },
  ];

  return (
    <motion.section
      key={report.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
      className="space-y-6"
    >
      {/* Top Report Overview Card */}
      <div className="surface-elevated relative overflow-hidden rounded-2xl">
        <span
          aria-hidden="true"
          className={`absolute top-0 left-0 h-[2px] w-10 ${
            report.shopifySoldOutLeak || criticalCount > 0 ? "bg-[#E5391D]" : "bg-[#0055FF]"
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E4E1] px-5 py-5 sm:px-6">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F4] px-2.5 py-0.5 font-medium text-[#292524]">
                <Globe className="h-3 w-3 text-[#0055FF]" />
                {platformLabel(report.platform)}
              </span>
              {report.shopifySoldOutLeak && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EF] px-2.5 py-0.5 font-medium text-[#B91C1C] ring-1 ring-[#F5C5BC]">
                  <ShieldAlert className="h-3 w-3 text-[#E5391D]" />
                  Hidden &ldquo;Sold out&rdquo; tag found
                </span>
              )}
            </div>
            <h2 className="break-words text-xl font-semibold tracking-[-0.025em] text-[#111111] sm:text-2xl">
              {report.domain}
            </h2>
            <p className="block max-w-full truncate font-code text-[12px] text-[#78736F]">
              {report.targetUrl}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWhiteLabel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4] active:scale-[0.98]"
            >
              <Printer className="h-3.5 w-3.5 text-[#57534E]" />
              Client PDF
            </button>
            {onOpenFixKit && (
              <button
                type="button"
                onClick={onOpenFixKit}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-all hover:bg-[#292524] active:scale-[0.98]"
              >
                Get fix kit
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 3 Swiss-Grid Telemetry Metrics */}
        <div className="grid grid-cols-1 divide-y divide-[#E5E4E1] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <div className="flex items-center justify-between text-[13px] text-[#57534E]">
              <span>AI readability</span>
              <span className={`font-medium ${score.color}`}>{score.label}</span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span
                className={`tabular-nums text-[38px] font-semibold leading-none tracking-[-0.035em] ${score.color}`}
              >
                {report.aiReadabilityScore}
              </span>
              <span className="font-code text-[13px] text-[#8E8983]">/100</span>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${report.aiReadabilityScore}%` }}
                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                className={`h-full rounded-full ${score.bar}`}
              />
            </div>
          </div>

          <div className="p-6">
            <div className="text-[13px] text-[#57534E]">Hidden from AI bots</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className={`tabular-nums text-[38px] font-semibold leading-none tracking-[-0.035em] ${
                  report.contentLossPercent >= 35
                    ? "text-[#E5391D]"
                    : report.contentLossPercent >= 15
                      ? "text-[#B45309]"
                      : "text-[#14832B]"
                }`}
              >
                {report.contentLossPercent}%
              </span>
              <span className="text-[13px] text-[#78736F]">of page text</span>
            </div>
            <p className="mt-3 text-[13px] text-[#57534E] tabular-nums">
              {report.rawBotWordCount.toLocaleString()} of{" "}
              {report.humanWordCount.toLocaleString()} words visible without JS
            </p>
          </div>

          <div className="p-6">
            <div className="text-[13px] text-[#57534E]">Issues to fix</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className={`tabular-nums text-[38px] font-semibold leading-none tracking-[-0.035em] ${
                  criticalCount > 0 ? "text-[#E5391D]" : "text-[#14832B]"
                }`}
              >
                {nonPassCount}
              </span>
              <span className="text-[13px] text-[#78736F]">
                {criticalCount > 0 ? `${criticalCount} critical` : "critical"}
              </span>
            </div>
            <p className="mt-3 text-[13px] text-[#57534E]">
              {blockedLiveBots > 0
                ? `${blockedLiveBots} live AI search bot${blockedLiveBots > 1 ? "s" : ""} blocked`
                : report.llmsTxtFound
                  ? "Live bots allowed · /llms.txt found"
                  : "Live bots allowed · /llms.txt missing"}
            </p>
          </div>
        </div>
      </div>

      {/* Focused Sub-Navigation Tabs */}
      <div className="code-scroll max-w-full overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Audit report views"
          className="inline-flex min-w-max rounded-full border border-[#E2E2DF] bg-[#EAEAE7]/75 p-1"
        >
          {subTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "text-[#111111]" : "text-[#57534E] hover:text-[#111111]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="report-subtab-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {tab.count && (
                  <span
                    className={`relative z-10 font-code text-[11px] ${
                      active ? "text-[#0055FF]" : "text-[#78736F]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Sub-Tab View */}
      <AnimatePresence mode="wait">
        {activeTab === "summary" && (
          <motion.div
            key="tab-summary"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="space-y-5"
          >
            {/* Shopify Sold-Out Callout */}
            {report.shopifySoldOutLeak && (
              <div className="rounded-2xl border border-[#F5C5BC] bg-[#FFF2EF] p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5391D] text-white">
                    <AlertTriangle className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[16px] font-semibold text-[#111111]">
                      Your store tells AI bots this item is &ldquo;Sold out&rdquo;
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#44403C]">
                      Shoppers see the product as <strong>In Stock</strong>, but your theme prints
                      hidden <code className="font-code text-[#B91C1C]">Sold out</code> HTML that
                      non-JS shopping bots read literally.
                    </p>

                    {report.shopifySoldOutSnippets.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {report.shopifySoldOutSnippets.map((snippet, idx) => (
                          <pre
                            key={idx}
                            className="code-scroll overflow-x-auto rounded-xl border border-[#F5C5BC] bg-[#FFFFFF] px-3.5 py-2.5 font-code text-[12px] text-[#991B1B]"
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

            {/* Prioritized Findings List */}
            <div className="space-y-3">
              {report.findings.map((finding) => {
                const style = severityStyles(finding.severity);
                const expanded = expandedFindingIds.includes(finding.id);

                return (
                  <article
                    key={finding.id}
                    className="surface-card overflow-hidden rounded-2xl transition-colors hover:border-[#C9C7C2]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFinding(finding.id)}
                      className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${style.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                            {style.label}
                          </span>
                          <h4 className="text-[15px] font-semibold text-[#111111]">
                            {finding.title}
                          </h4>
                        </div>
                        <p className="mt-2 text-[14px] leading-[1.6] text-[#57534E]">
                          {finding.summary}
                        </p>
                      </div>

                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-[#78736F] transition-transform duration-200 ${
                          expanded ? "rotate-180 text-[#111111]" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-4 border-t border-[#E5E4E1] bg-[#F9F9F8] px-5 py-4">
                            <div>
                              <div className="font-code text-[11px] uppercase tracking-[0.04em] text-[#78736F]">
                                HTML evidence
                              </div>
                              <div className="mt-1.5 rounded-xl border border-[#E5E4E1] bg-[#FFFFFF] px-3.5 py-2.5 font-code text-[12px] text-[#111111]">
                                {finding.evidence}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <div className="text-[12px] font-medium text-[#57534E]">
                                  Why it matters
                                </div>
                                <p className="mt-1 text-[13px] leading-[1.6] text-[#292524]">
                                  {finding.revenueImpact}
                                </p>
                              </div>
                              <div>
                                <div className="text-[12px] font-medium text-[#14832B]">
                                  How to fix
                                </div>
                                <p className="mt-1 text-[13px] leading-[1.6] text-[#111111]">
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
              <div className="rounded-2xl border border-[#C9DCFF] bg-[#EEF4FF] p-5">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#0055FF]">
                  <Sparkles className="h-4 w-4" />
                  Live AI pricing check
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[#1E293B]">
                  {report.liveAiPricingCheck.quotedSummary}
                </p>
              </div>
            )}

            {/* Clear Next Step CTA */}
            {onOpenFixKit && (
              <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:px-6">
                <div>
                  <h4 className="text-[15px] font-semibold text-[#111111]">
                    Ready to fix these issues?
                  </h4>
                  <p className="mt-0.5 text-[13px] text-[#57534E]">
                    Open the generated 5-file fix kit tailored specifically for {report.domain}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenFixKit}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.985]"
                >
                  Open fix kit
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "diff" && (
          <motion.div
            key="tab-diff"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="surface-elevated overflow-hidden rounded-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E4E1] bg-[#F9F9F8] px-6 py-4">
              <div>
                <h3 className="text-[15px] font-semibold text-[#111111]">
                  What shoppers see vs. what AI bots read
                </h3>
                <p className="mt-0.5 text-[13px] text-[#57534E]">
                  Compare full JavaScript rendering against raw non-JS HTML side by side.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#292524]">
                <input
                  type="checkbox"
                  checked={highlightSoldOut}
                  onChange={(e) => setHighlightSoldOut(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C9C7C2] accent-[#0055FF]"
                />
                Highlight problem tokens
              </label>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[#E5E4E1] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              <div className="flex flex-col">
                <div className="flex items-center justify-between border-b border-[#E5E4E1] bg-[#EEFAF1] px-5 py-3 text-[13px] font-medium text-[#14832B]">
                  <span className="inline-flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Browser view (with JS)
                  </span>
                  <span className="font-code text-[12px] tabular-nums">
                    {report.humanWordCount.toLocaleString()} words
                  </span>
                </div>
                <pre className="code-scroll h-[440px] overflow-y-auto whitespace-pre-wrap break-words bg-[#FFFFFF] p-5 font-code text-[12.5px] leading-[1.7] text-[#111111]">
                  {report.renderedMarkdownPreview || "(Rendered content empty)"}
                </pre>
              </div>

              <div className="flex flex-col">
                <div className="flex items-center justify-between border-b border-[#E5E4E1] bg-[#FFF2EF] px-5 py-3 text-[13px] font-medium text-[#B91C1C]">
                  <span className="inline-flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    AI bot view (raw HTML)
                  </span>
                  <span className="font-code text-[12px] tabular-nums">
                    {report.rawBotWordCount.toLocaleString()} words (-{report.contentLossPercent}%)
                  </span>
                </div>
                <pre className="code-scroll h-[440px] overflow-y-auto whitespace-pre-wrap break-words bg-[#FAF9F7] p-5 font-code text-[12.5px] leading-[1.7] text-[#292524]">
                  {renderRawBotPreview()}
                </pre>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "bots" && (
          <motion.div
            key="tab-bots"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            {/* robots.txt Bot Matrix */}
            <div className="surface-elevated overflow-hidden rounded-2xl lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E5E4E1] bg-[#F9F9F8] px-5 py-4">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#111111]">
                  <ShieldCheck className="h-4 w-4 text-[#0055FF]" />
                  AI crawler access (robots.txt)
                </div>
                <span className="font-code text-[12px] text-[#78736F]">
                  {report.robotsTxtFound ? "robots.txt found" : "No robots.txt"}
                </span>
              </div>
              <div className="divide-y divide-[#EBEAE7] bg-[#FFFFFF]">
                {report.robotsRules.map((rule) => (
                  <div
                    key={rule.bot}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-[13px]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-code font-medium text-[#111111]">{rule.bot}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            rule.purpose === "live_search"
                              ? "bg-[#EEF4FF] text-[#0055FF]"
                              : "bg-[#F6F5F4] text-[#57534E]"
                          }`}
                        >
                          {rule.purpose === "live_search" ? "Live search" : "Training"}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[12px] text-[#78736F]">{rule.owner}</div>
                    </div>

                    <div className="shrink-0">
                      {rule.status === "blocked" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EF] px-2.5 py-1 text-[12px] font-medium text-[#B91C1C]">
                          <XCircle className="h-3.5 w-3.5 text-[#E5391D]" />
                          Blocked
                        </span>
                      ) : rule.status === "allowed" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEFAF1] px-2.5 py-1 text-[12px] font-medium text-[#14832B]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Allowed
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#F6F5F4] px-2.5 py-1 text-[12px] font-medium text-[#57534E]">
                          Open by default
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: /llms.txt, JSON-LD, PDFs */}
            <div className="space-y-5 lg:col-span-5">
              <div className="surface-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="font-code text-[14px] font-medium text-[#111111]">/llms.txt</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                      report.llmsTxtFound
                        ? "bg-[#EEFAF1] text-[#14832B]"
                        : "bg-[#FFF2EF] text-[#B91C1C]"
                    }`}
                  >
                    {report.llmsTxtFound ? "Found" : "Missing"}
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#57534E]">
                  {report.llmsTxtFound
                    ? "Your domain publishes an /llms.txt summary that AI tools can read directly."
                    : "No /llms.txt file found. A tailored file is ready in your Fix kit tab."}
                </p>
              </div>

              <div className="surface-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#111111]">
                  <Code2 className="h-4 w-4 text-[#14832B]" />
                  Structured data (JSON-LD)
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {report.schemaTypesFound.length > 0 ? (
                    report.schemaTypesFound.map((type) => (
                      <span
                        key={type}
                        className="rounded-lg border border-[#E5E4E1] bg-[#F9F9F8] px-2.5 py-1 font-code text-[12px] text-[#111111]"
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

              <div className="surface-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#111111]">
                    <FileWarning className="h-4 w-4 text-[#D97706]" />
                    Linked PDF documents
                  </div>
                  <span className="font-code text-[12px] text-[#78736F] tabular-nums">
                    {report.pdfTraps.length}
                  </span>
                </div>
                {report.pdfTraps.length === 0 ? (
                  <p className="mt-2 text-[13px] text-[#57534E]">
                    No PDF-only documents detected on this page.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {report.pdfTraps.map((trap, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-[#E5E4E1] bg-[#F9F9F8] px-3.5 py-2.5 text-[13px]"
                      >
                        <div className="flex items-center gap-2 font-medium text-[#111111]">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                          <span className="truncate">{trap.label}</span>
                        </div>
                        <div className="mt-1 truncate font-code text-[11px] text-[#78736F]">
                          {trap.url}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
