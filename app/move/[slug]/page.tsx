import { JsonLd } from "@/components/json-ld";
import { MarketingShell } from "@/components/marketing";
import { DisclaimerNote } from "@/components/ui";
import { PRICE } from "@/lib/billing";
import { POSTS } from "@/lib/blog";
import { calculatorHref, getMovePair, MOVE_PAIRS, type MovePair } from "@/lib/moves";
import { getPlaybook } from "@/lib/playbooks";
import { siteUrl } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return MOVE_PAIRS.map((p) => ({ slug: p.slug }));
}

function rateLine(p: MovePair) {
  return p.fromFlat ? `a flat ${p.fromTopRate}%` : `up to ${p.fromTopRate}%`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getMovePair(slug);
  if (!p) return { title: "Move guide" };
  return {
    title: `${p.fromName} to ${p.toName} domicile: residency rules and 6 steps`,
    description: `How ${p.fromName} decides you still live there, what to file the year you leave, and the 6 steps to establish ${p.toName} domicile. ${p.fromName} taxes income at ${rateLine(p)}; ${p.toName} has no state income tax.`,
    alternates: { canonical: `/move/${p.slug}` },
  };
}

function faqs(p: MovePair) {
  return [
    {
      q: `Do I still owe ${p.fromName} tax after I move to ${p.toName}?`,
      a: `For income earned after your domicile changes, generally only on ${p.fromName}-source income (for example ${p.fromName} real estate or work physically done there). The year you move, you file a part-year return: ${p.from.moveYearReturn}`,
    },
    {
      q: `How many days can I spend in ${p.fromName} after moving?`,
      a: `${p.from.dayRule} Day counts are only one factor, so keep a day-by-day log either way.`,
    },
    {
      q: `Is a ${p.toName} mailbox enough to change my domicile?`,
      a: `No. An address is step one of six. ${p.fromName} looks at where your life is: presence, driver's license, voter registration, and the ties you keep or cut. ${p.to.fit}`,
    },
    {
      q: `What will ${p.fromName} ask for if it audits my move?`,
      a: p.from.evidenceFocus,
    },
  ];
}

export default async function MovePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getMovePair(slug);
  if (!p) notFound();
  const playbook = getPlaybook(p.to.abbr);
  const qa = faqs(p);
  const sameSource = MOVE_PAIRS.filter((m) => m.from.abbr === p.from.abbr && m.slug !== p.slug);
  const sameTarget = MOVE_PAIRS.filter((m) => m.to.abbr === p.to.abbr && m.slug !== p.slug);
  const posts = POSTS.filter((post) => {
    const s = post.slug;
    return s.includes(p.to.slug) || s.startsWith("183-day");
  }).slice(0, 2);
  const url = `${siteUrl()}/move/${p.slug}`;

  return (
    <MarketingShell>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Move guides", item: `${siteUrl()}/move` },
              { "@type": "ListItem", position: 2, name: `${p.fromName} to ${p.toName}`, item: url },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: qa.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 py-14" data-move={p.slug}>
        <p className="text-xs text-muted">
          <Link href="/move" className="hover:text-foreground">
            Move guides
          </Link>{" "}
          · {p.fromName} → {p.toName}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">
          Moving your domicile from {p.fromName} to {p.toName}
        </h1>
        <p className="mt-4 text-lg text-muted">
          {p.fromName} taxes income at {rateLine(p)}. {p.toName} has no state income tax on wages. The savings are real
          only if {p.fromName} agrees you left, which is decided by your facts, not your mailing address.
        </p>
        {p.fromNote && <p className="mt-2 text-sm text-muted">{p.fromNote}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={calculatorHref(p)}
            className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg hover:bg-accent-hover"
          >
            Estimate my {p.fromName} → {p.toName} savings
          </Link>
          <Link
            href={`/playbooks/${p.to.playbookSlug}`}
            className="inline-flex h-11 items-center rounded-lg border border-border px-4 text-sm hover:bg-muted-bg"
          >
            See the {p.toName} playbook
          </Link>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">How {p.fromName} decides you still live there</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {p.from.residencyTest.map((t) => (
              <li key={t}>— {t}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">
            Source:{" "}
            {p.from.sources.map((s, i) => (
              <span key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                  {s.label}
                </a>
                {i < p.from.sources.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">What keeps people taxed after they leave {p.fromName}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {p.from.watchOuts.map((t) => (
              <li key={t}>— {t}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            <span className="font-medium text-foreground">The year you move:</span> {p.from.moveYearReturn}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Establishing {p.toName}: the six steps</h2>
          <p className="mt-2 text-sm text-muted">{p.to.fit}</p>
          {playbook.warnings.map((w) => (
            <p key={w} className="mt-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
              {w}
            </p>
          ))}
          <ol className="mt-6 space-y-3">
            {playbook.steps.map((step) => (
              <li key={step.key} className="surface p-4">
                <p className="font-mono text-xs text-accent">Step {step.number}</p>
                <h3 className="mt-1 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted">{step.summary}</p>
              </li>
            ))}
          </ol>
          <Link href={`/playbooks/${p.to.playbookSlug}`} className="mt-4 inline-flex text-sm text-accent hover:underline">
            Every checklist item in the {p.toName} playbook →
          </Link>
        </section>

        <section className="surface mt-10 p-6">
          <h2 className="text-xl font-semibold">What a {p.fromName} auditor will want to see</h2>
          <p className="mt-2 text-sm text-muted">{p.from.evidenceFocus}</p>
          <p className="mt-3 text-sm text-muted">
            Audit Shield keeps that file as you go: a 183-day presence calendar with {p.fromName} as a watch state, an
            evidence vault for receipts and leases, and a one-click defense PDF. {PRICE.shieldMonth}/mo or{" "}
            {PRICE.shieldYear}/yr.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Questions people ask about this move</h2>
          <dl className="mt-4 space-y-5">
            {qa.map((f) => (
              <div key={f.q}>
                <dt className="font-medium">{f.q}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          <div className="surface p-5">
            <p className="text-sm text-muted">Do it yourself</p>
            <p className="mt-1 text-2xl font-semibold">
              {PRICE.kit} <span className="text-sm font-normal text-muted">one-time</span>
            </p>
            <p className="mt-2 text-sm text-muted">The {p.toName} playbook, packets, and severing-ties letters for {p.fromName}.</p>
            <Link
              href="/checkout/start?plan=kit"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-border text-sm font-medium hover:bg-muted-bg"
            >
              Start migration — {PRICE.kit}
            </Link>
          </div>
          <div className="surface border-accent/40 p-5 ring-1 ring-accent/25">
            <p className="text-sm text-accent">Do it with us</p>
            <p className="mt-1 text-2xl font-semibold">
              {PRICE.setup} <span className="text-sm font-normal text-muted">one-time</span>
            </p>
            <p className="mt-2 text-sm text-muted">Everything in the kit, plus a 60-minute call and a packet review before you sign.</p>
            <Link
              href="/checkout/start?plan=setup"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg bg-accent text-sm font-medium text-accent-fg hover:bg-accent-hover"
            >
              Get set up — {PRICE.setup}
            </Link>
          </div>
        </section>

        <nav className="mt-12 space-y-3 text-sm" aria-label="Related move guides">
          <p className="text-muted">
            Leaving {p.fromName} for somewhere else:{" "}
            {sameSource.map((m, i) => (
              <span key={m.slug}>
                <Link href={`/move/${m.slug}`} className="text-accent hover:underline">
                  {p.fromName} to {m.toName}
                </Link>
                {i < sameSource.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
          <p className="text-muted">
            Other moves to {p.toName}:{" "}
            {sameTarget.map((m, i) => (
              <span key={m.slug}>
                <Link href={`/move/${m.slug}`} className="text-accent hover:underline">
                  {m.fromName}
                </Link>
                {i < sameTarget.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
          {posts.length > 0 && (
            <p className="text-muted">
              Read next:{" "}
              {posts.map((post, i) => (
                <span key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className="text-accent hover:underline">
                    {post.title}
                  </Link>
                  {i < posts.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          )}
        </nav>

        <p className="mt-10 text-xs text-muted">Rules last reviewed December 2026. Check the linked state sources before you file.</p>
        <DisclaimerNote className="mt-4" />
      </article>
    </MarketingShell>
  );
}
