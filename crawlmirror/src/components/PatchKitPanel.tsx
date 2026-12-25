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
  index: string;
  label: string;
  filename: string;
  icon: typeof Code;
}> = [
  { id: "liquid", index: "01", label: "Shopify Liquid", filename: "snippets/price.liquid", icon: FileCode2 },
  { id: "robots", index: "02", label: "robots.txt", filename: "robots.txt", icon: Shield },
  { id: "llms", index: "03", label: "/llms.txt", filename: "llms.txt", icon: Code },
  { id: "jsonld", index: "04", label: "JSON-LD Schema", filename: "schema-jsonld.html", icon: Sparkles },
  { id: "email", index: "05", label: "Smoking-Gun Email", filename: "smoking-gun-outreach.txt", icon: Mail },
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
      className="scroll-mt-20 overflow-hidden rounded-lg border border-[#443F3D] bg-[#1E1B19]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#191716] px-5 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-lg font-normal tracking-tight text-white">
              Auto-Generated Fix Kit &amp; Patch Bundle
            </h3>
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded border border-[#66F646]/35 bg-[#66F646]/12 px-2 py-0.5 font-code text-[10px] font-semibold uppercase tracking-wider text-[#66F646]">
                <Unlock className="h-3 w-3" />
                UNLOCKED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-[#FF6600]/40 bg-[#FF6600]/12 px-2 py-0.5 font-code text-[10px] font-semibold uppercase tracking-wider text-[#FF8B3D]">
                <Lock className="h-3 w-3" />
                PREVIEW MODE
              </span>
            )}
          </div>
          <p className="mt-1 font-code text-xs text-white/50">
            Tailored drop-in patches for <span className="text-white">{report.domain}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnlocked ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-white/30"
              >
                {copiedTab === activeTab ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#66F646]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy File
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={downloadingZip}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#EAEAE6] px-3.5 py-2 text-xs font-medium text-[#111010] transition-colors hover:bg-white disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingZip ? "Packaging .zip..." : "Download Full .zip Bundle"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onUnlockClick}
              disabled={checkoutLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#FF6600] px-4 py-2 text-xs font-medium text-[#111010] transition-colors hover:bg-[#FF7A22] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {checkoutLoading ? "Opening Checkout..." : "Unlock Full Fix Kit — $79"}
            </button>
          )}
        </div>
      </div>

      {/* Tabs with Framer Motion active indicator */}
      <div className="flex overflow-x-auto border-b border-white/[0.08] bg-[#161514] px-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 px-3.5 py-3 font-code text-xs transition-colors ${
                active ? "text-white" : "text-white/50 hover:text-white/85"
              }`}
            >
              <span className={active ? "text-[#FF6600]" : "text-white/30"}>{tab.index}</span>
              <Icon className="h-3.5 w-3.5" />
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

      {/* Tactile AgentMail #272320 Code Viewport */}
      <div className="relative bg-[#272320] shadow-[inset_1px_1px_0_rgba(255,255,255,0.08)]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2 font-code text-[11px] text-white/48">
          <span>
            <span className="text-[#FF6600]">$</span>{" "}
            {TABS.find((t) => t.id === activeTab)?.filename}
          </span>
          <span>
            {isUnlocked ? "READY TO DEPLOY" : "FIRST 8 LINES · UNLOCK FOR FULL EXPORT"}
          </span>
        </div>

        <pre className="code-scroll max-h-96 overflow-auto p-5 font-code text-[13px] leading-relaxed text-white/92">
          {isUnlocked ? activeContent : previewLines}
        </pre>

        {!isUnlocked && (
          <div className="border-t border-white/[0.08] bg-gradient-to-t from-[#191716] via-[#1E1B19]/96 to-[#272320]/85 px-5 py-6">
            <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-4 rounded-lg border border-[#443F3D] bg-[#1E1B19] p-5 text-center sm:flex-row sm:text-left">
              <div>
                <h4 className="text-sm font-medium text-white">
                  Unlock all 5 generated files + .zip bundle for {report.domain}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Includes Shopify Dawn Liquid fix, AI-safe robots.txt, tailored /llms.txt,
                  Product/Offer JSON-LD, and the Smoking-Gun cold email. One-time pass, zero
                  subscription.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <button
                  type="button"
                  onClick={onUnlockClick}
                  disabled={checkoutLoading}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#EAEAE6] px-4 py-2.5 text-xs font-medium text-[#111010] transition-colors hover:bg-white disabled:opacity-60"
                >
                  {checkoutLoading ? "Starting Stripe..." : "Unlock Fix Kit ($79)"}
                </button>
                <button
                  type="button"
                  onClick={onDemoUnlock}
                  className="cursor-pointer font-code text-[11px] text-[#FF8B3D] underline-offset-2 hover:underline"
                >
                  Preview full patch bundle (Demo Unlock)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
