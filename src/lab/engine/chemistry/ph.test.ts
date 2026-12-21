import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  PH_ASSUMPTIONS,
  WATER_KW_25C,
  WATER_PKW_25C,
  hydroniumFromPh,
  phFromHydronium,
  pohFromPh,
  strongAcidPh,
  strongBasePh,
} from "./ph.ts";

function assertCloseText(actual: string | null, expected: number, tolerance = 1e-10): void {
  ok(actual !== null);
  if (actual === null) return;
  const value = Number(actual);
  ok(Number.isFinite(value));
  ok(Math.abs(value - expected) < tolerance);
}

test("phFromHydronium, hydroniumFromPh, and pohFromPh match definitions at 25 °C", () => {
  equal(WATER_KW_25C, "1e-14");
  equal(WATER_PKW_25C, "14");
  equal(phFromHydronium("1"), "0");
  equal(phFromHydronium("0.1"), "1");
  equal(phFromHydronium("1e-7"), "7");
  equal(hydroniumFromPh("0"), "1");
  equal(hydroniumFromPh("3"), "0.001");
  equal(hydroniumFromPh("7"), "0.0000001");
  equal(pohFromPh("4.5"), "9.5");
  equal(pohFromPh("14"), "0");
});

test("strongAcidPh and strongBasePh include water autoionization for dilute solutions", () => {
  equal(strongAcidPh("0"), "7");
  equal(strongBasePh("0"), "7");
  assertCloseText(strongAcidPh("0.01"), 2);
  assertCloseText(strongBasePh("0.01"), 12);
  // 1e-8 mol/L HCl must remain slightly acidic (< 7), not pH 8.
  const diluteAcid = strongAcidPh("1e-8");
  ok(diluteAcid !== null);
  if (diluteAcid === null) return;
  assertCloseText(diluteAcid, 6.978294313542888);
  ok(Number(diluteAcid) < 7);
  // 1e-8 mol/L NaOH must remain slightly basic (> 7), not pH 6.
  const diluteBase = strongBasePh("1e-8");
  ok(diluteBase !== null);
  if (diluteBase === null) return;
  assertCloseText(diluteBase, 7.021705686457112);
  ok(Number(diluteBase) > 7);
});

test("pH helpers return null for non-physical or malformed inputs", () => {
  equal(phFromHydronium("0"), null);
  equal(phFromHydronium("-1e-7"), null);
  equal(phFromHydronium("abc"), null);
  equal(hydroniumFromPh("nope"), null);
  equal(hydroniumFromPh("1e20"), null);
  equal(pohFromPh(""), null);
  equal(strongAcidPh("-0.01"), null);
  equal(strongAcidPh("NaN"), null);
  equal(strongBasePh("-1e-5"), null);
  equal(strongBasePh("Infinity"), null);
});

test("PH_ASSUMPTIONS names the pH definition and autoionization model", () => {
  ok(PH_ASSUMPTIONS.length >= 3);
  ok(PH_ASSUMPTIONS.every((line) => line.length > 0));
  ok(PH_ASSUMPTIONS.some((line) => line.includes("pH = -log10([H+])")));
});
