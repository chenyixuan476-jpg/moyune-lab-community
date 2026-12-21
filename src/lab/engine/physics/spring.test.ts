import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  SPRING_ASSUMPTIONS,
  springAngularFrequency,
  springEnergy,
  springExtension,
  springPeriod,
} from "./spring.ts";

function assertClose(actual: number | null, expected: number): void {
  ok(actual !== null && Number.isFinite(actual));
  if (actual === null) return;
  ok(Math.abs(actual - expected) < 1e-12);
}

test("springPeriod matches T = 2π√(m/k)", () => {
  const period = springPeriod(0.5, 20);
  assertClose(period, 2 * Math.PI * Math.sqrt(0.5 / 20));
  assertClose(period, 0.9934588265796102);
});

test("springPeriod returns null for non-positive or non-finite input", () => {
  equal(springPeriod(0, 1), null);
  equal(springPeriod(-1, 20), null);
  equal(springPeriod(0.5, 0), null);
  equal(springPeriod(0.5, -20), null);
  equal(springPeriod(Number.NaN, 20), null);
  equal(springPeriod(0.5, Number.POSITIVE_INFINITY), null);
  equal(springPeriod(Number.POSITIVE_INFINITY, 20), null);
});

test("springExtension is harmonic motion measured from equilibrium", () => {
  equal(springExtension(1, 0, 5), 1);
  ok(springExtension(0, 3, 1) === 0);
  assertClose(springExtension(2, Math.PI, 1), 2 * Math.cos(Math.PI));
  equal(springExtension(Number.NaN, 0, 0), null);
  equal(springExtension(1, Number.POSITIVE_INFINITY, 0), null);
  equal(springExtension(1, 1, Number.NEGATIVE_INFINITY), null);
});

test("springAngularFrequency and springEnergy match oscillator identities", () => {
  assertClose(springAngularFrequency(0.5, 20), Math.sqrt(40));
  equal(springAngularFrequency(0, 20), null);
  equal(springAngularFrequency(0.5, -1), null);
  equal(springAngularFrequency(Number.NaN, 1), null);
  assertClose(springEnergy(20, 0.1), 0.1);
  assertClose(springEnergy(20, -0.1), 0.1);
  equal(springEnergy(20, 0), 0);
  equal(springEnergy(0, 0.1), null);
  equal(springEnergy(20, Number.POSITIVE_INFINITY), null);
});

test("SPRING_ASSUMPTIONS names Hooke's law and its limits", () => {
  ok(SPRING_ASSUMPTIONS.length >= 3);
  ok(SPRING_ASSUMPTIONS.every((line) => line.length > 0));
  ok(SPRING_ASSUMPTIONS.some((line) => line.includes("T = 2π√(m/k)")));
});
