import { test } from "node:test";
import { deepEqual, ok } from "node:assert/strict";
import {
  DILUTION_ASSUMPTIONS,
  dilutedConcentration,
  dilutedVolume,
  dilutionPrep,
} from "./dilution.ts";

test("dilutedConcentration solves C2 = C1·V1 / V2 across volume units", () => {
  deepEqual(dilutedConcentration("0.5", "10", "mL", "250", "mL"), {
    ok: true,
    concentration: "0.02",
  });
  deepEqual(dilutedConcentration("1", "10", "mL", "0.01", "L"), {
    ok: true,
    concentration: "1",
  });
  deepEqual(dilutedConcentration("2", "1", "L", "500", "mL"), {
    ok: true,
    concentration: "4",
  });
  deepEqual(dilutedConcentration("2", "500", "uL", "1", "mL"), {
    ok: true,
    concentration: "1",
  });
  deepEqual(dilutedConcentration(" 0.1 ", "0.2", "mL", "0.4", "mL"), {
    ok: true,
    concentration: "0.05",
  });
});

test("a zero stock concentration stays zero, which is the lower boundary", () => {
  deepEqual(dilutedConcentration("0", "10", "mL", "50", "mL"), {
    ok: true,
    concentration: "0",
  });
});

test("dilutedVolume solves V2 = C1·V1 / C2 in the requested unit", () => {
  deepEqual(dilutedVolume("2", "25", "mL", "0.1", "mL"), {
    ok: true,
    volume: "500",
    unit: "mL",
  });
  deepEqual(dilutedVolume("1", "100", "mL", "0.2", "L"), {
    ok: true,
    volume: "0.5",
    unit: "L",
  });
  deepEqual(dilutedVolume("0.2", "250", "mL", "0.05", "uL"), {
    ok: true,
    volume: "1000000",
    unit: "uL",
  });
});

test("dilution returns a failure object for bad text, zero volume, or an unknown unit", () => {
  deepEqual(dilutedConcentration("abc", "1", "mL", "2", "mL"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(dilutedConcentration("1", "", "mL", "2", "mL"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(dilutedConcentration("1", "0", "mL", "2", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutedConcentration("-1", "1", "mL", "2", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutedConcentration("1", "1", "mL", "-5", "L"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutedConcentration("1", "1", "gallon" as "mL", "2", "mL"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(dilutedVolume("0", "10", "mL", "1", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutedVolume("1", "10", "mL", "0", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutedVolume("nope", "10", "mL", "1", "mL"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(dilutedVolume("1", "10", "mL", "1", "cup" as "mL"), {
    ok: false,
    code: "invalid-number",
  });
});

test("DILUTION_ASSUMPTIONS names the identity and the ideal-mixing limit", () => {
  ok(DILUTION_ASSUMPTIONS.length >= 3);
  ok(DILUTION_ASSUMPTIONS.every((line) => line.length > 0));
  ok(DILUTION_ASSUMPTIONS.some((line) => line.includes("C1·V1 = C2·V2")));
});

test("dilutionPrep calculates stock and solvent volumes and rejects concentration", () => {
  deepEqual(dilutionPrep("2", "0.1", "250", "mL", "mL"), {
    ok: true,
    stockVolume: "12.5",
    stockUnit: "mL",
    solventVolume: "237.5",
    solventUnit: "mL",
  });
  deepEqual(dilutionPrep("10", "0.05", "1", "L", "mL"), {
    ok: true,
    stockVolume: "5",
    stockUnit: "mL",
    solventVolume: "0.995",
    solventUnit: "L",
  });
  deepEqual(dilutionPrep("2", "2", "100", "mL"), {
    ok: true,
    stockVolume: "100",
    stockUnit: "mL",
    solventVolume: "0",
    solventUnit: "mL",
  });
  deepEqual(dilutionPrep("2", "0", "100", "mL"), {
    ok: true,
    stockVolume: "0",
    stockUnit: "mL",
    solventVolume: "100",
    solventUnit: "mL",
  });
  deepEqual(dilutionPrep("1", "2", "100", "mL"), {
    ok: false,
    code: "not-a-dilution",
  });
  deepEqual(dilutionPrep("0", "0.1", "100", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutionPrep("2", "-0.1", "100", "mL"), {
    ok: false,
    code: "non-positive",
  });
  deepEqual(dilutionPrep("2", "0.1", "100", "mL", "bucket" as "mL"), {
    ok: false,
    code: "invalid-number",
  });
});
