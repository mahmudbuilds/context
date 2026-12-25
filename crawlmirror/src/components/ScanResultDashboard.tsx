"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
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
import type { AuditFinding, ScanReport } from "@/lib/types";

function scoreColor(score: number): string {
  if (score >= 80) return "text-[#5CD19F]";
  if (score >= 55) return "text-[#E09F3E]";
  return "text-[#FF6600]";
}

function scoreBarBg(score: number): string {
  if (score >= 80) return "bg-[#34B37E]";
  if (score >= 55) return "bg-[#E09F3E]";
  return "bg-[#FF6600]";
}

function severityStyles(severity: AuditFinding["severity"]) {
  switch (severity) {
    case "critical":
      return {
        badge: "border-[#FF6600]/35 bg-[#FF6600]/12 text-[#FF8B3D]",
        border: "border-l-[#FF6600]",
        label: "Critical",
      };
    case "high":
      return {
        badge: "border-[#E09F3E]/35 bg-[#E09F3E]/12 text-[#EBB866]",
        border: "border-l-[#E09F3E]",
        label: "High",
      };
    case "medium":
      return {
        badge: "border-[#4B55E8]/45 bg-[#4B55E8]/16 text-[#A3AAFF]",
        border: "border-l-[#4B55E8]",
        label: "Medium",
      };
    case "pass":
      return {
        badge: "border-[#34B37E]/35 bg-[#34B37E]/12 text-[#5CD19F]",
        border: "border-l-[#34B37E]",
        label: "Pass",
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
      return "Custom stack";
  }
}

export function ScanResultDashboard({
  report,
  onOpenWhiteLabel,
}: {
  report: ScanReport;
  onOpenWhiteLabel: () => void;
}) {
  const [highlightSoldOut, setHighlightSoldOut] = useState(true);

  const criticalCount = report.findings.filter((f) => f.severity === "critical").length;
  const highCount = report.findings.filter((f) => f.severity === "high").length;
  const blockedLiveBots = report.robotsRules.filter(
    (r) => r.purpose === "live_search" && r.status === "blocked"
  ).length;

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
            className="rounded bg-[#FF6600]/24 px-1 py-0.5 font-medium text-[#FFA05C]"
          >
            {segment}
          </mark>
        );
      }
      return <span key={idx}>{segment}</span>;
    });
  };

  return (
    <motion.section
      key={report.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Executive Telemetry Card */}
      <div className="overflow-hidden rounded-lg border border-white/[0.12] bg-[#1D1B19]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#181615] px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/62">
              <span className="inline-flex items-center gap-1.5 rounded border border-white/[0.1] bg-[#25221F] px-2 py-0.5 text-white/82">
                <Globe className="h-3 w-3 text-[#FF6600]" />
                {platformLabel(report.platform)}
              </span>
              <span className="rounded border border-white/[0.08] bg-[#1D1B19] px-2 py-0.5">
                {report.scanMode === "live_api"
                  ? "Context.dev Pro API"
                  : report.scanMode === "live_keyless"
                    ? "Context.dev live render"
                    : "Direct HTML fallback"}
              </span>
              {report.shopifySoldOutLeak && (
                <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/40 bg-[#FF6600]/14 px-2 py-0.5 font-medium text-[#FF8B3D]">
                  <ShieldAlert className="h-3 w-3" />
                  Shopify &ldquo;Sold out&rdquo; leak
                </span>
              )}
            </div>
            <h2 className="font-display truncate text-2xl font-medium tracking-[-0.02em] text-white">
              {report.domain}
            </h2>
            <p className="truncate font-code text-xs text-white/48">{report.targetUrl}</p>
          </div>

          <button
            type="button"
            onClick={onOpenWhiteLabel}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#EAEAE6] px-3.5 py-2 text-[13px] font-medium text-[#111010] transition-colors hover:bg-white"
          >
            <Printer className="h-3.5 w-3.5" />
            Export client PDF
          </button>
        </div>

        {/* 4 Key Telemetry Cells */}
        <div className="grid grid-cols-2 divide-y divide-white/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <div className="text-xs font-medium text-white/54">AI readability score</div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`font-display tabular-nums text-4xl font-medium tracking-[-0.03em] ${scoreColor(
                  report.aiReadabilityScore
                )}`}
              >
                {report.aiReadabilityScore}
              </span>
              <span className="font-code text-xs text-white/42">/100</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${report.aiReadabilityScore}%` }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full ${scoreBarBg(report.aiReadabilityScore)}`}
              />
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-white/54">Non-JS blindness gap</div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span
                className={`font-display tabular-nums text-4xl font-medium tracking-[-0.03em] ${
                  report.contentLossPercent >= 35
                    ? "text-[#FF6600]"
                    : report.contentLossPercent >= 15
                      ? "text-[#E09F3E]"
                      : "text-[#5CD19F]"
                }`}
              >
                {report.contentLossPercent}%
              </span>
              <span className="text-xs text-white/48">missing</span>
            </div>
            <p className="mt-2 font-code text-xs text-white/56 tabular-nums">
              {report.humanWordCount.toLocaleString()} browser ·{" "}
              {report.rawBotWordCount.toLocaleString()} raw bot words
            </p>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-white/54">Critical &amp; high issues</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`font-display tabular-nums text-4xl font-medium tracking-[-0.03em] ${
                  criticalCount > 0 ? "text-[#FF6600]" : "text-[#5CD19F]"
                }`}
              >
                {criticalCount + highCount}
              </span>
              <span className="text-xs text-white/48">({criticalCount} critical)</span>
            </div>
            <p className="mt-2 text-xs text-white/56">
              {blockedLiveBots > 0
                ? `${blockedLiveBots} live AI search bot${blockedLiveBots > 1 ? "s" : ""} blocked`
                : "Live AI search bots allowed"}
            </p>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-white/54">Discovery checks</div>
            <div className="mt-2.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-code text-white/52">/llms.txt</span>
                <span
                  className={`font-code ${report.llmsTxtFound ? "text-[#5CD19F]" : "text-[#FF8B3D]"}`}
                >
                  {report.llmsTxtFound ? "200 OK" : "404 missing"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/52">Linked PDFs</span>
                <span
                  className={`font-code tabular-nums ${
                    report.pdfTraps.length > 0 ? "text-[#E09F3E]" : "text-[#5CD19F]"
                  }`}
                >
                  {report.pdfTraps.length} found
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/52">JSON-LD</span>
                <span className="font-code tabular-nums text-white/85">
                  {report.schemaTypesFound.length} types
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shopify Dawn Sold-Out HTML Leak Spotlight */}
      {report.shopifySoldOutLeak && (
        <div className="rounded-lg border border-[#FF6600]/40 bg-[#271810] p-5">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#FF6600] text-[#111010]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-white">
                Shopify Dawn hidden &ldquo;Sold out&rdquo; HTML leak
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-white/75">
                Browsers show this product <strong>In Stock</strong>, but raw HTML outputs
                CSS-hidden <code className="font-code text-[#FFA05C]">Sold out</code> markup.
                Non-JS AI shopping crawlers ignore CSS and read the item as unavailable.
              </p>

              {report.shopifySoldOutSnippets.length > 0 && (
                <div className="mt-3.5 space-y-2 rounded-md border border-[#FF6600]/28 bg-[#19120E] p-3">
                  <div className="text-xs font-medium text-white/56">
                    Raw HTML nodes returned to OAI-SearchBot and PerplexityBot
                  </div>
                  {report.shopifySoldOutSnippets.map((snippet, idx) => (
                    <pre
                      key={idx}
                      className="code-scroll overflow-x-auto rounded bg-[#25221F] px-3 py-2 font-code text-xs text-[#FF8B3D]"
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

      {/* Split-Screen Mirror Diff */}
      <div className="overflow-hidden rounded-lg border border-white/[0.12] bg-[#1D1B19]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#181615] px-5 py-3.5">
          <div>
            <h3 className="font-display text-base font-medium tracking-[-0.015em] text-white">
              Browser vs. non-JS AI crawler diff
            </h3>
            <p className="text-xs text-white/52">
              Left: JS-rendered view via Context.dev · Right: Raw text received by OAI-SearchBot
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white/68">
            <input
              type="checkbox"
              checked={highlightSoldOut}
              onChange={(e) => setHighlightSoldOut(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/20 accent-[#FF6600]"
            />
            Highlight leak tokens
          </label>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#18211C] px-4 py-2.5 text-xs font-medium text-[#5CD19F]">
              <span className="inline-flex items-center gap-2">
                <Eye className="h-3.5 w-3.5" />
                Browser view (JS rendered)
              </span>
              <span className="font-code tabular-nums">
                {report.humanWordCount.toLocaleString()} words
              </span>
            </div>
            <pre className="code-scroll h-80 overflow-y-auto whitespace-pre-wrap break-words bg-[#181615] p-4 font-code text-xs leading-relaxed text-white/85">
              {report.renderedMarkdownPreview || "(Rendered content empty)"}
            </pre>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#261913] px-4 py-2.5 text-xs font-medium text-[#FF8B3D]">
              <span className="inline-flex items-center gap-2">
                <Bot className="h-3.5 w-3.5" />
                Non-JS AI bot (OAI-SearchBot)
              </span>
              <span className="font-code tabular-nums">
                {report.rawBotWordCount.toLocaleString()} words ({report.contentLossPercent}% loss)
              </span>
            </div>
            <pre className="code-scroll h-80 overflow-y-auto whitespace-pre-wrap break-words bg-[#1F1C1A] p-4 font-code text-xs leading-relaxed text-white/76">
              {renderRawBotPreview()}
            </pre>
          </div>
        </div>
      </div>

      {/* Prioritized Findings + Technical Telemetry Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
              Prioritized findings
            </h3>
            <span className="text-xs text-white/48 tabular-nums">
              {report.findings.length} checks run
            </span>
          </div>

          <div className="space-y-3">
            {report.findings.map((finding) => {
              const style = severityStyles(finding.severity);
              return (
                <article
                  key={finding.id}
                  className={`rounded-lg border border-white/[0.1] border-l-[3px] ${style.border} bg-[#1D1B19] p-4`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-[15px] font-medium text-white">{finding.title}</h4>
                    <span
                      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/68">
                    {finding.summary}
                  </p>
                  <div className="mt-3 rounded border border-white/[0.06] bg-[#25221F] px-3 py-2 font-code text-xs text-white/82">
                    <span className="text-[#FF6600]">Evidence: </span>
                    {finding.evidence}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/[0.07] pt-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="font-medium text-white/50">Commercial impact</span>
                      <p className="mt-0.5 leading-relaxed text-white/72">{finding.revenueImpact}</p>
                    </div>
                    <div>
                      <span className="font-medium text-[#5CD19F]">Recommended fix</span>
                      <p className="mt-0.5 leading-relaxed text-white/82">{finding.fixSummary}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right Telemetry Stack */}
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-lg border border-white/[0.12] bg-[#1D1B19]">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#181615] px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-[#FF6600]" />
                robots.txt bot matrix
              </div>
              <span className="text-xs text-white/48">
                {report.robotsTxtFound ? "File found" : "Missing"}
              </span>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {report.robotsRules.map((rule) => (
                <div
                  key={rule.bot}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-code font-medium text-white">{rule.bot}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[11px] ${
                          rule.purpose === "live_search"
                            ? "bg-[#4B55E8]/20 text-[#A8B0FF]"
                            : "bg-white/[0.07] text-white/56"
                        }`}
                      >
                        {rule.purpose === "live_search" ? "Live search" : "Training"}
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-white/48">{rule.owner}</div>
                  </div>
                  <div className="shrink-0">
                    {rule.status === "blocked" ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/38 bg-[#FF6600]/14 px-2 py-0.5 text-xs font-medium text-[#FF8B3D]">
                        <XCircle className="h-3 w-3" />
                        Blocked
                      </span>
                    ) : rule.status === "allowed" ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#34B37E]/35 bg-[#34B37E]/12 px-2 py-0.5 text-xs font-medium text-[#5CD19F]">
                        <CheckCircle2 className="h-3 w-3" />
                        Allowed
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded border border-white/[0.1] bg-[#25221F] px-2 py-0.5 text-xs text-white/62">
                        Default open
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/[0.12] bg-[#1D1B19] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <FileWarning className="h-4 w-4 text-[#E09F3E]" />
                PDF-trapped documents
              </div>
              <span className="font-code text-xs text-white/55 tabular-nums">
                {report.pdfTraps.length}
              </span>
            </div>
            {report.pdfTraps.length === 0 ? (
              <p className="mt-2.5 text-xs text-white/52">
                No linked PDF documents detected on this page.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {report.pdfTraps.map((trap, idx) => (
                  <li
                    key={idx}
                    className="rounded-md border border-white/[0.07] bg-[#25221F] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-medium text-white">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[#E09F3E]" />
                      <span className="truncate">{trap.label}</span>
                    </div>
                    <div className="mt-1 truncate font-code text-[11px] text-white/48">
                      {trap.url}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-white/[0.12] bg-[#1D1B19] p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Code2 className="h-4 w-4 text-[#5CD19F]" />
              JSON-LD schema types
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {report.schemaTypesFound.length > 0 ? (
                report.schemaTypesFound.map((type) => (
                  <span
                    key={type}
                    className="rounded border border-white/[0.1] bg-[#25221F] px-2.5 py-1 font-code text-xs text-white/85"
                  >
                    @type: {type}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#FF8B3D]">
                  No application/ld+json blocks found on page.
                </span>
              )}
            </div>
          </div>

          {report.liveAiPricingCheck && (
            <div className="rounded-lg border border-[#4B55E8]/45 bg-[#191B2D] p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#A8B0FF]">
                <Sparkles className="h-4 w-4" />
                Live AI pricing verification
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/80">
                {report.liveAiPricingCheck.quotedSummary}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
