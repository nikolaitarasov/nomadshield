// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogItem, parsePlan, PRICE, productOf, usd } from "./billing.ts";

test("usd formats whole and fractional dollars", () => {
  assert.equal(usd(14900), "$149");
  assert.equal(usd(2950), "$29.50");
});

test("setup unlocks the kit; only shield unlocks shield", () => {
  assert.equal(productOf("setup"), "kit");
  assert.equal(productOf("kit"), "kit");
  assert.equal(productOf("shield"), "shield");
});

test("parsePlan never trusts unknown input", () => {
  assert.equal(parsePlan("setup"), "setup");
  assert.equal(parsePlan("shield"), "shield");
  assert.equal(parsePlan("enterprise"), "kit");
  assert.equal(parsePlan(undefined), "kit");
});

test("every buy button shows the amount Stripe will charge", () => {
  for (const [plan, interval] of [
    ["kit", "month"],
    ["setup", "month"],
    ["shield", "month"],
    ["shield", "year"],
  ] as const) {
    const item = catalogItem(plan, interval);
    assert.ok(item.button.includes(usd(item.amount)), `${plan}/${interval}: "${item.button}" vs ${usd(item.amount)}`);
  }
  assert.equal(catalogItem("setup").mode, "payment");
  assert.equal(catalogItem("shield", "year").mode, "subscription");
});

test("yearly Shield is cheaper than 12 months", () => {
  assert.ok(PRICE.shieldYearMonthsFree >= 1);
});
