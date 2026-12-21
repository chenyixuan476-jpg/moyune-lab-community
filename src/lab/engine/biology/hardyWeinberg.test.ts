import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  HARDY_WEINBERG_ASSUMPTIONS,
  hardyWeinbergFrequencies,
  hardyWeinbergFromCounts,
} from "./hardyWeinberg.ts";

test("hardyWeinbergFrequencies keeps exact decimals without binary float drift", () => {
  deepEqual(hardyWeinbergFrequencies("0.3"), {
    p: "0.3",
    q: "0.7",
    aaDom: "0.09",
    het: "0.42",
    aaRec: "0.49",
  });
  deepEqual(hardyWeinbergFrequencies("0"), {
    p: "0",
    q: "1",
    aaDom: "0",
    het: "0",
    aaRec: "1",
  });
  deepEqual(hardyWeinbergFrequencies("1"), {
    p: "1",
    q: "0",
    aaDom: "1",
    het: "0",
    aaRec: "0",
  });
});

test("hardyWeinbergFromCounts estimates p, q, and expected equilibrium counts", () => {
  deepEqual(hardyWeinbergFromCounts("36", "48", "16"), {
    total: "100",
    p: "0.6",
    q: "0.4",
    expected: {
      aaDom: "36",
      het: "48",
      aaRec: "16",
    },
  });
  // Out of equilibrium sample with p = 0.5
  deepEqual(hardyWeinbergFromCounts("50", "0", "50"), {
    total: "100",
    p: "0.5",
    q: "0.5",
    expected: {
      aaDom: "25",
      het: "50",
      aaRec: "25",
    },
  });
});

test("hardyWeinberg helpers reject out-of-range frequencies and bad counts", () => {
  equal(hardyWeinbergFrequencies("-0.1"), null);
  equal(hardyWeinbergFrequencies("1.01"), null);
  equal(hardyWeinbergFrequencies("abc"), null);
  equal(hardyWeinbergFromCounts("0", "0", "0"), null);
  equal(hardyWeinbergFromCounts("-1", "10", "10"), null);
  equal(hardyWeinbergFromCounts("1.5", "10", "10"), null);
  equal(hardyWeinbergFromCounts("x", "10", "10"), null);
});

test("HARDY_WEINBERG_ASSUMPTIONS lists the equilibrium conditions", () => {
  ok(HARDY_WEINBERG_ASSUMPTIONS.length >= 3);
  ok(HARDY_WEINBERG_ASSUMPTIONS.every((line) => line.length > 0));
  ok(HARDY_WEINBERG_ASSUMPTIONS.some((line) => line.includes("p + q = 1")));
});
