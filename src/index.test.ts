import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  addExact,
  dilutedConcentration,
  dilutionPrep,
  hardyWeinbergFrequencies,
  idealGasVolume,
  logisticGrowth,
  massForMolarity,
  michaelisMenten,
  ohmCurrent,
  pendulumLength,
  pendulumPeriod,
  percentError,
  projectileRange,
  springPeriod,
  strongAcidPh,
  surfaceHeight,
  thinLensImage,
} from "./index.ts";

test("the package entry re-exports every current lab module", () => {
  equal(addExact("0.1", "0.2"), "0.3");
  ok(springPeriod(1, 1) !== null);
  equal(michaelisMenten("1", "1", "1"), "0.5");
  ok(pendulumPeriod(1) !== null);
  ok(pendulumLength(2) !== null);
  deepEqual(dilutedConcentration("1", "1", "L", "2", "L"), {
    ok: true,
    concentration: "0.5",
  });
  deepEqual(dilutionPrep("2", "1", "100", "mL"), {
    ok: true,
    stockVolume: "50",
    stockUnit: "mL",
    solventVolume: "50",
    solventUnit: "mL",
  });
  deepEqual(massForMolarity("1", "1", "L", "58.44"), {
    ok: true,
    mass: "58.44",
    unit: "g",
  });
  equal(strongAcidPh("0"), "7");
  ok(idealGasVolume("1", "273.15", "100", "L").ok);
  equal(ohmCurrent("5", "10"), "0.5");
  ok(projectileRange(10, 45, 10) !== null);
  ok(thinLensImage("0.1", "0.3").ok);
  equal(logisticGrowth("0", "0.5", "100", "2"), "0");
  deepEqual(hardyWeinbergFrequencies("0.3"), {
    p: "0.3",
    q: "0.7",
    aaDom: "0.09",
    het: "0.42",
    aaRec: "0.49",
  });
  equal(percentError("9.8", "10"), "2");
  equal(surfaceHeight(0, 0, 1), 0);
});
