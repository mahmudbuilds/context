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
        <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
          Simple one-time passes.
        </h2>
        <p className="mt-3 text-[16px] leading-relaxed text-zinc-400">
          Run unlimited free checks anytime. Pay once only when you want to unlock code exports
          and branded client reports.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan, index) => {
          const isLoading = loadingTier === plan.tier;
          return (
            <motion.div
              key={plan.tier}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: EASE_OUT_EXPO }}
              className={`flex flex-col justify-between rounded-2xl p-7 transition-all duration-200 ${
                plan.featured
                  ? "border border-[#FF6B2C]/45 bg-[#19171B] shadow-[inset_0_1px_0_rgba(255,107,44,0.18),0_20px_50px_rgba(0,0,0,0.38)]"
                  : "surface-card hover:border-white/[0.15]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-white">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="rounded-full bg-[#FF6B2C]/15 px-2.5 py-0.5 text-[12px] font-medium text-[#FF8F5C] ring-1 ring-[#FF6B2C]/30">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="tabular-nums text-[42px] font-semibold leading-none tracking-[-0.03em] text-white">
                    {plan.price}
                  </span>
                  <span className="text-[13px] text-zinc-400">{plan.cadence}</span>
                </div>

                <p className="mt-3.5 text-[14px] leading-relaxed text-zinc-400">
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-white/[0.07] pt-6">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[14px] text-zinc-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(plan.tier)}
                disabled={loadingTier !== null}
                className={`mt-8 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-[14px] font-semibold transition-all duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 ${
                  plan.featured
                    ? "bg-[#FF6B2C] text-[#0C0C0E] hover:bg-[#FF7E47]"
                    : "bg-[#F4F4F5] text-[#0C0C0E] hover:bg-white"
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
