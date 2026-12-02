/**
 * What a buyer can check out. `setup` is the done-with-you offer: it unlocks the same product as
 * the kit (see `productOf`) and adds a human onboarding call that is fulfilled outside the app.
 */
export type PayablePlan = "kit" | "setup" | "shield";
export type BillingInterval = "month" | "year";

// ─── Prices: the ONLY place a price is written. Every page reads these. ─────────────────────────
export const KIT_CENTS = 14900;
export const SETUP_CENTS = 39900;
export const SHIELD_MONTH_CENTS = 2900;
export const SHIELD_YEAR_CENTS = 24900;

/** 14900 → "$149", 2950 → "$29.50". */
export function usd(cents: number) {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

/** Display strings for copy, so marketing pages never hardcode a number. */
export const PRICE = {
  kit: usd(KIT_CENTS),
  setup: usd(SETUP_CENTS),
  shieldMonth: usd(SHIELD_MONTH_CENTS),
  shieldYear: usd(SHIELD_YEAR_CENTS),
  /** Whole months saved by paying yearly, for "N months free" copy. */
  shieldYearMonthsFree: Math.floor(12 - SHIELD_YEAR_CENTS / SHIELD_MONTH_CENTS),
} as const;

export const ENTITLEMENT_KEY = "nomadshield:entitlement";

/** The entitlement product a checkout unlocks (what `profiles.plan` / `purchases.product` hold). */
export function productOf(plan: PayablePlan): "kit" | "shield" {
  return plan === "shield" ? "shield" : "kit";
}

export function parsePlan(v: unknown): PayablePlan {
  return v === "shield" || v === "setup" ? v : "kit";
}

/**
 * A verified Stripe Checkout Session remembered on this device.
 * Cloud mode: only a *pending claim* — sent to /api/billing/sync on the next sign-in, never trusted
 * as a plan. Local demo mode (no Supabase): applied directly, since there is no server.
 */
export type Entitlement = {
  sessionId: string;
  plan: PayablePlan;
  interval: BillingInterval;
  email: string;
  verifiedAt: string;
};

export type CatalogItem = {
  plan: PayablePlan;
  interval: BillingInterval;
  mode: "payment" | "subscription";
  amount: number;
  label: string;
  description: string;
  button: string;
};

export function catalogItem(plan: PayablePlan, interval: BillingInterval = "month"): CatalogItem {
  if (plan === "kit") {
    return {
      plan,
      interval: "month",
      mode: "payment",
      amount: KIT_CENTS,
      label: "NomadShield Migration Kit",
      description: "One-time 6-step domicile playbook for one target state, form packets, and letter generator.",
      button: `Pay ${PRICE.kit} — Migration Kit`,
    };
  }
  if (plan === "setup") {
    return {
      plan,
      interval: "month",
      mode: "payment",
      amount: SETUP_CENTS,
      label: "NomadShield Done-With-You Setup",
      description:
        "Everything in the Migration Kit, plus a 60-minute onboarding call, a completeness review of your packet before you sign, and email help until your new license is issued.",
      button: `Pay ${PRICE.setup} — Done-With-You Setup`,
    };
  }
  const yearly = interval === "year";
  return {
    plan,
    interval,
    mode: "subscription",
    amount: yearly ? SHIELD_YEAR_CENTS : SHIELD_MONTH_CENTS,
    label: "NomadShield Audit Shield",
    description: yearly
      ? "Annual 183-day presence log, evidence vault, and defense PDF."
      : "Monthly 183-day presence log, evidence vault, and defense PDF.",
    button: yearly ? `Pay ${PRICE.shieldYear}/yr — Audit Shield` : `Pay ${PRICE.shieldMonth}/mo — Audit Shield`,
  };
}

export function stripeEnabled() {
  return Boolean(
    process.env.STRIPE_SECRET_KEY ||
      process.env.NEXT_PUBLIC_STRIPE_LINK_KIT ||
      process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_MONTH ||
      process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_YEAR,
  );
}

export function paymentLinkFor(plan: PayablePlan, interval: BillingInterval) {
  if (plan === "kit") return process.env.NEXT_PUBLIC_STRIPE_LINK_KIT || "";
  if (plan === "setup") return process.env.NEXT_PUBLIC_STRIPE_LINK_SETUP || "";
  if (interval === "year") return process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_YEAR || "";
  return process.env.NEXT_PUBLIC_STRIPE_LINK_SHIELD_MONTH || "";
}

/**
 * Optional pre-made Stripe Price ids. /api/checkout only uses one when its amount matches the
 * catalog above, so a stale env var can never charge a different price than the page shows.
 */
export function priceIdFor(plan: PayablePlan, interval: BillingInterval) {
  if (plan === "kit") return process.env.STRIPE_PRICE_KIT || "";
  if (plan === "setup") return process.env.STRIPE_PRICE_SETUP || "";
  if (interval === "year") return process.env.STRIPE_PRICE_SHIELD_YEAR || "";
  return process.env.STRIPE_PRICE_SHIELD_MONTH || "";
}

/** Where a Setup buyer books their call. Unset → the success page says we'll email them. */
export const SETUP_BOOKING_URL = process.env.NEXT_PUBLIC_SETUP_BOOKING_URL || "";

export function saveEntitlement(e: Entitlement) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify(e));
}

export function loadEntitlement(): Entitlement | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ENTITLEMENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Entitlement;
  } catch {
    return null;
  }
}

export function clearEntitlement() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ENTITLEMENT_KEY);
  } catch {
    /* storage blocked */
  }
}
