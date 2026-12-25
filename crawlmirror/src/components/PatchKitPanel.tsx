"use client";

import { useState } from "react";
import JSZip from "jszip";
import { motion } from "framer-motion";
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
  icon: typeof Code;
}> = [
  { id: "liquid", label: "Shopify Liquid", filename: "snippets/price.liquid", icon: FileCode2 },
  { id: "robots", label: "robots.txt", filename: "robots.txt", icon: Shield },
  { id: "llms", label: "/llms.txt", filename: "llms.txt", icon: Code },
  { id: "jsonld", label: "JSON-LD schema", filename: "schema-jsonld.html", icon: Sparkles },
  { id: "email", label: "Outreach email", filename: "smoking-gun-outreach.txt", icon: Mail },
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
  const previewLines = activeContent.split("\n").slice(0, 8).join("\n");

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
    <section
      id="patches"
      className="scroll-mt-20 overflow-hidden rounded-lg border border-white/[0.12] bg-[#1D1B19]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#181615] px-5 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-white">
              Generated fix kit
            </h3>
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded border border-[#34B37E]/35 bg-[#34B37E]/12 px-2 py-0.5 text-xs font-medium text-[#5CD19F]">
                <Unlock className="h-3 w-3" />
                Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/38 bg-[#FF6600]/12 px-2 py-0.5 text-xs font-medium text-[#FF8B3D]">
                <Lock className="h-3 w-3" />
                Preview
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-white/54">
            Tailored files for <span className="font-code text-white/85">{report.domain}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnlocked ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#25221F] px-3 py-2 text-[13px] font-medium text-white transition-colors hover:border-white/30"
              >
                {copiedTab === activeTab ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#5CD19F]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy file
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={downloadingZip}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#EAEAE6] px-3.5 py-2 text-[13px] font-medium text-[#111010] transition-colors hover:bg-white disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingZip ? "Packaging .zip..." : "Download .zip bundle"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onUnlockClick}
              disabled={checkoutLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FF6600] px-4 py-2 text-[13px] font-semibold text-[#111010] transition-colors hover:bg-[#FF791F] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {checkoutLoading ? "Opening checkout..." : "Unlock fix kit ($79)"}
            </button>
          )}
        </div>
      </div>

      {/* File Tabs */}
      <div className="flex overflow-x-auto border-b border-white/[0.08] bg-[#151413] px-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 px-3.5 py-3 text-[13px] font-medium transition-colors ${
                active ? "text-white" : "text-white/54 hover:text-white/85"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-[#FF6600]" : "text-white/42"}`} />
              {tab.label}
              {active && (
                <motion.span
                  layoutId="patch-tab-underline"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute right-2 bottom-0 left-2 h-[2px] bg-[#FF6600]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Code Viewport */}
      <div className="relative bg-[#25221F]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2 font-code text-xs text-white/50">
          <span>{TABS.find((t) => t.id === activeTab)?.filename}</span>
          <span>{isUnlocked ? "Ready to deploy" : "First 8 lines shown"}</span>
        </div>

        <pre className="code-scroll max-h-96 overflow-auto p-5 font-code text-[13px] leading-relaxed text-white/90">
          {isUnlocked ? activeContent : previewLines}
        </pre>

        {!isUnlocked && (
          <div className="border-t border-white/[0.08] bg-[#1A1816] px-5 py-6">
            <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 rounded-lg border border-white/[0.12] bg-[#1D1B19] p-5 text-center sm:flex-row sm:text-left">
              <div>
                <h4 className="font-display text-base font-medium text-white">
                  Unlock all five files for {report.domain}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/62">
                  Includes the Shopify Dawn Liquid fix, robots.txt policy, /llms.txt manifest,
                  JSON-LD block, and outreach email. One-time $79 payment with 3 re-scans.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <button
                  type="button"
                  onClick={onUnlockClick}
                  disabled={checkoutLoading}
                  className="inline-flex cursor-pointer items-center justify-center rounded-md bg-[#EAEAE6] px-4 py-2.5 text-[13px] font-medium text-[#111010] transition-colors hover:bg-white disabled:opacity-60"
                >
                  {checkoutLoading ? "Starting Stripe..." : "Unlock fix kit ($79)"}
                </button>
                <button
                  type="button"
                  onClick={onDemoUnlock}
                  className="cursor-pointer text-xs text-[#FF8B3D] underline-offset-2 hover:underline"
                >
                  Preview full patch bundle (demo unlock)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
