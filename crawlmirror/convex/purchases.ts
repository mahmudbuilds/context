import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

const TIER_CREDITS: Record<"founder_79" | "agency_249" | "unlimited_499", number> = {
  founder_79: 3,
  agency_249: 25,
  unlimited_499: 9999,
};

export const recordStripePurchase = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("purchases")
      .withIndex("by_stripe_session", (q) => q.eq("stripeSessionId", args.stripeSessionId))
      .first();

    if (existing) {
      return existing._id;
    }

    const now = Date.now();
    const purchaseId = await ctx.db.insert("purchases", {
      userId: args.userId,
      email: args.email,
      stripeSessionId: args.stripeSessionId,
      stripePaymentIntentId: args.stripePaymentIntentId,
      productTier: args.productTier,
      amountCents: args.amountCents,
      currency: args.currency,
      scanSlug: args.scanSlug,
      status: "completed",
      createdAt: now,
    });

    if (args.scanSlug) {
      const scan = await ctx.db
        .query("scans")
        .withIndex("by_share_slug", (q) => q.eq("shareSlug", args.scanSlug!))
        .first();
      if (scan) {
        await ctx.db.patch(scan._id, { isUnlocked: true });
      }
    }

    if (args.userId) {
      const workspace = await ctx.db
        .query("workspaces")
        .withIndex("by_user", (q) => q.eq("userId", args.userId!))
        .first();

      const addedCredits = TIER_CREDITS[args.productTier];
      const enableWhiteLabel =
        args.productTier === "agency_249" || args.productTier === "unlimited_499";

      if (workspace) {
        await ctx.db.patch(workspace._id, {
          planTier: args.productTier,
          auditCreditsRemaining: workspace.auditCreditsRemaining + addedCredits,
          whiteLabelEnabled: workspace.whiteLabelEnabled || enableWhiteLabel,
          updatedAt: now,
        });
      } else {
        await ctx.db.insert("workspaces", {
          userId: args.userId,
          email: args.email,
          planTier: args.productTier,
          auditCreditsRemaining: addedCredits,
          whiteLabelEnabled: enableWhiteLabel,
          byoContextDevEnabled: false,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    return purchaseId;
  },
});

export const listMyPurchases = query({
  args: {},
  handler: async (ctx) => {
    let userId: string | null = null;
    try {
      const authUser = await authComponent.getAuthUser(ctx);
      if (authUser?._id) {
        userId = String(authUser._id);
      }
    } catch {
      return [];
    }
    if (!userId) return [];

    return await ctx.db
      .query("purchases")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(20);
  },
});
