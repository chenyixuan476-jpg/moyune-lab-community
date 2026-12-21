import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  PENDULUM_ASSUMPTIONS,
  STANDARD_GRAVITY,
  pendulumLength,
  pendulumPeriod,
} from "./pendulum.ts";

function assertClose(actual: number | null, expected: number): void {
  ok(actual !== null && Number.isFinite(actual));
  if (actual === null) return;
  ok(Math.abs(actual - expected) < 1e-12);
}

test("pendulumPeriod matches T = 2π√(L/g) at standard gravity", () => {
  equal(STANDARD_GRAVITY, 9.80665);
  const period = pendulumPeriod(1);
  assertClose(period, 2 * Math.PI * Math.sqrt(1 / 9.80665));
  assertClose(period, 2.0064092925890407);
});

test("pendulumPeriod accepts another positive gravity", () => {
  assertClose(pendulumPeriod(4, 4), 2 * Math.PI);
  const moonish = pendulumPeriod(1, 1.62);
  assertClose(moonish, 2 * Math.PI * Math.sqrt(1 / 1.62));
});

test("pendulumPeriod returns null for non-positive or non-finite input", () => {
  equal(pendulumPeriod(0), null);
  equal(pendulumPeriod(-1), null);
  equal(pendulumPeriod(1, 0), null);
  equal(pendulumPeriod(1, -9.8), null);
  equal(pendulumPeriod(Number.NaN), null);
  equal(pendulumPeriod(Number.POSITIVE_INFINITY), null);
  equal(pendulumPeriod(1, Number.NaN), null);
  equal(pendulumPeriod(1e-9) !== null, true);
});

test("pendulumLength inverts pendulumPeriod and rejects invalid inputs", () => {
  const period = pendulumPeriod(1.5);
  ok(period !== null);
  if (period === null) return;
  assertClose(pendulumLength(period), 1.5);
  assertClose(pendulumLength(2 * Math.PI, 4), 4);
  equal(pendulumLength(0), null);
  equal(pendulumLength(-2), null);
  equal(pendulumLength(1, 0), null);
  equal(pendulumLength(Number.NaN), null);
});

test("PENDULUM_ASSUMPTIONS states the small-angle limit", () => {
  ok(PENDULUM_ASSUMPTIONS.length >= 3);
  ok(PENDULUM_ASSUMPTIONS.every((line) => line.length > 0));
  ok(PENDULUM_ASSUMPTIONS.some((line) => line.includes("T = 2π√(L/g)")));
});
