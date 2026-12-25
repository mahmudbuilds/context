"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { runCrawlMirrorAudit } from "../src/lib/crawlmirror-engine";
import type { ScanReport } from "../src/lib/types";

export const runLiveAudit = action({
  args: {
    url: v.string(),
    deepMode: v.optional(v.boolean()),
    byoApiKey: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args
  ): Promise<{ scanId: Id<"scans">; report: ScanReport }> => {
    const report = await runCrawlMirrorAudit({
      rawUrl: args.url,
      deepMode: args.deepMode ?? false,
      apiKey: args.byoApiKey || process.env.CONTEXT_DEV_API_KEY || undefined,
    });

    const scanId: Id<"scans"> = await ctx.runMutation(internal.scans.insertScanInternal, {
      userId: args.userId,
      shareSlug: report.shareSlug,
      targetUrl: report.targetUrl,
      domain: report.domain,
      platform: report.platform,
      status: report.status,
      isUnlocked: report.isUnlocked,
      aiReadabilityScore: report.aiReadabilityScore,
      contentLossPercent: report.contentLossPercent,
      humanWordCount: report.humanWordCount,
      rawBotWordCount: report.rawBotWordCount,
      shopifySoldOutLeak: report.shopifySoldOutLeak,
      shopifySoldOutSnippets: report.shopifySoldOutSnippets,
      renderedMarkdownPreview: report.renderedMarkdownPreview,
      rawBotTextPreview: report.rawBotTextPreview,
      screenshotUrl: report.screenshotUrl,
      robotsTxtFound: report.robotsTxtFound,
      robotsRules: report.robotsRules,
      llmsTxtFound: report.llmsTxtFound,
      pdfTraps: report.pdfTraps,
      schemaTypesFound: report.schemaTypesFound,
      findings: report.findings,
      brandProfile: report.brandProfile,
      liveAiPricingCheck: report.liveAiPricingCheck,
      patchBundle: report.patchBundle,
      contextDevCreditsUsed: report.contextDevCreditsUsed,
      scanMode: report.scanMode,
      createdAt: report.createdAt,
    });

    return { scanId, report };
  },
});
