/**
 * State income-tax estimates from published bracket schedules.
 *
 * No imports on purpose: node --test loads this file directly.
 *
 * Modeled: the six source states the move guides cover. Every number below
 * comes from the state's own published schedule (see `source`). Each model is
 * standard deduction (or exemption) -> brackets -> credits -> surtax.
 *
 * Deliberately left out, so the estimate errs LOW rather than high:
 *  - NY's "tax benefit recapture" for AGI over $107,650 (raises real tax).
 *  - MN's standard-deduction phase-out at high income (raises real tax).
 *  - CA's exemption-credit phase-out at high income (raises real tax).
 *  - Itemized deductions, other credits, local/city taxes (NYC, etc.).
 *
 * Last reviewed: 2026-12-02. Update the year's numbers each December.
 */

export type Filing = "single" | "married_jointly";

/** [upper bound of the bracket, marginal rate in percent]. Last bound is Infinity. */
type Bracket = readonly [upTo: number, ratePct: number];

type Schedule = {
  /** Standard deduction or personal exemption subtracted from income. */
  deduction: number;
  /** Non-refundable credit subtracted from tax (e.g. CA personal exemption credit). */
  credit?: number;
  brackets: readonly Bracket[];
};

export type StateModel = {
  year: number;
  source: string;
  single: Schedule;
  married_jointly: Schedule;
  /** Extra tax on taxable income above a threshold; the threshold is NOT doubled for joint filers. */
  surtax?: { over: number; ratePct: number };
};

export const STATE_MODELS: Record<string, StateModel> = {
  CA: {
    year: 2026,
    source: "https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html",
    single: {
      deduction: 5_900,
      credit: 158,
      brackets: [
        [11_456, 1],
        [27_157, 2],
        [42_861, 4],
        [59_498, 6],
        [75_197, 8],
        [384_109, 9.3],
        [460_927, 10.3],
        [768_213, 11.3],
        [Infinity, 12.3],
      ],
    },
    married_jointly: {
      deduction: 11_800,
      credit: 316,
      brackets: [
        [22_912, 1],
        [54_314, 2],
        [85_722, 4],
        [118_996, 6],
        [150_394, 8],
        [768_218, 9.3],
        [921_854, 10.3],
        [1_536_426, 11.3],
        [Infinity, 12.3],
      ],
    },
    // Mental Health Services Tax.
    surtax: { over: 1_000_000, ratePct: 1 },
  },
  NY: {
    // Brackets are not inflation-indexed; 2026 cut the five lowest rates by 0.1 point.
    year: 2026,
    source: "https://www.tax.ny.gov/pit/file/tax-tables/",
    single: {
      deduction: 8_000,
      brackets: [
        [8_500, 3.9],
        [11_700, 4.4],
        [13_900, 5.15],
        [80_650, 5.4],
        [215_400, 5.9],
        [1_077_550, 6.85],
        [5_000_000, 9.65],
        [25_000_000, 10.3],
        [Infinity, 10.9],
      ],
    },
    married_jointly: {
      deduction: 16_050,
      brackets: [
        [17_150, 3.9],
        [23_600, 4.4],
        [27_900, 5.15],
        [161_550, 5.4],
        [323_200, 5.9],
        [2_155_350, 6.85],
        [5_000_000, 9.65],
        [25_000_000, 10.3],
        [Infinity, 10.9],
      ],
    },
  },
  NJ: {
    // Not inflation-indexed. $1,000 personal exemption per filer.
    year: 2026,
    source: "https://www.nj.gov/treasury/taxation/taxtables.shtml",
    single: {
      deduction: 1_000,
      brackets: [
        [20_000, 1.4],
        [35_000, 1.75],
        [40_000, 3.5],
        [75_000, 5.525],
        [500_000, 6.37],
        [1_000_000, 8.97],
        [Infinity, 10.75],
      ],
    },
    married_jointly: {
      deduction: 2_000,
      brackets: [
        [20_000, 1.4],
        [50_000, 1.75],
        [70_000, 2.45],
        [80_000, 3.5],
        [150_000, 5.525],
        [500_000, 6.37],
        [1_000_000, 8.97],
        [Infinity, 10.75],
      ],
    },
  },
  IL: {
    // Flat 4.95%; $2,850 exemption per filer (tax year 2025 amount).
    year: 2026,
    source: "https://tax.illinois.gov/research/taxrates/income.html",
    single: { deduction: 2_850, brackets: [[Infinity, 4.95]] },
    married_jointly: { deduction: 5_700, brackets: [[Infinity, 4.95]] },
  },
  MN: {
    year: 2026,
    source: "https://www.revenue.state.mn.us/mndor-pp/21641?type=html",
    single: {
      deduction: 15_300,
      brackets: [
        [33_310, 5.35],
        [109_430, 6.8],
        [203_150, 7.85],
        [Infinity, 9.85],
      ],
    },
    married_jointly: {
      deduction: 30_600,
      brackets: [
        [48_700, 5.35],
        [193_480, 6.8],
        [337_930, 7.85],
        [Infinity, 9.85],
      ],
    },
  },
  MA: {
    // 5% flat after the personal exemption, plus the 4% surtax.
    year: 2026,
    source: "https://www.mass.gov/info-details/4-surtax-on-taxable-income-over-1000000",
    single: { deduction: 4_400, brackets: [[Infinity, 5]] },
    married_jointly: { deduction: 8_800, brackets: [[Infinity, 5]] },
    surtax: { over: 1_107_750, ratePct: 4 },
  },
};

/** Tax on `taxable` under a bracket schedule, before credits and surtax. */
export function bracketTax(taxable: number, brackets: readonly Bracket[]): number {
  let tax = 0;
  let floor = 0;
  for (const [upTo, ratePct] of brackets) {
    if (taxable <= floor) break;
    tax += (Math.min(taxable, upTo) - floor) * (ratePct / 100);
    floor = upTo;
  }
  return tax;
}

/**
 * Estimated state income tax in dollars, or null if the state isn't modeled.
 * `income` is income the state would tax (wages, 1099, business).
 */
export function modeledStateTax(abbr: string, income: number, filing: Filing): number | null {
  const model = STATE_MODELS[abbr];
  if (!model) return null;
  const sched = model[filing];
  const taxable = Math.max(0, income - sched.deduction);
  let tax = bracketTax(taxable, sched.brackets);
  tax = Math.max(0, tax - (sched.credit ?? 0));
  if (model.surtax && taxable > model.surtax.over) {
    tax += (taxable - model.surtax.over) * (model.surtax.ratePct / 100);
  }
  return Math.round(tax);
}

/** Households shown as worked examples on the move guides. */
export const EXAMPLE_HOUSEHOLDS: readonly { income: number; filing: Filing; label: string }[] = [
  { income: 100_000, filing: "single", label: "Single" },
  { income: 150_000, filing: "single", label: "Single" },
  { income: 250_000, filing: "single", label: "Single" },
  { income: 300_000, filing: "married_jointly", label: "Married, filing jointly" },
  { income: 600_000, filing: "married_jointly", label: "Married, filing jointly" },
];

/** Rounded to the nearest $100: these are estimates, not return-ready numbers. */
export const roundHundred = (n: number) => Math.round(n / 100) * 100;

/**
 * Annual state income tax a full-year resident of `abbr` pays at each example
 * household, i.e. what moving to a no-income-tax state saves. Empty if the
 * state isn't modeled.
 */
export function savingsExamples(abbr: string) {
  if (!STATE_MODELS[abbr]) return [];
  return EXAMPLE_HOUSEHOLDS.map((h) => {
    const tax = modeledStateTax(abbr, h.income, h.filing)!;
    return { ...h, tax: roundHundred(tax), pct: Math.round((tax / h.income) * 1000) / 10 };
  });
}
