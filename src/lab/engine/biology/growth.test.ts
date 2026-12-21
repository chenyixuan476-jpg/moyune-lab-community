import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  GROWTH_ASSUMPTIONS,
  doublingTime,
  exponentialGrowth,
  logisticCurve,
  logisticGrowth,
} from "./growth.ts";

function assertCloseText(actual: string | null, expected: number, tolerance = 1e-10): void {
  ok(actual !== null);
  if (actual === null) return;
  const value = Number(actual);
  ok(Number.isFinite(value));
  ok(Math.abs(value - expected) < tolerance);
}

test("exponentialGrowth, doublingTime, and logisticGrowth match analytical solutions", () => {
  equal(exponentialGrowth("100", "0.5", "0"), "100");
  equal(exponentialGrowth("0", "0.5", "10"), "0");
  assertCloseText(exponentialGrowth("100", "0.1", "10"), 100 * Math.E);
  assertCloseText(exponentialGrowth("100", "-0.1", "10"), 100 / Math.E);
  assertCloseText(doublingTime("0.5"), Math.LN2 / 0.5);

  const td = doublingTime("0.25");
  assertCloseText(exponentialGrowth("50", "0.25", td ?? "0"), 100, 1e-9);

  equal(logisticGrowth("0", "0.5", "1000", "10"), "0");
  equal(logisticGrowth("1000", "0.5", "1000", "10"), "1000");
  equal(logisticGrowth("50", "0.5", "1000", "0"), "50");
  equal(logisticGrowth("50", "0", "1000", "10"), "50");
  // At t = ln((K - N0)/N0) / r, N(t) = K / 2.
  const inflection = Math.log(9); // K = 1000, N0 = 100, r = 1
  assertCloseText(logisticGrowth("100", "1", "1000", String(inflection)), 500, 1e-9);
});

test("logisticCurve samples from 0 through endTime and rejects bad inputs", () => {
  const curve = logisticCurve("10", "0.5", "100", "4", 5);
  ok(curve !== null);
  if (!curve) return;
  equal(curve.length, 5);
  deepEqual(curve[0], { t: "0", n: "10" });
  equal(curve[4].t, "4");
  equal(curve[4].n, logisticGrowth("10", "0.5", "100", "4"));

  equal(exponentialGrowth("-1", "0.1", "1"), null);
  equal(exponentialGrowth("1", "0.1", "-1"), null);
  equal(exponentialGrowth("abc", "0.1", "1"), null);
  equal(doublingTime("0"), null);
  equal(doublingTime("-0.2"), null);
  equal(logisticGrowth("10", "0.5", "0", "1"), null);
  equal(logisticGrowth("10", "0.5", "-100", "1"), null);
  equal(logisticGrowth("-10", "0.5", "100", "1"), null);
  equal(logisticCurve("10", "0.5", "100", "4", 1), null);
  equal(logisticCurve("10", "0.5", "100", "-1", 5), null);
  equal(logisticCurve("bad", "0.5", "100", "4", 5), null);
});

test("GROWTH_ASSUMPTIONS states both models and continuous limits", () => {
  ok(GROWTH_ASSUMPTIONS.length >= 3);
  ok(GROWTH_ASSUMPTIONS.every((line) => line.length > 0));
  ok(GROWTH_ASSUMPTIONS.some((line) => line.includes("N0·e^(r·t)")));
});
