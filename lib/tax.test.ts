// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { bracketTax, modeledStateTax, savingsExamples, STATE_MODELS } from "./tax.ts";

const near = (actual: number, expected: number, tol = 1) =>
  assert.ok(Math.abs(actual - expected) <= tol, `expected ~${expected}, got ${actual}`);

test("CA brackets reproduce the FTB 2026 schedule's base amounts", () => {
  // "Enter on Form 540, line 31" base tax at the start of each bracket.
  const single = STATE_MODELS.CA.single.brackets;
  near(bracketTax(75_197, single), 3_310.88);
  near(bracketTax(384_109, single), 32_039.7);
  near(bracketTax(768_213, single), 74_675.27);
  const joint = STATE_MODELS.CA.married_jointly.brackets;
  near(bracketTax(150_394, joint), 6_621.76);
  near(bracketTax(768_218, joint), 64_079.39);
  near(bracketTax(1_536_426, joint), 149_350.54);
});

test("CA single $150k is ~$9.6k, not the old ~$13.6k", () => {
  // 150,000 - 5,900 deduction = 144,100 taxable; schedule tax 9,718.86 - 158 credit.
  near(modeledStateTax("CA", 150_000, "single")!, 9_561);
});

test("CA and MA surtaxes apply above the threshold only, not doubled for joint", () => {
  const under = modeledStateTax("CA", 900_000, "married_jointly")!;
  const over = modeledStateTax("CA", 2_011_800, "married_jointly")!; // taxable 2,000,000
  const noSurtax = bracketTax(2_000_000, STATE_MODELS.CA.married_jointly.brackets) - 316;
  near(over - noSurtax, 10_000); // 1% of the $1M above $1M
  assert.ok(under < over);
  // MA: 5% of (2,000,000 - 4,400) + 4% of the part above 1,107,750.
  near(modeledStateTax("MA", 2_000_000, "single")!, 0.05 * 1_995_600 + 0.04 * (1_995_600 - 1_107_750));
});

test("NY, NJ, MN, IL spot checks", () => {
  // NY single $100k: taxable 92,000.
  near(modeledStateTax("NY", 100_000, "single")!, 8_500 * 0.039 + 3_200 * 0.044 + 2_200 * 0.0515 + 66_750 * 0.054 + 11_350 * 0.059);
  // NJ single $100k: taxable 99,000.
  near(modeledStateTax("NJ", 100_000, "single")!, 280 + 262.5 + 175 + 1_933.75 + 24_000 * 0.0637);
  // MN single $100k: taxable 84,700.
  near(modeledStateTax("MN", 100_000, "single")!, 33_310 * 0.0535 + 51_390 * 0.068);
  // IL flat after exemption.
  near(modeledStateTax("IL", 100_000, "married_jointly")!, (100_000 - 5_700) * 0.0495);
});

test("joint filing never costs more than single at the same household income", () => {
  for (const abbr of Object.keys(STATE_MODELS)) {
    for (const income of [50_000, 150_000, 400_000, 2_000_000]) {
      assert.ok(
        modeledStateTax(abbr, income, "married_jointly")! <= modeledStateTax(abbr, income, "single")!,
        `${abbr} at ${income}`,
      );
    }
  }
});

test("tax never goes negative and unmodeled states return null", () => {
  for (const abbr of Object.keys(STATE_MODELS)) assert.equal(modeledStateTax(abbr, 0, "single"), 0);
  assert.equal(modeledStateTax("OR", 100_000, "single"), null);
});

test("move-guide examples: one row per household, rounded, rising with income", () => {
  for (const abbr of Object.keys(STATE_MODELS)) {
    const rows = savingsExamples(abbr);
    assert.equal(rows.length, 5, abbr);
    for (const r of rows) assert.equal(r.tax % 100, 0, abbr);
    const singles = rows.filter((r) => r.filing === "single").map((r) => r.tax);
    assert.deepEqual([...singles].sort((a, b) => a - b), singles, abbr);
  }
  assert.deepEqual(savingsExamples("OR"), []);
  assert.equal(savingsExamples("CA")[1].tax, 9_600); // single $150k
});

test("every schedule ends with an open top bracket and rising bounds", () => {
  for (const [abbr, m] of Object.entries(STATE_MODELS)) {
    for (const sched of [m.single, m.married_jointly]) {
      const bounds = sched.brackets.map(([b]) => b);
      assert.equal(bounds.at(-1), Infinity, abbr);
      for (let i = 1; i < bounds.length; i++) assert.ok(bounds[i] > bounds[i - 1], abbr);
    }
  }
});
