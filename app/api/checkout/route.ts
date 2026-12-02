import {
  catalogItem,
  parsePlan,
  paymentLinkFor,
  priceIdFor,
  stripeEnabled,
  type BillingInterval,
  type CatalogItem,
} from "@/lib/billing";
import { getStripe, originFromRequest } from "@/lib/stripe";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    enabled: stripeEnabled(),
    hasSecret: Boolean(process.env.STRIPE_SECRET_KEY),
    hasLinks: Boolean(
      process.env.NEXT_PUBLIC_STRIPE_LINK_KIT ||
      process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_MONTH ||
      process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_YEAR,
    ),
  });
}

/**
 * A configured Price id is used only if it charges exactly what the catalog (and therefore every
 * page) says. Otherwise fall back to inline price_data, so a price change in lib/billing.ts can
 * never be silently overridden by a stale STRIPE_PRICE_* env var.
 */
async function lineItemFor(
  stripe: Stripe,
  item: CatalogItem,
  priceId: string,
): Promise<Stripe.Checkout.SessionCreateParams.LineItem> {
  if (priceId) {
    try {
      const p = await stripe.prices.retrieve(priceId);
      const recurring = p.recurring?.interval ?? null;
      const wantRecurring = item.mode === "subscription" ? item.interval : null;
      if (
        p.active &&
        p.unit_amount === item.amount &&
        p.currency === "usd" &&
        recurring === wantRecurring
      ) {
        return { price: p.id, quantity: 1 };
      }
      console.warn(
        `checkout: ${priceId} is ${p.unit_amount} ${p.currency} (${recurring}); catalog says ${item.amount}. Using inline price.`,
      );
    } catch (err) {
      console.warn(
        `checkout: could not load ${priceId}, using inline price`,
        (err as Error).message,
      );
    }
  }
  return {
    quantity: 1,
    price_data: {
      currency: "usd",
      unit_amount: item.amount,
      product_data: { name: item.label, description: item.description },
      ...(item.mode === "subscription"
        ? { recurring: { interval: item.interval } }
        : {}),
    },
  };
}

/** Setup is a human service: ask the two facts the onboarding call needs, and a phone number. */
const SETUP_FIELDS: Stripe.Checkout.SessionCreateParams.CustomField[] = [
  {
    key: "fromstate",
    label: { type: "custom", custom: "State you are leaving" },
    type: "text",
    text: { maximum_length: 40 },
  },
  {
    key: "tostate",
    label: { type: "custom", custom: "Moving your domicile to" },
    type: "dropdown",
    dropdown: {
      options: [
        { label: "Florida", value: "FL" },
        { label: "Texas", value: "TX" },
        { label: "South Dakota", value: "SD" },
        { label: "Not sure yet", value: "undecided" },
      ],
    },
  },
];

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    plan?: string;
    interval?: BillingInterval;
    email?: string;
    userId?: string;
  };
  const plan = parsePlan(body.plan);
  const interval: BillingInterval = body.interval === "year" ? "year" : "month";
  const email = (body.email || "").trim();
  const userId = (body.userId || "").trim();
  const item = catalogItem(plan, interval);
  const origin = originFromRequest(request);
  const success = `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancel = `${origin}/pricing?canceled=1`;

  const stripe = getStripe();
  if (stripe) {
    const metadata = { plan, interval: item.interval, userId, email };
    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: item.mode,
        line_items: [
          await lineItemFor(stripe, item, priceIdFor(plan, interval)),
        ],
        success_url: success,
        cancel_url: cancel,
        customer_email: email || undefined,
        client_reference_id: userId || undefined,
        metadata,
        // Copied onto the subscription so renewal/cancel webhooks can find the purchase on their own.
        ...(item.mode === "subscription"
          ? { subscription_data: { metadata } }
          : {}),
        // One-time buys: a Customer makes the Stripe dashboard (and later Shield upsells) useful.
        ...(item.mode === "payment"
          ? { customer_creation: "always" as const }
          : {}),
        ...(plan === "setup"
          ? {
              custom_fields: SETUP_FIELDS,
              phone_number_collection: { enabled: true },
              payment_intent_data: { metadata },
            }
          : {}),
        allow_promotion_codes: true,
        billing_address_collection: "auto",
      });
    } catch (err) {
      console.error("checkout create", plan, interval, err);
      return NextResponse.json(
        {
          error:
            "Stripe couldn't start checkout. Please try again in a minute.",
        },
        { status: 502 },
      );
    }
    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 },
      );
    }
    return NextResponse.json({ url: session.url, id: session.id });
  }

  const link = paymentLinkFor(plan, interval);
  if (link) {
    const url = new URL(link);
    if (email) url.searchParams.set("prefilled_email", email);
    if (userId) url.searchParams.set("client_reference_id", userId);
    return NextResponse.json({ url: url.toString(), mode: "payment_link" });
  }

  return NextResponse.json(
    {
      error:
        "Stripe is not configured. Add STRIPE_SECRET_KEY (or NEXT_PUBLIC_STRIPE_LINK_KIT / SHIELD) on Render.",
    },
    { status: 501 },
  );
}
