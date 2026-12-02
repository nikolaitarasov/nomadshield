/**
 * State-pair landing pages (/move/<from>-to-<to>): 6 high-tax source states × 3 target states.
 *
 * Source-state facts are deliberately conservative and each one links to the state's own guidance.
 * When a rule changes, edit it here; every page, the hub, and the sitemap read from this file.
 * Last reviewed: 2026-12-02.
 */
import { PUBLIC_PLAYBOOKS } from "./playbooks";
import { getState } from "./states";
import type { TargetState } from "./types";

export type SourceAbbr = "CA" | "NY" | "NJ" | "IL" | "MN" | "MA";

export type SourceRule = { label: string; href: string };

export type SourceState = {
  abbr: SourceAbbr;
  slug: string;
  /** How the state decides you are still a resident, in plain words. */
  residencyTest: string[];
  /** The day-count part of the test, for the "how many days" FAQ. */
  dayRule: string;
  /** What you file for the year you move. */
  moveYearReturn: string;
  /** Things that keep people taxed after they think they left. */
  watchOuts: string[];
  /** The evidence that state's auditors tend to weigh. */
  evidenceFocus: string;
  sources: SourceRule[];
};

export const SOURCE_STATES: SourceState[] = [
  {
    abbr: "CA",
    slug: "california",
    residencyTest: [
      "You are a California resident if you are in California for other than a temporary or transitory purpose, or if you are domiciled in California and outside it only for a temporary purpose.",
      "Spending more than nine months of a tax year in California creates a presumption that you are a resident.",
      "The Franchise Tax Board weighs your 'closeness of connections': where your home, family, licenses, voter registration, bank accounts, doctors, and professional ties are.",
    ],
    dayRule: "California has no fixed day count that makes you safe. More than nine months in a tax year creates a presumption of residency, and fewer days does not prove you left if your ties still point to California.",
    moveYearReturn: "Form 540NR as a part-year resident for the year you leave.",
    watchOuts: [
      "Income with a California source stays taxable after you leave, such as rent from California property or a gain when you sell it.",
      "Equity compensation can be partly California income when the vesting period included California workdays.",
      "Keeping a California home, a California driver's license, or a California voter registration undercuts the move.",
    ],
    evidenceFocus:
      "Day-by-day location records, the date you got the new driver's license and registered to vote, and proof the California home was sold, leased out, or no longer available to you.",
    sources: [{ label: "FTB Publication 1031: Guidelines for Determining Resident Status", href: "https://www.ftb.ca.gov/forms/misc/1031.html" }],
  },
  {
    abbr: "NY",
    slug: "new-york",
    residencyTest: [
      "Domicile: New York stays your domicile until you clearly establish a new one somewhere else.",
      "Statutory residence: even if you are domiciled elsewhere, you are taxed as a resident if you keep a permanent place of abode in New York for substantially all of the year and spend more than 183 days in the state. Any part of a day counts as a day.",
      "Auditors look at five primary factors: your home, active business involvement, time, items 'near and dear', and family.",
    ],
    dayRule: "If you keep a permanent place of abode in New York, more than 183 days in the state (any part of a day counts) makes you a statutory resident even after your domicile moves. Without an abode, the day count matters less than your domicile facts.",
    moveYearReturn: "Form IT-203 as a part-year resident for the year you leave.",
    watchOuts: [
      "The 'convenience of the employer' rule can keep wages from a New York employer taxable in New York when you work remotely for your own convenience.",
      "New York City has its own resident income tax with its own residency test.",
      "Keeping an apartment you can use year-round keeps the statutory-residence test in play. Count days carefully.",
    ],
    evidenceFocus:
      "A day count that survives a credit-card and phone-record check, where your 'near and dear' items are kept, and what happened to the New York home.",
    sources: [
      { label: "NY Tax Department: nonresident and part-year resident FAQs", href: "https://www.tax.ny.gov/pit/file/nonresident-faqs.htm" },
      { label: "NY Nonresident Audit Guidelines (2021)", href: "https://www.tax.ny.gov/pdf/2021/misc/nonresident-audit-guidelines-2021.pdf" },
    ],
  },
  {
    abbr: "NJ",
    slug: "new-jersey",
    residencyTest: [
      "Domicile: New Jersey is your domicile until you establish a new one.",
      "If New Jersey is not your domicile, you are still a resident if you maintain a permanent home in New Jersey and spend more than 183 days there.",
    ],
    dayRule: "If you keep a permanent home in New Jersey, more than 183 days there makes you a resident even after your domicile moves.",
    moveYearReturn: "Part-year resident filing for the year you leave, plus a nonresident return in later years if you keep New Jersey-source income.",
    watchOuts: [
      "Selling New Jersey real estate as a nonresident requires a GIT/REP form and, in most cases, an estimated income-tax payment at closing.",
      "Wages earned while physically working in New Jersey stay New Jersey income.",
      "A New Jersey home kept available year-round, plus a high day count, can make you a statutory resident.",
    ],
    evidenceFocus: "Day counts, the status of the New Jersey home, and where your license, vehicles, and voter registration are.",
    sources: [
      { label: "NJ Division of Taxation: nonresident sellers of real property", href: "https://nj.gov/treasury/taxation/individuals/nonsellers-property.shtml" },
    ],
  },
  {
    abbr: "IL",
    slug: "illinois",
    residencyTest: [
      "Illinois taxes residents, meaning people in Illinois for other than a temporary or transitory purpose, and people domiciled in Illinois who are away only temporarily.",
      "Claiming an Illinois homestead exemption on property creates a presumption that you are a resident.",
      "If you were an Illinois resident last year, you are presumed to still be one if you spend more days in Illinois than in any other single state. Days in other states are not added together.",
    ],
    dayRule: "Illinois has no fixed safe number. If you were a resident last year, spending more days in Illinois than in any other single state creates a presumption that you still are one.",
    moveYearReturn: "Form IL-1040 with Schedule NR as a part-year resident for the year you leave.",
    watchOuts: [
      "Drop the homestead exemption on any Illinois property you keep.",
      "In the year after you move, make sure your new state, not Illinois, has the most days.",
      "The 4.95% flat rate applies from the first dollar, so moderate incomes save more than a top-rate table suggests.",
    ],
    evidenceFocus: "A day count by state, property-tax exemption status, and your new-state license and voter registration dates.",
    sources: [
      { label: "86 Ill. Adm. Code 100.3020 (residency presumptions)", href: "https://www.ilga.gov/commission/jcar/admincode/086/086001000j30200r.html" },
    ],
  },
  {
    abbr: "MN",
    slug: "minnesota",
    residencyTest: [
      "Domicile: Minnesota stays your domicile until you establish a new one.",
      "Statutory residence: if you are domiciled elsewhere but keep a place of abode in Minnesota and spend more than half the year there, you are a resident. Being in Minnesota at any time during a day counts as a day.",
      "Minnesota's rules list many domicile factors that the Department of Revenue weighs together.",
    ],
    dayRule: "If you keep a place of abode in Minnesota, being there more than half the year makes you a resident. Any part of a day counts.",
    moveYearReturn: "Form M1 with Schedule M1NR as a part-year resident for the year you leave.",
    watchOuts: [
      "Snowbird patterns get reviewed: a Minnesota home plus a high summer day count is the classic audit profile.",
      "Keeping Minnesota doctors, clubs, and a Minnesota vehicle registration all point back to Minnesota.",
      "Income from Minnesota sources, such as a Minnesota business or rental, stays taxable.",
    ],
    evidenceFocus: "Days in Minnesota, what the Minnesota home is used for, and the domicile factors in Minnesota Rules 8001.0300.",
    sources: [
      { label: "Minnesota Rules 8001.0300 (residency and domicile)", href: "https://www.revisor.mn.gov/rules/8001.0300/" },
    ],
  },
  {
    abbr: "MA",
    slug: "massachusetts",
    residencyTest: [
      "Domicile: Massachusetts stays your domicile until you establish a new one.",
      "Statutory residence: if you are domiciled elsewhere but maintain a permanent place of abode in Massachusetts and spend more than 183 days there, you are a resident.",
    ],
    dayRule: "If you keep a permanent place of abode in Massachusetts, more than 183 days there makes you a resident even after your domicile moves.",
    moveYearReturn: "Form 1-NR/PY as a part-year resident for the year you leave.",
    watchOuts: [
      "Massachusetts adds a 4% surtax on income above about $1 million, so the timing of a large sale relative to your move matters. Talk to a CPA before a liquidity event.",
      "Income from Massachusetts sources, such as Massachusetts real estate or work performed in Massachusetts, stays taxable.",
      "A home kept available year-round in Massachusetts keeps the 183-day test in play.",
    ],
    evidenceFocus: "Day counts, the status of the Massachusetts home, and the timing of any large gain relative to your domicile change.",
    sources: [
      { label: "Mass.gov: legal and residency status", href: "https://www.mass.gov/info-details/legal-and-residency-status-in-massachusetts" },
    ],
  },
];

export type TargetInfo = {
  abbr: TargetState;
  slug: string;
  playbookSlug: string;
  /** One-line honest positioning for this destination. */
  fit: string;
};

export const TARGETS: TargetInfo[] = [
  {
    abbr: "FL",
    slug: "florida",
    playbookSlug: "florida",
    fit: "The most common nomad domicile. No state income tax, a Declaration of Domicile you can file with the county clerk, and broad bank and DMV familiarity with nomads.",
  },
  {
    abbr: "TX",
    slug: "texas",
    playbookSlug: "texas",
    fit: "No state income tax and a long history with full-time RVers. There is no statewide declaration form, so your evidence file does more of the work.",
  },
  {
    abbr: "SD",
    slug: "south-dakota",
    playbookSlug: "south-dakota",
    fit: "No state income tax and a short in-person visit requirement, but in 2026 banks, payroll providers, and the DMV push back harder on virtual-mailbox residents. Go in with eyes open.",
  },
];

export type MovePair = {
  slug: string;
  from: SourceState;
  fromName: string;
  fromTopRate: number;
  fromFlat: boolean;
  fromNote?: string;
  to: TargetInfo;
  toName: string;
};

function pair(from: SourceState, to: TargetInfo): MovePair {
  const f = getState(from.abbr)!;
  return {
    slug: `${from.slug}-to-${to.slug}`,
    from,
    fromName: f.name,
    fromTopRate: f.topRate,
    fromFlat: Boolean(f.flat),
    fromNote: f.note,
    to,
    toName: getState(to.abbr)!.name,
  };
}

export const MOVE_PAIRS: MovePair[] = SOURCE_STATES.flatMap((s) => TARGETS.map((t) => pair(s, t)));

export function getMovePair(slug: string) {
  return MOVE_PAIRS.find((p) => p.slug === slug) ?? null;
}

/** Deep link that opens the homepage calculator pre-set to this pair. */
export function calculatorHref(p: MovePair) {
  return `/?from=${p.from.abbr}&to=${p.to.abbr}#calculator`;
}

export function playbookLabel(t: TargetInfo) {
  return PUBLIC_PLAYBOOKS.find((p) => p.slug === t.playbookSlug)?.label ?? t.slug;
}
