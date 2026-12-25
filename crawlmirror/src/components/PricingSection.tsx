"use client";

import { ArrowRight, Check } from "lucide-react";

export type CheckoutTier = "founder_79" | "agency_249" | "unlimited_499";

const PLANS: Array<{
  tier: CheckoutTier;
  index: string;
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
    index: "01",
    name: "Founder Fix Kit",
    price: "$79",
    cadence: "ONE-TIME",
    description:
      "For Shopify merchants and SaaS founders who want the exact copy-paste technical fixes without a $300/mo GEO subscription.",
    features: [
      "Full AI-crawler X-Ray teardown & diff export",
      "Copy-paste Shopify Dawn 'Sold out' Liquid fix",
      "AI-safe robots.txt + auto-generated /llms.txt",
      "Product / Offer / SoftwareApplication JSON-LD",
      "3 domain re-scans to verify after deploying",
    ],
  },
  {
    tier: "agency_249",
    index: "02",
    name: "Agency 25-Pack",
    price: "$249",
    cadence: "ONE-TIME",
    badge: "MOST POPULAR",
    featured: true,
    description:
      "Built for Shopify & SEO agencies closing $2,500–$5,000 AI-readiness retainers using undeniable before/after proof.",
    features: [
      "25 white-label client teardown PDF reports",
      "Custom agency logo, accent color & CTA footer",
      "Smoking-Gun cold outreach email per prospect",
      "Full .zip Fix Kit bundle for every audited client",
      "BYO Context.dev API key mode for $0 COGS scaling",
    ],
  },
  {
    tier: "unlimited_499",
    index: "03",
    name: "Q1 Unlimited Pass",
    price: "$499",
    cadence: "Q1 PASS",
    description:
      "For outbound GEO agencies and Shopify Plus partners running daily batch prospecting across hundreds of domains.",
    features: [
      "Unlimited white-label client PDFs & .zip Fix Kits",
      "Multi-domain Batch Prospecting Console",
      "Deep Context.dev live AI pricing mismatch checks",
      "Priority template updates as AI bots change rules",
      "Zero monthly recurring lock-in",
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
        <div className="font-code text-[11px] uppercase tracking-[0.16em] text-[#FF6600]">
          ONE-TIME FIX PASSES · ZERO SUBSCRIPTION BLOAT
        </div>
        <h2 className="mt-2.5 text-3xl font-normal tracking-[-0.02em] text-white sm:text-4xl">
          Pay once for the exact code fixes. Not $300/mo for vanity dashboards.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-white/64">
          Every pass unlocks deterministic Liquid/HTML patches, white-label client proof, and live
          re-verification after you deploy.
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
                  ? "border-[#FF6600] bg-[#1E1B19] shadow-[0_0_40px_rgba(255,102,0,0.08)]"
                  : "border-[#443F3D]/80 bg-[#1E1B19] hover:border-[#6A6360]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-code text-xs text-[#FF6600]">{plan.index}</span>
                    <h3 className="text-base font-medium text-white">{plan.name}</h3>
                  </div>
                  {plan.badge && (
                    <span className="rounded bg-[#FF6600] px-2 py-0.5 font-code text-[10px] font-semibold uppercase tracking-wider text-[#111010]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="tabular-nums text-4xl font-normal tracking-tight text-white">
                    {plan.price}
                  </span>
                  <span className="font-code text-[11px] uppercase tracking-wider text-white/48">
                    / {plan.cadence}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-white/64">{plan.description}</p>

                <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-white/85">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#66F646]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(plan.tier)}
                disabled={loadingTier !== null}
                className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                  plan.featured
                    ? "bg-[#FF6600] text-[#111010] hover:bg-[#FF7B24]"
                    : "bg-[#EAEAE6] text-[#111010] hover:bg-white"
                }`}
              >
                {isLoading ? "Preparing Stripe Checkout..." : `Get ${plan.name}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
