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
      "For store owners and SaaS teams fixing a single site with ready-to-paste code.",
    features: [
      "Full browser vs. AI crawler diff report",
      "Shopify Dawn 'Sold out' Liquid patch",
      "Clean robots.txt and /llms.txt files",
      "Product & Offer JSON-LD schema",
      "3 verification re-scans after deploy",
    ],
  },
  {
    tier: "agency_249",
    name: "Agency 25-Pack",
    price: "$249",
    cadence: "one-time",
    badge: "Most popular",
    featured: true,
    description:
      "For Shopify and technical SEO agencies delivering branded client audits and fix kits.",
    features: [
      "25 white-label client PDF reports",
      "Custom agency name, accent color, and CTA",
      "Personalized outreach email per prospect",
      "5-file .zip fix kit for every audit",
      "Bring your own Context.dev API key",
    ],
  },
  {
    tier: "unlimited_499",
    name: "Q1 Unlimited Pass",
    price: "$499",
    cadence: "one-time pass",
    description:
      "For outbound agencies and Shopify Plus teams auditing prospect lists daily.",
    features: [
      "Unlimited white-label PDFs and .zip kits",
      "Batch scan up to 10 URLs at once",
      "Live AI pricing verification checks",
      "Updated templates as crawler rules evolve",
      "No recurring monthly charges",
    ],
  },
];

export function PricingSection({
  onSelectTier,
  loadingTier,
  compact = false,
}: {
  onSelectTier: (tier: CheckoutTier) => void;
  loadingTier: CheckoutTier | null;
  compact?: boolean;
}) {
  return (
    <section id="pricing" className={`scroll-mt-20 ${compact ? "py-1" : "py-2"}`}>
      <div className={compact ? "max-w-xl" : "max-w-2xl"}>
        <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-[#0F172A] sm:text-[36px]">
          One-time passes, zero monthly lock-in.
        </h2>
        <p className="mt-3 text-[15.5px] leading-[1.6] text-[#475569]">
          Run unlimited free site checks anytime. Pay once only when you want to export generated
          code bundles and branded client PDFs.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isLoading = loadingTier === plan.tier;
          const isFeatured = Boolean(plan.featured);

          return (
            <div
              key={plan.tier}
              className={`relative flex flex-col justify-between rounded-xl bg-white p-6 sm:p-7 transition-colors ${
                isFeatured
                  ? "border-2 border-[#2563EB] shadow-[0_14px_36px_-14px_rgba(37,99,235,0.22)]"
                  : "border border-[#E2E8F0] hover:border-[#CBD5E1]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#0F172A]">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="rounded-md bg-[#EFF6FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="tabular-nums text-[40px] font-bold leading-none tracking-[-0.035em] text-[#0F172A]">
                    {plan.price}
                  </span>
                  <span className="text-[13px] font-medium text-[#64748B]">{plan.cadence}</span>
                </div>

                <p className="mt-3.5 text-[14px] leading-[1.55] text-[#475569]">
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-6">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-[#334155]"
                    >
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isFeatured ? "text-[#2563EB]" : "text-[#059669]"
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(plan.tier)}
                disabled={loadingTier !== null}
                className={`mt-7 inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-4 py-2.5 text-[14px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  isFeatured
                    ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                    : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
                }`}
              >
                {isLoading ? "Opening checkout..." : `Buy ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
