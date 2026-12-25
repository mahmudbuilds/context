import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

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

export default defineSchema({
  workspaces: defineTable({
    userId: v.string(),
    email: v.optional(v.string()),
    planTier: v.union(
      v.literal("free"),
      v.literal("founder_79"),
      v.literal("agency_249"),
      v.literal("unlimited_499")
    ),
    auditCreditsRemaining: v.number(),
    whiteLabelEnabled: v.boolean(),
    agencyName: v.optional(v.string()),
    agencyLogoUrl: v.optional(v.string()),
    agencyAccentColor: v.optional(v.string()),
    agencyFooterCta: v.optional(v.string()),
    byoContextDevEnabled: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  scans: defineTable({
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
  })
    .index("by_user", ["userId"])
    .index("by_share_slug", ["shareSlug"])
    .index("by_domain", ["domain"]),

  purchases: defineTable({
    userId: v.optional(v.string()),
    email: v.optional(v.string()),
    stripeSessionId: v.string(),
    stripePaymentIntentId: v.optional(v.string()),
    productTier: v.union(
      v.literal("founder_79"),
      v.literal("agency_249"),
      v.literal("unlimited_499")
    ),
    amountCents: v.number(),
    currency: v.string(),
    scanSlug: v.optional(v.string()),
    status: v.union(v.literal("completed"), v.literal("refunded")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_stripe_session", ["stripeSessionId"]),
});
