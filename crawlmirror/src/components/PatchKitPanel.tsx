"use client";

import { useState } from "react";
import JSZip from "jszip";
import { AnimatePresence, motion } from "framer-motion";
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
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "./ScrollReveal";
import type { ScanReport } from "@/lib/types";

type TabId = "liquid" | "robots" | "llms" | "jsonld" | "email";

const TABS: Array<{
  id: TabId;
  label: string;
  filename: string;
  icon: typeof Code;
}> = [
  { id: "liquid", label: "Shopify Liquid", filename: "snippets/price.liquid", icon: FileCode2 },
  { id: "robots", label: "robots.txt", filename: "robots.txt", icon: Shield },
  { id: "llms", label: "/llms.txt", filename: "llms.txt", icon: Code },
  { id: "jsonld", label: "JSON-LD", filename: "schema-jsonld.html", icon: Sparkles },
  { id: "email", label: "Outreach email", filename: "outreach-email.txt", icon: Mail },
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
  const previewLines = activeContent.split("\n").slice(0, 9).join("\n");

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
    <section id="patches" className="surface-elevated overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E4E1] bg-[#FFFFFF] px-6 py-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#111111]">
              Ready-to-paste fix kit
            </h3>
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EEFAF1] px-2.5 py-0.5 text-[12px] font-medium text-[#14832B] ring-1 ring-[#BFE6C8]">
                <Unlock className="h-3 w-3" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF2EF] px-2.5 py-0.5 text-[12px] font-medium text-[#B91C1C] ring-1 ring-[#F5C5BC]">
                <Lock className="h-3 w-3" />
                Preview
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] text-[#57534E]">
            Tailored remediation files for{" "}
            <span className="font-code font-medium text-[#111111]">{report.domain}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isUnlocked ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4] active:scale-[0.98]"
              >
                {copiedTab === activeTab ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#14832B]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#57534E]" />
                    Copy file
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={downloadingZip}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.98] disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingZip ? "Packaging .zip..." : "Download .zip"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onUnlockClick}
              disabled={checkoutLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.98] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {checkoutLoading ? "Opening checkout..." : "Unlock all 5 files ($79)"}
            </button>
          )}
        </div>
      </div>

      {/* File Tabs */}
      <div className="flex overflow-x-auto border-b border-[#E5E4E1] bg-[#F9F9F8] px-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-2 px-4 py-3.5 text-[13px] font-medium transition-colors ${
                active ? "text-[#111111]" : "text-[#78736F] hover:text-[#111111]"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-[#0055FF]" : "text-[#8E8983]"}`} />
              {tab.label}
              {active && (
                <motion.span
                  layoutId="patch-tab-underline"
                  transition={SPRING_SNAPPY}
                  className="absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-[#0055FF]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* High-Contrast Ink Code Viewport */}
      <div className="bg-[#111111]">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#161616] px-5 py-2.5 font-code text-[12px] text-[#A39E98]">
          <span>{TABS.find((t) => t.id === activeTab)?.filename}</span>
          <span>{isUnlocked ? "Full file unlocked" : "Showing preview lines"}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.pre
            key={`${activeTab}-${isUnlocked}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="code-scroll-dark max-h-[420px] overflow-auto p-6 font-code text-[13px] leading-[1.7] text-[#F2F1EE]"
          >
            {isUnlocked ? activeContent : previewLines}
          </motion.pre>
        </AnimatePresence>

        {!isUnlocked && (
          <div className="border-t border-[#E5E4E1] bg-[#F9F9F8] px-6 py-6 text-[#111111]">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <h4 className="text-[15px] font-semibold text-[#111111]">
                  Unlock all five files for {report.domain}
                </h4>
                <p className="mt-1 text-[13px] leading-[1.6] text-[#57534E]">
                  Includes the Shopify Liquid fix, robots.txt, /llms.txt, JSON-LD schema, and
                  outreach email. One-time $79 payment with 3 verification re-scans.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onDemoUnlock}
                  className="cursor-pointer rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F2EFE9]"
                >
                  Try demo unlock
                </button>
                <button
                  type="button"
                  onClick={onUnlockClick}
                  disabled={checkoutLoading}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#292524] active:scale-[0.985] disabled:opacity-60"
                >
                  {checkoutLoading ? "Starting checkout..." : "Unlock kit ($79)"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
