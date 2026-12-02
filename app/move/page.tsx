import { MarketingShell } from "@/components/marketing";
import { DisclaimerNote } from "@/components/ui";
import { MOVE_PAIRS, SOURCE_STATES, TARGETS } from "@/lib/moves";
import { getState } from "@/lib/states";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Domicile move guides: leaving CA, NY, NJ, IL, MN, MA for FL, TX, SD",
  description:
    "State-by-state guides for changing your domicile from a high-tax state to Florida, Texas, or South Dakota: how your old state decides you still live there, what to file, and the six steps to establish the new one.",
  alternates: { canonical: "/move" },
};

export default function MoveIndexPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-4xl px-4 py-14">
        <p className="text-[11px] font-medium uppercase tracking-wider text-accent">Move guides</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Where are you leaving, and where are you going?</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Every state you leave has its own residency test, and every state you join has its own paperwork. Pick your
          route for the rules that apply to you, with links to each state&apos;s own guidance.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {SOURCE_STATES.map((s) => {
            const st = getState(s.abbr)!;
            return (
              <div key={s.abbr} className="surface p-5">
                <h2 className="font-semibold">Leaving {st.name}</h2>
                <p className="mt-1 text-xs text-muted">
                  {st.flat ? `Flat ${st.topRate}%` : `Top rate ${st.topRate}%`} state income tax
                </p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {MOVE_PAIRS.filter((m) => m.from.abbr === s.abbr).map((m) => (
                    <li key={m.slug}>
                      <Link href={`/move/${m.slug}`} className="text-accent hover:underline">
                        {st.name} to {m.toName} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-sm text-muted">
          Not sure which destination fits?{" "}
          {TARGETS.map((t, i) => (
            <span key={t.abbr}>
              <Link href={`/playbooks/${t.playbookSlug}`} className="text-accent hover:underline">
                {getState(t.abbr)!.name}
              </Link>
              {i < TARGETS.length - 1 ? " · " : ""}
            </span>
          ))}{" "}
          playbooks show every step.
        </p>
        <DisclaimerNote className="mt-10" />
      </div>
    </MarketingShell>
  );
}
