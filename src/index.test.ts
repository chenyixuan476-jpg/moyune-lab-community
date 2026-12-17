import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  addExact,
  dilutedConcentration,
  michaelisMenten,
  pendulumPeriod,
  springPeriod,
  surfaceHeight,
} from "./index.ts";

test("the package entry re-exports every current lab module", () => {
  equal(addExact("0.1", "0.2"), "0.3");
  ok(springPeriod(1, 1) !== null);
  equal(michaelisMenten("1", "1", "1"), "0.5");
  ok(pendulumPeriod(1) !== null);
  deepEqual(dilutedConcentration("1", "1", "L", "2", "L"), {
    ok: true,
    concentration: "0.5",
  });
  equal(surfaceHeight(0, 0, 1), 0);
});
