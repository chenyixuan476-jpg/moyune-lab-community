import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  OHM_ASSUMPTIONS,
  electricalPower,
  equivalentResistance,
  ohmCurrent,
  ohmResistance,
  ohmVoltage,
} from "./ohm.ts";

test("ohmCurrent, ohmVoltage, ohmResistance, and electricalPower obey Ohm's law", () => {
  equal(ohmCurrent("5", "10"), "0.5");
  equal(ohmCurrent("-12", "4"), "-3");
  equal(ohmCurrent("0", "100"), "0");
  equal(ohmVoltage("0.2", "0.3"), "0.06");
  equal(ohmResistance("12", "0.5"), "24");
  equal(ohmResistance("-12", "-3"), "4");
  equal(electricalPower("5", "0.5"), "2.5");
  equal(electricalPower("0", "2"), "0");
});

test("equivalentResistance handles series and parallel networks exactly", () => {
  equal(equivalentResistance(["100", "220", "330"], "series"), "650");
  equal(equivalentResistance(["100", "100"], "parallel"), "50");
  equal(equivalentResistance(["6", "3", "2"], "parallel"), "1");
  equal(equivalentResistance(["47"], "series"), "47");
  equal(equivalentResistance(["47"], "parallel"), "47");
});

test("ohm helpers return null for non-positive resistance, zero current, or bad inputs", () => {
  equal(ohmCurrent("5", "0"), null);
  equal(ohmCurrent("5", "-10"), null);
  equal(ohmCurrent("bad", "10"), null);
  equal(ohmVoltage("1", "0"), null);
  equal(ohmResistance("5", "0"), null);
  equal(ohmResistance("5", "-1"), null);
  equal(ohmResistance("0", "1"), null);
  equal(electricalPower("5", "NaN"), null);
  equal(equivalentResistance([], "series"), null);
  equal(equivalentResistance(["10", "0"], "parallel"), null);
  equal(equivalentResistance(["10", "-5"], "series"), null);
  equal(equivalentResistance(["10"], "delta" as "series"), null);
});

test("OHM_ASSUMPTIONS states Ohm's law and DC limits", () => {
  ok(OHM_ASSUMPTIONS.length >= 3);
  ok(OHM_ASSUMPTIONS.every((line) => line.length > 0));
  ok(OHM_ASSUMPTIONS.some((line) => line.includes("V = I·R")));
});
