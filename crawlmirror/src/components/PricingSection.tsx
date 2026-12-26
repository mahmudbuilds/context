"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { EASE_OUT_EXPO } from "./ScrollReveal";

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
      "For store owners and SaaS teams fixing a single site with ready-to-paste patches.",
    features: [
      "Full browser vs. AI bot diff report",
      "Shopify Dawn 'Sold out' Liquid fix",
      "Clean robots.txt and /llms.txt files",
      "Product & offer JSON-LD schema",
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
      "For Shopify and SEO agencies sending branded client teardowns and fix bundles.",
    features: [
      "25 white-label client PDF reports",
      "Custom agency name, color, and CTA",
      "Personalized outreach email per site",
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
      "Zero recurring monthly charges",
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
    <section id="pricing" className={`scroll-mt-24 ${compact ? "py-2" : "py-4"}`}>
      <div className={compact ? "max-w-xl" : "mx-auto max-w-2xl text-center"}>
        <h2 className="text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
          Simple one-time{" "}
          <span className="font-editorial font-normal italic">passes.</span>
        </h2>
        <p className="mt-3.5 text-[16px] leading-[1.6] text-[#57534E]">
          Run unlimited free checks anytime. Pay once only when you want to unlock code exports
          and branded client reports.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PLANS.map((plan, index) => {
          const isLoading = loadingTier === plan.tier;
          const isFeatured = Boolean(plan.featured);

          return (
            <motion.div
              key={plan.tier}
              initial={{ opacity: 0.92, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.44, delay: index * 0.06, ease: EASE_OUT_EXPO }}
              className={`relative flex flex-col justify-between rounded-2xl p-7 transition-all duration-200 ${
                isFeatured
                  ? "surface-ink shadow-[0_24px_56px_rgba(17,17,17,0.18)]"
                  : "surface-card hover:border-[#C9C7C2]"
              }`}
            >
              {isFeatured && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-7 h-[2px] w-10 bg-[#0055FF]"
                />
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`text-[17px] font-semibold tracking-[-0.015em] ${
                      isFeatured ? "text-white" : "text-[#111111]"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="rounded-full bg-white/[0.12] px-2.5 py-0.5 font-code text-[11px] font-medium text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2.5">
                  <span
                    className={`tabular-nums text-[44px] font-semibold leading-none tracking-[-0.035em] ${
                      isFeatured ? "text-white" : "text-[#111111]"
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`font-code text-[12px] ${
                      isFeatured ? "text-[#A39E98]" : "text-[#78736F]"
                    }`}
                  >
                    {plan.cadence}
                  </span>
                </div>

                <p
                  className={`mt-4 text-[14px] leading-[1.6] ${
                    isFeatured ? "text-[#D6D3CE]" : "text-[#57534E]"
                  }`}
                >
                  {plan.description}
                </p>

                <ul
                  className={`mt-6 space-y-3 border-t pt-6 ${
                    isFeatured ? "border-white/[0.12]" : "border-[#EBEAE7]"
                  }`}
                >
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className={`flex items-start gap-2.5 text-[14px] leading-[1.45] ${
                        isFeatured ? "text-[#F2F1EE]" : "text-[#292524]"
                      }`}
                    >
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isFeatured ? "text-[#4ADE80]" : "text-[#14832B]"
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
                className={`mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-medium transition-all duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 ${
                  isFeatured
                    ? "bg-white text-[#111111] hover:bg-[#F2EFE9]"
                    : "bg-[#111111] text-white hover:bg-[#292524]"
                }`}
              >
                {isLoading ? "Opening checkout..." : `Get ${plan.name}`}
                {!isLoading && <ArrowRight className="h-4 w-4" />}
              </button>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
