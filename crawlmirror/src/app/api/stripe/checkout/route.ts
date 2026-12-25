import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";

const checkoutSchema = z.object({
  tier: z.enum(["founder_79", "agency_249", "unlimited_499"]),
  scanSlug: z.string().optional(),
  domain: z.string().optional(),
  email: z.string().email().optional(),
  userId: z.string().optional(),
});

const TIER_CATALOG = {
  founder_79: {
    name: "CrawlMirror Founder Fix Kit (One-Time)",
    description:
      "Full AI-crawler teardown + copy-paste Shopify Liquid, robots.txt, llms.txt & JSON-LD patch bundle (3 domain re-scans).",
    amountCents: 7900,
    envPriceKey: "STRIPE_PRICE_FOUNDER_79",
  },
  agency_249: {
    name: "CrawlMirror Agency 25-Pack (One-Time)",
    description:
      "25 white-label client PDF audit reports + Smoking-Gun cold outreach templates + BYO Context.dev API key mode.",
    amountCents: 24900,
    envPriceKey: "STRIPE_PRICE_AGENCY_249",
  },
  unlimited_499: {
    name: "CrawlMirror Q1 Agency Unlimited Pass (One-Time)",
    description:
      "Unlimited white-label client audits & patch kits through Q1 + batch domain prospecting + custom branding.",
    amountCents: 49900,
    envPriceKey: "STRIPE_PRICE_UNLIMITED_499",
  },
} as const;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout tier selection." },
        { status: 400 }
      );
    }

    const { tier, scanSlug, domain, email, userId } = parsed.data;
    const item = TIER_CATALOG[tier];
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

    if (!secretKey) {
      return NextResponse.json(
        {
          demoMode: true,
          tier,
          amountCents: item.amountCents,
          message:
            "Stripe is not configured in this local environment yet. Set STRIPE_SECRET_KEY in .env.local for live payments, or use Demo Unlock to preview the full Fix Kit.",
        },
        { status: 200 }
      );
    }

    const stripe = new Stripe(secretKey);
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    const configuredPriceId = process.env[item.envPriceKey]?.trim();
    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
      ? { price: configuredPriceId, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: item.amountCents,
            product_data: {
              name: item.name,
              description: domain ? `${item.description} Target: ${domain}` : item.description,
            },
          },
        };

    const successParams = new URLSearchParams({
      unlocked: "1",
      tier,
      ...(scanSlug ? { slug: scanSlug } : {}),
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [lineItem],
      customer_email: email,
      allow_promotion_codes: true,
      success_url: `${appUrl}/?${successParams.toString()}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?checkout=canceled`,
      metadata: {
        productTier: tier,
        scanSlug: scanSlug ?? "",
        domain: domain ?? "",
        userId: userId ?? "",
      },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to initialize checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
