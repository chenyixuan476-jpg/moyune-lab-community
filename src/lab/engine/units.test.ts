import { test } from "node:test";
import { deepEqual, equal } from "node:assert/strict";
import {
  addQuantities,
  convertMass,
  convertVolume,
  isMassUnit,
  isVolumeUnit,
  toGrams,
  toMilliliters,
} from "./units.ts";

test("mass and volume conversions use exact decimals", () => {
  equal(toGrams("1.5", "g"), "1.5");
  equal(toGrams("250", "mg"), "0.25");
  equal(toGrams("0", "g"), "0");
  equal(toGrams("-2", "mg"), "-0.002");
  equal(toMilliliters("1", "L"), "1000");
  equal(toMilliliters("250", "mL"), "250");
  equal(toMilliliters("500", "uL"), "0.5");
  equal(toMilliliters("0.1", "L"), "100");
  equal(convertMass("1.25", "g", "mg"), "1250");
  equal(convertMass("250", "mg", "g"), "0.25");
  equal(convertVolume("1.5", "L", "uL"), "1500000");
  equal(convertVolume("250", "uL", "mL"), "0.25");
  equal(isMassUnit("mg"), true);
  equal(isMassUnit("toString"), false);
  equal(isVolumeUnit("uL"), true);
  equal(isVolumeUnit("constructor"), false);
});

test("unit conversion returns null for text or a unit it does not know", () => {
  equal(toGrams("x", "g"), null);
  equal(toGrams("", "mg"), null);
  equal(toGrams("1", "kg" as "g"), null);
  equal(toGrams("1", "toString" as "g"), null);
  equal(toGrams("1", "__proto__" as "g"), null);
  equal(toMilliliters("", "mL"), null);
  equal(toMilliliters("lots", "L"), null);
  equal(toMilliliters("1", "cup" as "mL"), null);
  equal(toMilliliters("1", "constructor" as "mL"), null);
  equal(convertMass("1", "g", "kg" as "g"), null);
  equal(convertVolume("1", "L", "constructor" as "mL"), null);
});

test("addQuantities sums one dimension and reports the base unit", () => {
  deepEqual(
    addQuantities([
      { kind: "mass", value: "1.5", unit: "g" },
      { kind: "mass", value: "250", unit: "mg" },
    ]),
    { ok: true, kind: "mass", grams: "1.75" },
  );
  deepEqual(
    addQuantities([
      { kind: "volume", value: "1", unit: "L" },
      { kind: "volume", value: "250", unit: "mL" },
      { kind: "volume", value: "500", unit: "uL" },
    ]),
    { ok: true, kind: "volume", milliliters: "1250.5" },
  );
  deepEqual(
    addQuantities([
      { kind: "mass", value: "1000000000000000000.4", unit: "g" },
      { kind: "mass", value: "-1000000000000000000", unit: "g" },
    ]),
    { ok: true, kind: "mass", grams: "0.4" },
  );
});

test("addQuantities refuses an empty list, mixed dimensions, and bad numbers", () => {
  deepEqual(addQuantities([]), { ok: false, code: "invalid-number" });
  deepEqual(
    addQuantities([
      { kind: "mass", value: "1", unit: "g" },
      { kind: "volume", value: "1", unit: "mL" },
    ]),
    { ok: false, code: "mixed-units" },
  );
  deepEqual(
    addQuantities([{ kind: "mass", value: "lots", unit: "g" }]),
    { ok: false, code: "invalid-number" },
  );
  deepEqual(
    addQuantities([{ kind: "volume", value: "", unit: "mL" }]),
    { ok: false, code: "invalid-number" },
  );
});
