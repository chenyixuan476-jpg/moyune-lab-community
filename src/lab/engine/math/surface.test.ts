import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import { SURFACE_ASSUMPTIONS, surfaceHeight } from "./surface.ts";

test("surfaceHeight evaluates z = a sin(x) cos(y)", () => {
  equal(surfaceHeight(0, 0, 5), 0);
  equal(surfaceHeight(Math.PI / 2, 0, 2), 2);
  equal(surfaceHeight(1, 1, 0), 0);
  const dipped = surfaceHeight(Math.PI / 2, Math.PI, 3);
  ok(dipped !== null);
  if (dipped === null) return;
  ok(Math.abs(dipped - 3 * Math.sin(Math.PI / 2) * Math.cos(Math.PI)) < 1e-12);
});

test("surfaceHeight returns null when an input is not finite", () => {
  equal(surfaceHeight(Number.NaN, 0, 1), null);
  equal(surfaceHeight(0, Number.POSITIVE_INFINITY, 1), null);
  equal(surfaceHeight(0, 0, Number.NEGATIVE_INFINITY), null);
});

test("SURFACE_ASSUMPTIONS keeps the formula to one family", () => {
  ok(SURFACE_ASSUMPTIONS.length >= 2);
  ok(SURFACE_ASSUMPTIONS.every((line) => line.length > 0));
  ok(SURFACE_ASSUMPTIONS.some((line) => line.includes("sin(x)")));
});
