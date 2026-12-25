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
  if (score >= 80) return "text-[#66F646]";
  if (score >= 55) return "text-[#FFB020]";
  return "text-[#FF6600]";
}

function scoreBarBg(score: number): string {
  if (score >= 80) return "bg-[#66F646]";
  if (score >= 55) return "bg-[#FFB020]";
  return "bg-[#FF6600]";
}

function severityStyles(severity: AuditFinding["severity"]) {
  switch (severity) {
    case "critical":
      return {
        badge: "border-[#FF6600]/35 bg-[#FF6600]/12 text-[#FF8B3D]",
        border: "border-l-[#FF6600]",
        label: "CRITICAL",
      };
    case "high":
      return {
        badge: "border-[#FFB020]/30 bg-[#FFB020]/10 text-[#FFC966]",
        border: "border-l-[#FFB020]",
        label: "HIGH",
      };
    case "medium":
      return {
        badge: "border-[#383DD9]/45 bg-[#383DD9]/18 text-[#9AA0FF]",
        border: "border-l-[#383DD9]",
        label: "MEDIUM",
      };
    case "pass":
      return {
        badge: "border-[#66F646]/30 bg-[#66F646]/10 text-[#66F646]",
        border: "border-l-[#66F646]",
        label: "VERIFIED PASS",
      };
  }
}

function platformLabel(platform: ScanReport["platform"]): string {
  switch (platform) {
    case "shopify":
      return "SHOPIFY";
    case "nextjs":
      return "NEXT.JS / REACT";
    case "wordpress":
      return "WORDPRESS";
    case "webflow":
      return "WEBFLOW";
    default:
      return "CUSTOM STACK";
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
            className="rounded bg-[#FF6600]/28 px-1 py-0.5 font-semibold text-[#FF9955]"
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Executive Telemetry Card */}
      <div className="overflow-hidden rounded-lg border border-[#443F3D]/80 bg-[#1E1B19]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#191716] px-5 py-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-[#443F3D] bg-[#272320] px-2 py-0.5 font-code text-[10px] font-medium uppercase tracking-[0.12em] text-white/80">
                <Globe className="h-3 w-3 text-[#FF6600]" />
                {platformLabel(report.platform)}
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#1E1B19] px-2 py-0.5 font-code text-[10px] uppercase tracking-wider text-white/55">
                {report.scanMode === "live_api"
                  ? "CONTEXT.DEV PRO API"
                  : report.scanMode === "live_keyless"
                    ? "CONTEXT.DEV LIVE RENDER"
                    : "DIRECT HTML FALLBACK"}
              </span>
              {report.shopifySoldOutLeak && (
                <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/45 bg-[#FF6600]/14 px-2 py-0.5 font-code text-[10px] font-semibold uppercase tracking-wider text-[#FF8B3D]">
                  <ShieldAlert className="h-3 w-3" />
                  SHOPIFY &ldquo;SOLD OUT&rdquo; LEAK
                </span>
              )}
            </div>
            <h2 className="truncate text-2xl font-normal tracking-[-0.02em] text-white">
              {report.domain}
            </h2>
            <p className="truncate font-code text-xs text-white/48">{report.targetUrl}</p>
          </div>

          <button
            type="button"
            onClick={onOpenWhiteLabel}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#EAEAE6] px-3.5 py-2 text-xs font-medium text-[#111010] transition-colors hover:bg-white"
          >
            <Printer className="h-3.5 w-3.5" />
            Export White-Label PDF
          </button>
        </div>

        {/* 4 Telemetry KPI Cells */}
        <div className="grid grid-cols-2 divide-y divide-white/[0.08] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <div className="font-code text-[10px] uppercase tracking-[0.15em] text-white/48">
              AI READABILITY SCORE
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span
                className={`tabular-nums text-4xl font-normal tracking-tight ${scoreColor(
                  report.aiReadabilityScore
                )}`}
              >
                {report.aiReadabilityScore}
              </span>
              <span className="font-code text-xs text-white/40">/100</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${report.aiReadabilityScore}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full ${scoreBarBg(report.aiReadabilityScore)}`}
              />
            </div>
          </div>

          <div className="p-5">
            <div className="font-code text-[10px] uppercase tracking-[0.15em] text-white/48">
              NON-JS BLINDNESS GAP
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span
                className={`tabular-nums text-4xl font-normal tracking-tight ${
                  report.contentLossPercent >= 35
                    ? "text-[#FF6600]"
                    : report.contentLossPercent >= 15
                      ? "text-[#FFB020]"
                      : "text-[#66F646]"
                }`}
              >
                {report.contentLossPercent}%
              </span>
              <span className="font-code text-[11px] text-white/45">LOST</span>
            </div>
            <p className="mt-2.5 font-code text-[11px] text-white/55 tabular-nums">
              {report.humanWordCount.toLocaleString()} human ·{" "}
              {report.rawBotWordCount.toLocaleString()} bot words
            </p>
          </div>

          <div className="p-5">
            <div className="font-code text-[10px] uppercase tracking-[0.15em] text-white/48">
              CRITICAL &amp; HIGH LEAKS
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className={`tabular-nums text-4xl font-normal tracking-tight ${
                  criticalCount > 0 ? "text-[#FF6600]" : "text-[#66F646]"
                }`}
              >
                {criticalCount + highCount}
              </span>
              <span className="font-code text-[11px] text-white/45">
                ({criticalCount} CRIT)
              </span>
            </div>
            <p className="mt-2.5 text-xs text-white/55">
              {blockedLiveBots > 0
                ? `${blockedLiveBots} live AI search bot${blockedLiveBots > 1 ? "s" : ""} blocked`
                : "Live AI search bots allowed"}
            </p>
          </div>

          <div className="p-5">
            <div className="font-code text-[10px] uppercase tracking-[0.15em] text-white/48">
              DISCOVERY SIGNALS
            </div>
            <div className="mt-3 space-y-1.5 font-code text-xs">
              <div className="flex items-center justify-between">
                <span className="text-white/50">/llms.txt</span>
                <span className={report.llmsTxtFound ? "text-[#66F646]" : "text-[#FF6600]"}>
                  {report.llmsTxtFound ? "200 OK" : "404 MISSING"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/50">PDF Traps</span>
                <span
                  className={`tabular-nums ${
                    report.pdfTraps.length > 0 ? "text-[#FFB020]" : "text-[#66F646]"
                  }`}
                >
                  {report.pdfTraps.length} FOUND
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/50">JSON-LD</span>
                <span className="tabular-nums text-white">{report.schemaTypesFound.length} TYPES</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shopify Dawn Sold-Out Leak Spotlight */}
      {report.shopifySoldOutLeak && (
        <div className="rounded-lg border border-[#FF6600]/45 bg-[#2A1910] p-5">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#FF6600] text-[#111010]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-code text-[10px] uppercase tracking-[0.16em] text-[#FF8B3D]">
                SMOKING GUN DETECTED
              </div>
              <h3 className="mt-0.5 text-base font-medium text-white">
                Shopify Dawn Hidden &ldquo;Sold out&rdquo; HTML Leak
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-white/75">
                Human shoppers see this product <strong>In Stock</strong>, but raw HTML outputs
                CSS-hidden <code className="font-code text-[#FF9955]">Sold out</code> nodes.
                Non-JS AI shopping bots ignore CSS classes and tell buyers the SKU is unavailable.
              </p>

              {report.shopifySoldOutSnippets.length > 0 && (
                <div className="mt-3.5 space-y-2 rounded-md border border-[#FF6600]/30 bg-[#1B130F] p-3">
                  <div className="font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
                    RAW HTML NODES INGESTED BY OAI-SEARCHBOT &amp; PERPLEXITYBOT
                  </div>
                  {report.shopifySoldOutSnippets.map((snippet, idx) => (
                    <pre
                      key={idx}
                      className="code-scroll overflow-x-auto rounded bg-[#272320] px-3 py-2 font-code text-xs text-[#FF8B3D]"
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
      <div className="overflow-hidden rounded-lg border border-[#443F3D]/80 bg-[#1E1B19]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#191716] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-medium text-white">Side-by-Side Crawler Mirror Diff</h3>
            <p className="font-code text-[11px] text-white/50">
              LEFT: CONTEXT.DEV JS-RENDERED VIEW · RIGHT: RAW OAI-SEARCHBOT NON-JS TEXT
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 font-code text-[11px] text-white/65">
            <input
              type="checkbox"
              checked={highlightSoldOut}
              onChange={(e) => setHighlightSoldOut(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#443F3D] accent-[#FF6600]"
            />
            Highlight leak tokens
          </label>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Left Pane: Human Browser */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#1C231A] px-4 py-2.5">
              <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-wider text-[#66F646]">
                <Eye className="h-3.5 w-3.5" />
                HUMAN BROWSER (JS RENDERED)
              </div>
              <span className="font-code text-[11px] text-[#66F646]/85 tabular-nums">
                {report.humanWordCount.toLocaleString()} WORDS
              </span>
            </div>
            <pre className="code-scroll h-80 overflow-y-auto whitespace-pre-wrap break-words bg-[#1A1816] p-4 font-code text-xs leading-relaxed text-white/85">
              {report.renderedMarkdownPreview || "(Rendered content empty)"}
            </pre>
          </div>

          {/* Right Pane: Non-JS AI Bot */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#291A13] px-4 py-2.5">
              <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-wider text-[#FF8B3D]">
                <Bot className="h-3.5 w-3.5" />
                NON-JS AI BOT (OAI-SEARCHBOT)
              </div>
              <span className="font-code text-[11px] text-[#FF8B3D] tabular-nums">
                {report.rawBotWordCount.toLocaleString()} WORDS ({report.contentLossPercent}% LOSS)
              </span>
            </div>
            <pre className="code-scroll h-80 overflow-y-auto whitespace-pre-wrap break-words bg-[#211E1C] p-4 font-code text-xs leading-relaxed text-white/75">
              {renderRawBotPreview()}
            </pre>
          </div>
        </div>
      </div>

      {/* Prioritized Findings + Technical Telemetry Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium tracking-tight text-white">
              Prioritized Diagnostic Findings
            </h3>
            <span className="font-code text-[11px] uppercase tracking-wider text-white/45 tabular-nums">
              {report.findings.length} CHECKS
            </span>
          </div>

          <div className="space-y-3">
            {report.findings.map((finding) => {
              const style = severityStyles(finding.severity);
              return (
                <article
                  key={finding.id}
                  className={`rounded-lg border border-[#443F3D]/70 border-l-[3px] ${style.border} bg-[#1E1B19] p-4`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-sm font-medium text-white">{finding.title}</h4>
                    <span
                      className={`inline-flex items-center rounded border px-2 py-0.5 font-code text-[10px] font-semibold tracking-wider ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/68">{finding.summary}</p>
                  <div className="mt-3 rounded border border-white/[0.06] bg-[#272320] px-3 py-2 font-code text-[11px] text-white/80">
                    <span className="text-[#FF6600]">$ evidence: </span>
                    {finding.evidence}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/[0.07] pt-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="font-code text-[10px] uppercase tracking-wider text-white/45">
                        Revenue Impact
                      </span>
                      <p className="mt-0.5 text-white/70">{finding.revenueImpact}</p>
                    </div>
                    <div>
                      <span className="font-code text-[10px] uppercase tracking-wider text-[#66F646]">
                        Remediation
                      </span>
                      <p className="mt-0.5 text-white/80">{finding.fixSummary}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right Telemetry Stack */}
        <div className="space-y-4 lg:col-span-5">
          {/* AI Bot Access Matrix */}
          <div className="overflow-hidden rounded-lg border border-[#443F3D]/80 bg-[#1E1B19]">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#191716] px-4 py-3">
              <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                <ShieldCheck className="h-4 w-4 text-[#FF6600]" />
                ROBOTS.TXT BOT MATRIX
              </div>
              <span className="font-code text-[10px] uppercase text-white/48">
                {report.robotsTxtFound ? "FOUND" : "MISSING"}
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
                        className={`rounded px-1.5 py-0.5 font-code text-[9px] uppercase tracking-wider ${
                          rule.purpose === "live_search"
                            ? "bg-[#383DD9]/25 text-[#A5AAFF]"
                            : "bg-white/[0.07] text-white/55"
                        }`}
                      >
                        {rule.purpose === "live_search" ? "LIVE SEARCH" : "TRAINING"}
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-white/48">{rule.owner}</div>
                  </div>
                  <div className="shrink-0">
                    {rule.status === "blocked" ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/40 bg-[#FF6600]/14 px-2 py-0.5 font-code text-[10px] font-semibold text-[#FF8B3D]">
                        <XCircle className="h-3 w-3" />
                        BLOCKED
                      </span>
                    ) : rule.status === "allowed" ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#66F646]/35 bg-[#66F646]/12 px-2 py-0.5 font-code text-[10px] font-semibold text-[#66F646]">
                        <CheckCircle2 className="h-3 w-3" />
                        ALLOWED
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded border border-white/[0.1] bg-[#272320] px-2 py-0.5 font-code text-[10px] text-white/60">
                        OPEN
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PDF Traps */}
          <div className="rounded-lg border border-[#443F3D]/80 bg-[#1E1B19] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                <FileWarning className="h-4 w-4 text-[#FFB020]" />
                PDF-TRAPPED SPECS
              </div>
              <span className="font-code text-xs text-white/55 tabular-nums">
                {report.pdfTraps.length}
              </span>
            </div>
            {report.pdfTraps.length === 0 ? (
              <p className="mt-2.5 text-xs text-white/50">
                No linked PDF documents detected on this page.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {report.pdfTraps.map((trap, idx) => (
                  <li
                    key={idx}
                    className="rounded-md border border-white/[0.07] bg-[#272320] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-medium text-white">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[#FFB020]" />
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

          {/* Schema.org JSON-LD */}
          <div className="rounded-lg border border-[#443F3D]/80 bg-[#1E1B19] p-4">
            <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-[0.12em] text-white">
              <Code2 className="h-4 w-4 text-[#66F646]" />
              JSON-LD SCHEMA TYPES
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {report.schemaTypesFound.length > 0 ? (
                report.schemaTypesFound.map((type) => (
                  <span
                    key={type}
                    className="rounded border border-[#443F3D] bg-[#272320] px-2.5 py-1 font-code text-[11px] text-white/85"
                  >
                    @type: {type}
                  </span>
                ))
              ) : (
                <span className="font-code text-xs text-[#FF8B3D]">
                  0 application/ld+json blocks detected.
                </span>
              )}
            </div>
          </div>

          {report.liveAiPricingCheck && (
            <div className="rounded-lg border border-[#383DD9]/50 bg-[#1B1D36] p-4">
              <div className="flex items-center gap-2 font-code text-[11px] font-medium uppercase tracking-[0.12em] text-[#A5AAFF]">
                <Sparkles className="h-4 w-4" />
                LIVE AI PRICING VERIFICATION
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
