import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  STATISTICS_ASSUMPTIONS,
  mean,
  percentError,
  populationStdDev,
  sampleStdDev,
} from "./statistics.ts";

test("mean, populationStdDev, and sampleStdDev match exact textbook values", () => {
  equal(mean(["0.1", "0.2", "0.3"]), "0.2");
  equal(mean(["42"]), "42");
  // [2, 4, 4, 4, 5, 5, 7, 9]: mean = 5, population sd = 2
  equal(mean(["2", "4", "4", "4", "5", "5", "7", "9"]), "5");
  equal(populationStdDev(["2", "4", "4", "4", "5", "5", "7", "9"]), "2");
  equal(populationStdDev(["7"]), "0");
  // [1, 3, 5]: mean = 3, sample variance = (4 + 0 + 4) / 2 = 4, sample sd = 2
  equal(sampleStdDev(["1", "3", "5"]), "2");
  equal(sampleStdDev(["5", "5"]), "0");
});

test("percentError calculates absolute percent deviation without float drift", () => {
  equal(percentError("9.8", "10"), "2");
  equal(percentError("10.2", "10"), "2");
  equal(percentError("10", "10"), "0");
  equal(percentError("-9.5", "-10"), "5");
});

test("statistics helpers return null for empty, insufficient, or invalid inputs", () => {
  equal(mean([]), null);
  equal(mean(["1", "bad"]), null);
  equal(populationStdDev([]), null);
  equal(sampleStdDev([]), null);
  equal(sampleStdDev(["5"]), null);
  equal(sampleStdDev(["1", "NaN"]), null);
  equal(percentError("1", "0"), null);
  equal(percentError("1", "-0"), null);
  equal(percentError("bad", "10"), null);
});

test("STATISTICS_ASSUMPTIONS explains Bessel's correction and percent error", () => {
  ok(STATISTICS_ASSUMPTIONS.length >= 3);
  ok(STATISTICS_ASSUMPTIONS.every((line) => line.length > 0));
  ok(STATISTICS_ASSUMPTIONS.some((line) => line.includes("percentError")));
});
