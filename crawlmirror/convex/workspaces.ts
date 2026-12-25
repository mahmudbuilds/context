import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

export const getMyWorkspace = query({
  args: {},
  handler: async (ctx) => {
    let user: { _id: string; email?: string } | null = null;
    try {
      const authUser = await authComponent.getAuthUser(ctx);
      if (authUser?._id) {
        user = { _id: String(authUser._id), email: authUser.email };
      }
    } catch {
      return null;
    }
    if (!user) return null;

    const existing = await ctx.db
      .query("workspaces")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();

    return existing;
  },
});

export const upsertAgencyBrand = mutation({
  args: {
    agencyName: v.string(),
    agencyLogoUrl: v.optional(v.string()),
    agencyAccentColor: v.optional(v.string()),
    agencyFooterCta: v.optional(v.string()),
    byoContextDevEnabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.getAuthUser(ctx);
    if (!authUser?._id) {
      throw new Error("Sign in to save your white-label agency brand settings.");
    }
    const userId = String(authUser._id);
    const now = Date.now();
    const existing = await ctx.db
      .query("workspaces")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        agencyName: args.agencyName,
        agencyLogoUrl: args.agencyLogoUrl,
        agencyAccentColor: args.agencyAccentColor,
        agencyFooterCta: args.agencyFooterCta,
        byoContextDevEnabled: args.byoContextDevEnabled ?? existing.byoContextDevEnabled,
        updatedAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("workspaces", {
      userId,
      email: authUser.email,
      planTier: "free",
      auditCreditsRemaining: 3,
      whiteLabelEnabled: false,
      agencyName: args.agencyName,
      agencyLogoUrl: args.agencyLogoUrl,
      agencyAccentColor: args.agencyAccentColor ?? "#0F766E",
      agencyFooterCta: args.agencyFooterCta,
      byoContextDevEnabled: args.byoContextDevEnabled ?? false,
      createdAt: now,
      updatedAt: now,
    });
  },
});
