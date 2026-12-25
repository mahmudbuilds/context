"use client";

import { Check } from "lucide-react";

export type CheckoutTier = "founder_79" | "agency_249" | "unlimited_499";

const PLANS: Array<{
  tier: CheckoutTier;
  name: string;
  price: string;
  cadence: string;
  badge?: string;
  description: string;
  features: string[];
  featured?: boolean;
}> = [
  {
    tier: "founder_79",
    name: "Founder Fix Kit",
    price: "$79",
    cadence: "one-time",
    description:
      "For store owners and SaaS founders who want the exact code fixes and three verification re-scans.",
    features: [
      "Full crawler diff and diagnostic report",
      "Shopify Dawn 'Sold out' Liquid fix",
      "AI-safe robots.txt and generated /llms.txt",
      "Product / Offer / SoftwareApplication JSON-LD",
      "3 domain re-scans after you deploy",
    ],
  },
  {
    tier: "agency_249",
    name: "Agency 25-Pack",
    price: "$249",
    cadence: "one-time",
    badge: "Recommended",
    featured: true,
    description:
      "For Shopify and SEO agencies pitching technical AI-readiness retainers with branded client reports.",
    features: [
      "25 white-label client teardown PDFs",
      "Custom agency name, accent color, and CTA",
      "Personalized outreach email per prospect",
      "5-file .zip fix kit for every audited site",
      "BYO Context.dev API key mode ($0 COGS)",
    ],
  },
  {
    tier: "unlimited_499",
    name: "Q1 Unlimited Pass",
    price: "$499",
    cadence: "one-time Q1 pass",
    description:
      "For outbound GEO agencies and Shopify Plus teams auditing prospect lists every day.",
    features: [
      "Unlimited white-label PDFs and .zip bundles",
      "Batch prospect scanner (10 URLs per run)",
      "Deep Context.dev live AI pricing checks",
      "Updated templates as crawler rules shift",
      "No monthly recurring subscription",
    ],
  },
];

export function PricingSection({
  onSelectTier,
  loadingTier,
}: {
  onSelectTier: (tier: CheckoutTier) => void;
  loadingTier: CheckoutTier | null;
}) {
  return (
    <section id="pricing" className="scroll-mt-20 py-10">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-white sm:text-[42px]">
          One-time fix passes. No recurring subscription.
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-white/64">
          Every pass unlocks copy-paste patches, white-label client exports, and post-deploy
          verification.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isLoading = loadingTier === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`flex flex-col justify-between rounded-lg border p-6 transition-colors ${
                plan.featured
                  ? "border-[#FF6600] bg-[#1F1C1A]"
                  : "border-white/[0.12] bg-[#1D1B19] hover:border-white/[0.22]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-medium text-white">{plan.name}</h3>
                  {plan.badge && (
                    <span className="rounded bg-[#FF6600] px-2 py-0.5 text-xs font-semibold text-[#111010]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-display tabular-nums text-5xl font-medium tracking-[-0.03em] text-white">
                    {plan.price}
                  </span>
                  <span className="text-xs text-white/52">{plan.cadence}</span>
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-white/64">{plan.description}</p>

                <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-[13px] text-white/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#34B37E]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(plan.tier)}
                disabled={loadingTier !== null}
                className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center rounded-md px-4 py-2.5 text-[14px] font-medium transition-colors disabled:opacity-60 ${
                  plan.featured
                    ? "bg-[#FF6600] font-semibold text-[#111010] hover:bg-[#FF791F]"
                    : "bg-[#EAEAE6] text-[#111010] hover:bg-white"
                }`}
              >
                {isLoading ? "Preparing checkout..." : `Buy ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
