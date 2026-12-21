import { test } from "node:test";
import { deepEqual, ok } from "node:assert/strict";
import {
  MOLARITY_ASSUMPTIONS,
  massForMolarity,
  molarityFromMass,
  molesFromMass,
} from "./molarity.ts";

test("molesFromMass, massForMolarity, and molarityFromMass match n = m/M and c = n/V", () => {
  // NaCl: M = 58.44 g/mol
  deepEqual(molesFromMass("58.44", "g", "58.44"), { ok: true, moles: "1" });
  deepEqual(molesFromMass("584.4", "mg", "58.44"), { ok: true, moles: "0.01" });
  deepEqual(massForMolarity("0.5", "250", "mL", "58.44", "g"), {
    ok: true,
    mass: "7.305",
    unit: "g",
  });
  deepEqual(massForMolarity("0.01", "50", "mL", "58.44", "mg"), {
    ok: true,
    mass: "29.22",
    unit: "mg",
  });
  deepEqual(molarityFromMass("7.305", "g", "58.44", "250", "mL"), {
    ok: true,
    molarity: "0.5",
  });
  deepEqual(molarityFromMass("29.22", "mg", "58.44", "50", "mL"), {
    ok: true,
    molarity: "0.01",
  });
});

test("molarity handles zero solute boundary and rejects invalid or non-positive parameters", () => {
  deepEqual(molesFromMass("0", "g", "58.44"), { ok: true, moles: "0" });
  deepEqual(massForMolarity("0", "1", "L", "58.44"), { ok: true, mass: "0", unit: "g" });
  deepEqual(molarityFromMass("0", "mg", "58.44", "100", "mL"), { ok: true, molarity: "0" });

  deepEqual(molesFromMass("-1", "g", "58.44"), { ok: false, code: "non-positive" });
  deepEqual(molesFromMass("1", "g", "0"), { ok: false, code: "non-positive" });
  deepEqual(molesFromMass("1", "kg" as "g", "58.44"), { ok: false, code: "invalid-number" });
  deepEqual(molesFromMass("1", "toString" as "g", "58.44"), { ok: false, code: "invalid-number" });
  deepEqual(massForMolarity("-0.1", "1", "L", "58.44"), { ok: false, code: "non-positive" });
  deepEqual(massForMolarity("0.1", "0", "L", "58.44"), { ok: false, code: "non-positive" });
  deepEqual(massForMolarity("0.1", "1", "cup" as "L", "58.44"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(massForMolarity("0.1", "1", "L", "58.44", "oz" as "g"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(molarityFromMass("abc", "g", "58.44", "1", "L"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(molarityFromMass("1", "g", "58.44", "-10", "mL"), {
    ok: false,
    code: "non-positive",
  });
});

test("MOLARITY_ASSUMPTIONS names the equations and ideal-solution limits", () => {
  ok(MOLARITY_ASSUMPTIONS.length >= 3);
  ok(MOLARITY_ASSUMPTIONS.every((line) => line.length > 0));
  ok(MOLARITY_ASSUMPTIONS.some((line) => line.includes("c = n / V")));
});
