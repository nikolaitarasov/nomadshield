import { MarketingShell } from "@/components/marketing";
import { DisclaimerNote } from "@/components/ui";
import { PRICE } from "@/lib/billing";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Pricing — ${PRICE.kit} kit, ${PRICE.setup} done-with-you setup, ${PRICE.shieldMonth}/mo Shield`,
  description: `NomadShield pricing: free calculator, ${PRICE.kit} one-time Migration Kit, ${PRICE.setup} Done-With-You Setup with a 60-minute call and packet review, and ${PRICE.shieldMonth}/mo or ${PRICE.shieldYear}/yr Audit Shield. Keep the mailbox you already have.`,
  alternates: { canonical: "/pricing" },
};

type Tier = {
  name: string;
  price: string;
  extra: string;
  tag?: string;
  points: string[];
  cta: { href: string; label: string };
  featured: boolean;
};

const TIERS: Tier[] = [
  {
    name: "Free",
    price: "$0",
    extra: "",
    points: ["Interactive savings & audit-risk calculator", "Tax Blueprint saved on-device / email capture", "Public playbook overview"],
    cta: { href: "/#calculator", label: "Run the calculator" },
    featured: false,
  },
  {
    name: "Migration Kit",
    price: PRICE.kit,
    extra: "one-time, one target state",
    points: [
      "Full 6-step engine (FL, TX, or SD)",
      "Ready-to-sign packets + county clerk links",
      "Severing-ties letter generator",
      "BYO mailbox connect (preview) or manual address",
      "Mail stays with your existing provider",
    ],
    cta: { href: "/checkout/start?plan=kit", label: `Start migration — ${PRICE.kit}` },
    featured: false,
  },
  {
    name: "Done-With-You Setup",
    price: PRICE.setup,
    extra: "one-time",
    tag: "Best for a first move",
    points: [
      "Everything in the Migration Kit",
      "60-minute call: we map your move step by step",
      "Packet review before you sign (completeness check)",
      "Email help until your new license is issued",
      "CPA referral if your facts are complex",
    ],
    cta: { href: "/checkout/start?plan=setup", label: `Get set up — ${PRICE.setup}` },
    featured: true,
  },
  {
    name: "Audit Shield",
    price: PRICE.shieldMonth,
    extra: `/mo or ${PRICE.shieldYear}/yr`,
    points: [
      "183-day presence calendar (3 buckets)",
      "Second watch state",
      "Evidence vault (5 GB)",
      "1-click audit defense PDF",
      "Works with any mailbox or domicile service",
    ],
    cta: { href: "/checkout/start?plan=shield", label: "Add Audit Shield" },
    featured: false,
  },
];

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>;
}) {
  const { canceled } = await searchParams;
  return (
    <MarketingShell>
      <div className="mx-auto max-w-6xl px-4 py-16">
        {canceled && (
          <p className="mb-6 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
            Checkout was canceled. No charge was made.
          </p>
        )}
        <p className="text-[11px] font-medium uppercase tracking-wider text-accent">Pricing</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Do it yourself, or do it with us.</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Moving your domicile is usually worth thousands a year in state income tax. Pay once for the playbook, add a
          human if you want one, and keep the proof with Audit Shield. Keep the mailbox you already have.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={`surface flex flex-col p-6 ${t.featured ? "border-accent/40 ring-1 ring-accent/25" : ""}`}
              data-tier={t.name}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted">{t.name}</p>
                {t.tag && (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-accent">
                    {t.tag}
                  </span>
                )}
              </div>
              <p className="mt-1 text-4xl font-semibold">
                {t.price} <span className="text-sm font-normal text-muted">{t.extra}</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-muted">
                {t.points.map((p) => (
                  <li key={p}>— {p}</li>
                ))}
              </ul>
              <Link
                href={t.cta.href}
                className={`mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium ${
                  t.featured ? "bg-accent text-accent-fg" : "border border-border hover:bg-muted-bg"
                }`}
              >
                {t.cta.label}
              </Link>
            </div>
          ))}
        </div>

        <div className="surface mt-8 p-6">
          <h2 className="font-semibold">What the setup call is, and isn&apos;t</h2>
          <p className="mt-2 text-sm text-muted">
            It is a working session on your move: the order of steps, which documents to bring, and a check that your
            packet is complete before you sign. It is not tax or legal advice. If your facts are messy (part-year
            income, equity, a house you still own), we&apos;ll point you to a CPA.
          </p>
        </div>
        <DisclaimerNote className="mt-8" />
      </div>
    </MarketingShell>
  );
}
