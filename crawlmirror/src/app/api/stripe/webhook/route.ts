import { NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook environment variables are not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = new Stripe(secretKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Signature verification failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const productTier = (session.metadata?.productTier || "founder_79") as
      | "founder_79"
      | "agency_249"
      | "unlimited_499";
    const scanSlug = session.metadata?.scanSlug || undefined;
    const userId = session.metadata?.userId || undefined;
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();

    if (convexUrl) {
      const convex = new ConvexHttpClient(convexUrl);
      await convex.mutation(api.purchases.recordStripePurchase, {
        userId,
        email: session.customer_details?.email ?? session.customer_email ?? undefined,
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : undefined,
        productTier,
        amountCents: session.amount_total ?? 7900,
        currency: session.currency ?? "usd",
        scanSlug,
      });
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
