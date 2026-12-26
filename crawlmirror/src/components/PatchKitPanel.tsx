"use client";

import { useState } from "react";
import JSZip from "jszip";
import {
  Check,
  Code,
  Copy,
  Download,
  FileCode2,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Unlock,
} from "lucide-react";
import type { ScanReport } from "@/lib/types";

type TabId = "liquid" | "robots" | "llms" | "jsonld" | "email";

const TABS: Array<{
  id: TabId;
  label: string;
  filename: string;
  note: string;
  icon: typeof Code;
}> = [
  {
    id: "liquid",
    label: "price.liquid",
    filename: "snippets/price.liquid",
    note: "Shopify Sold out guard",
    icon: FileCode2,
  },
  {
    id: "robots",
    label: "robots.txt",
    filename: "robots.txt",
    note: "Live search vs. training rules",
    icon: Shield,
  },
  {
    id: "llms",
    label: "llms.txt",
    filename: "public/llms.txt",
    note: "Canonical AI manifest",
    icon: Code,
  },
  {
    id: "jsonld",
    label: "schema-jsonld.html",
    filename: "schema-jsonld.html",
    note: "Product & Offer schema",
    icon: Sparkles,
  },
  {
    id: "email",
    label: "outreach-email.txt",
    filename: "outreach-email.txt",
    note: "Client pitch copy",
    icon: Mail,
  },
];

export function PatchKitPanel({
  report,
  isUnlocked,
  onUnlockClick,
  onDemoUnlock,
  checkoutLoading,
}: {
  report: ScanReport;
  isUnlocked: boolean;
  onUnlockClick: () => void;
  onDemoUnlock: () => void;
  checkoutLoading: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>(
    report.platform === "shopify" ? "liquid" : "robots"
  );
  const [copiedTab, setCopiedTab] = useState<TabId | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const getTabContent = (tab: TabId): string => {
    switch (tab) {
      case "liquid":
        return report.patchBundle.shopifyLiquidPatch;
      case "robots":
        return report.patchBundle.robotsTxtPatch;
      case "llms":
        return report.patchBundle.llmsTxtContent;
      case "jsonld":
        return report.patchBundle.jsonLdPatch;
      case "email":
        return report.patchBundle.smokingGunEmail;
    }
  };

  const activeContent = getTabContent(activeTab);
  const allLines = activeContent.split("\n");
  const visibleLines = isUnlocked ? allLines : allLines.slice(0, 9);
  const hiddenCount = Math.max(0, allLines.length - visibleLines.length);
  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  const handleCopy = async () => {
    if (!isUnlocked) return;
    await navigator.clipboard.writeText(activeContent);
    setCopiedTab(activeTab);
    setTimeout(() => setCopiedTab(null), 1800);
  };

  const handleDownloadZip = async () => {
    if (!isUnlocked) return;
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder(`crawlmirror-fix-kit-${report.domain}`) ?? zip;
      folder.file("snippets-price-liquid-patch.liquid", report.patchBundle.shopifyLiquidPatch);
      folder.file("robots.txt", report.patchBundle.robotsTxtPatch);
      folder.file("llms.txt", report.patchBundle.llmsTxtContent);
      folder.file("schema-jsonld.html", report.patchBundle.jsonLdPatch);
      folder.file("smoking-gun-cold-email.txt", report.patchBundle.smokingGunEmail);
      folder.file(
        "AUDIT-SUMMARY.md",
        [
          `# CrawlMirror AI-Crawler Fix Kit — ${report.domain}`,
          `Target URL: ${report.targetUrl}`,
          `AI Readability Score: ${report.aiReadabilityScore}/100`,
          `Non-JS Blindness Gap: ${report.contentLossPercent}% (${report.humanWordCount} human vs ${report.rawBotWordCount} raw bot words)`,
          `Shopify Sold-Out HTML Leak: ${report.shopifySoldOutLeak ? "DETECTED" : "Not detected"}`,
          "",
          "## Top Findings",
          ...report.findings.map(
            (f) => `- [${f.severity.toUpperCase()}] ${f.title}: ${f.summary} (Fix: ${f.fixSummary})`
          ),
        ].join("\n")
      );

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `crawlmirror-fix-kit-${report.domain}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <section id="patches" className="panel-elevated overflow-hidden rounded-xl">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-[17px] font-bold tracking-[-0.02em] text-[#0F172A]">
              Generated fix kit
            </h3>
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[11.5px] font-semibold text-[#047857] ring-1 ring-[#A7F3D0]">
                <Unlock className="h-3 w-3" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#FFFBEB] px-2 py-0.5 text-[11.5px] font-semibold text-[#B45309] ring-1 ring-[#FDE68A]">
                <Lock className="h-3 w-3" />
                Preview
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            Tailored remediation bundle for{" "}
            <span className="font-code font-medium text-[#0F172A]">{report.domain}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnlocked ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                {copiedTab === activeTab ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#059669]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#475569]" />
                    Copy file
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={downloadingZip}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingZip ? "Packaging..." : "Download .zip"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onUnlockClick}
              disabled={checkoutLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {checkoutLoading ? "Opening checkout..." : "Unlock all 5 files ($79)"}
            </button>
          )}
        </div>
      </div>

      {/* IDE Workbench Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* File Explorer Rail */}
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] p-3 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="px-2.5 py-1 font-code text-[11px] font-medium text-[#64748B]">
            5 files generated
          </div>
          <div className="mt-1 space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    active
                      ? "bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#E2E8F0]"
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  }`}
                >
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      active ? "text-[#2563EB]" : "text-[#64748B]"
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-code text-[12.5px] font-medium">{tab.label}</div>
                    <div className="text-[11.5px] text-[#64748B]">{tab.note}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Editor Viewport */}
        <div className="flex flex-col bg-[#0B1120] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111827] px-4 py-2.5 font-code text-[12px] text-[#94A3B8]">
            <span className="truncate text-[#E2E8F0]">{activeMeta.filename}</span>
            <span className="shrink-0">
              {isUnlocked
                ? `${allLines.length} lines`
                : `Showing 9 of ${allLines.length} lines`}
            </span>
          </div>

          <div className="code-scroll-dark max-h-[420px] flex-1 overflow-auto p-4 font-code text-[12.5px] leading-[1.7] text-[#E2E8F0] sm:p-5">
            {visibleLines.map((line, i) => (
              <div key={i} className="flex gap-4">
                <span className="w-6 shrink-0 select-none text-right text-[11px] text-[#475569] tabular-nums">
                  {i + 1}
                </span>
                <span className="whitespace-pre">{line || " "}</span>
              </div>
            ))}

            {!isUnlocked && hiddenCount > 0 && (
              <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 font-sans text-[12.5px] text-[#94A3B8]">
                + {hiddenCount} more lines locked in preview mode.
              </div>
            )}
          </div>

          {!isUnlocked && (
            <div className="border-t border-[#E2E8F0] bg-[#FAFAFB] px-5 py-5 text-[#0F172A]">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="max-w-md">
                  <h4 className="text-[14.5px] font-semibold text-[#0F172A]">
                    Unlock all 5 files for {report.domain}
                  </h4>
                  <p className="mt-1 text-[13px] leading-[1.5] text-[#475569]">
                    One-time $79 pass includes full copy/download access plus 3 verification
                    re-scans after deploy.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onDemoUnlock}
                    className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F2F4F7]"
                  >
                    Try demo unlock
                  </button>
                  <button
                    type="button"
                    onClick={onUnlockClick}
                    disabled={checkoutLoading}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                  >
                    {checkoutLoading ? "Starting checkout..." : "Unlock kit ($79)"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
