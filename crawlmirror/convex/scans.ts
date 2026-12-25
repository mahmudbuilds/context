import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

const findingValidator = v.object({
  id: v.string(),
  category: v.union(
    v.literal("shopify_sold_out_leak"),
    v.literal("js_blindness"),
    v.literal("robots_block"),
    v.literal("pdf_trap"),
    v.literal("schema_gap"),
    v.literal("stale_ai_pricing"),
    v.literal("llms_txt_missing")
  ),
  severity: v.union(v.literal("critical"), v.literal("high"), v.literal("medium"), v.literal("pass")),
  title: v.string(),
  summary: v.string(),
  evidence: v.string(),
  revenueImpact: v.string(),
  fixSummary: v.string(),
});

const robotStatusValidator = v.object({
  bot: v.string(),
  owner: v.string(),
  purpose: v.union(v.literal("live_search"), v.literal("training")),
  status: v.union(v.literal("allowed"), v.literal("blocked"), v.literal("unspecified")),
  ruleMatched: v.optional(v.string()),
});

const scanPayloadFields = {
  userId: v.optional(v.string()),
  shareSlug: v.string(),
  targetUrl: v.string(),
  domain: v.string(),
  platform: v.union(
    v.literal("shopify"),
    v.literal("nextjs"),
    v.literal("wordpress"),
    v.literal("webflow"),
    v.literal("custom")
  ),
  status: v.union(v.literal("running"), v.literal("completed"), v.literal("failed")),
  isUnlocked: v.boolean(),
  aiReadabilityScore: v.number(),
  contentLossPercent: v.number(),
  humanWordCount: v.number(),
  rawBotWordCount: v.number(),
  shopifySoldOutLeak: v.boolean(),
  shopifySoldOutSnippets: v.array(v.string()),
  renderedMarkdownPreview: v.string(),
  rawBotTextPreview: v.string(),
  screenshotUrl: v.optional(v.string()),
  robotsTxtFound: v.boolean(),
  robotsRules: v.array(robotStatusValidator),
  llmsTxtFound: v.boolean(),
  pdfTraps: v.array(
    v.object({
      url: v.string(),
      label: v.string(),
      extractedSnippet: v.optional(v.string()),
    })
  ),
  schemaTypesFound: v.array(v.string()),
  findings: v.array(findingValidator),
  brandProfile: v.optional(
    v.object({
      title: v.optional(v.string()),
      logoUrl: v.optional(v.string()),
      primaryColor: v.optional(v.string()),
      description: v.optional(v.string()),
    })
  ),
  liveAiPricingCheck: v.optional(
    v.object({
      quotedSummary: v.string(),
      sources: v.array(v.string()),
      potentialMismatch: v.boolean(),
    })
  ),
  patchBundle: v.object({
    shopifyLiquidPatch: v.string(),
    robotsTxtPatch: v.string(),
    llmsTxtContent: v.string(),
    jsonLdPatch: v.string(),
    smokingGunEmail: v.string(),
    agencyPitchBullets: v.array(v.string()),
  }),
  contextDevCreditsUsed: v.number(),
  scanMode: v.union(v.literal("live_keyless"), v.literal("live_api"), v.literal("fallback")),
  createdAt: v.number(),
};

export const insertScanInternal = internalMutation({
  args: scanPayloadFields,
  handler: async (ctx, args) => {
    return await ctx.db.insert("scans", args);
  },
});

export const saveScan = mutation({
  args: scanPayloadFields,
  handler: async (ctx, args) => {
    let userId = args.userId;
    try {
      const user = await authComponent.getAuthUser(ctx);
      if (user?._id) {
        userId = String(user._id);
      }
    } catch {
      // Guest scans remain allowed and scoped via shareSlug
    }
    return await ctx.db.insert("scans", {
      ...args,
      userId,
    });
  },
});

export const listMyScans = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let userId: string | null = null;
    try {
      const user = await authComponent.getAuthUser(ctx);
      if (user?._id) {
        userId = String(user._id);
      }
    } catch {
      return [];
    }
    if (!userId) return [];

    return await ctx.db
      .query("scans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(args.limit ?? 30);
  },
});

export const getScanBySlug = query({
  args: {
    shareSlug: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("scans")
      .withIndex("by_share_slug", (q) => q.eq("shareSlug", args.shareSlug))
      .first();
  },
});

export const unlockScanBySlug = mutation({
  args: {
    shareSlug: v.string(),
  },
  handler: async (ctx, args) => {
    const scan = await ctx.db
      .query("scans")
      .withIndex("by_share_slug", (q) => q.eq("shareSlug", args.shareSlug))
      .first();
    if (!scan) return null;
    await ctx.db.patch(scan._id, { isUnlocked: true });
    return scan._id;
  },
});

export const deleteScan = mutation({
  args: {
    scanId: v.id("scans"),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user?._id) {
      throw new Error("Authentication required to delete scans.");
    }
    const scan = await ctx.db.get(args.scanId);
    if (!scan) return false;
    if (scan.userId && scan.userId !== String(user._id)) {
      throw new Error("Unauthorized to delete this scan.");
    }
    await ctx.db.delete(args.scanId);
    return true;
  },
});
