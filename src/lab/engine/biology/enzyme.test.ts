import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import { ENZYME_ASSUMPTIONS, enzymeCurve, michaelisMenten } from "./enzyme.ts";

test("michaelisMenten matches v = Vmax[S] / (Km + [S])", () => {
  equal(michaelisMenten("10", "2", "2"), "5");
  equal(michaelisMenten("10", "2", "0"), "0");
  equal(michaelisMenten("0", "1", "4"), "0");
  equal(michaelisMenten(" 8 ", "2", "2"), "4");
  equal(michaelisMenten("8", "2", "1000"), "7.98403193612774451");
});

test("michaelisMenten returns null for a non-physical constant or bad text", () => {
  equal(michaelisMenten("-1", "1", "1"), null);
  equal(michaelisMenten("1", "0", "1"), null);
  equal(michaelisMenten("1", "-2", "1"), null);
  equal(michaelisMenten("1", "1", "-0.1"), null);
  equal(michaelisMenten("abc", "1", "1"), null);
  equal(michaelisMenten("1", "", "1"), null);
  equal(michaelisMenten("1", "1", "NaN"), null);
});

test("enzymeCurve samples from zero substrate through 4 Km", () => {
  const curve = enzymeCurve("10", "2", 5);
  ok(curve);
  if (!curve) return;
  equal(curve.length, 5);
  deepEqual(curve[0], { s: "0", v: "0" });
  equal(curve[4].s, "8");
  equal(curve[4].v, michaelisMenten("10", "2", "8"));
  const full = enzymeCurve("10", "2");
  ok(full && full.length === 40);
});

test("enzymeCurve returns null for a bad count, Km, or Vmax", () => {
  equal(enzymeCurve("10", "2", 1), null);
  equal(enzymeCurve("10", "2", 0), null);
  equal(enzymeCurve("10", "2", -3), null);
  equal(enzymeCurve("10", "2", 2.5), null);
  equal(enzymeCurve("10", "2", Number.NaN), null);
  equal(enzymeCurve("10", "2", Number.POSITIVE_INFINITY), null);
  equal(enzymeCurve("10", "0", 4), null);
  equal(enzymeCurve("-1", "2", 4), null);
  equal(enzymeCurve("nope", "2", 4), null);
});

test("ENZYME_ASSUMPTIONS states the Michaelis–Menten limits", () => {
  ok(ENZYME_ASSUMPTIONS.length >= 3);
  ok(ENZYME_ASSUMPTIONS.every((line) => line.length > 0));
  ok(ENZYME_ASSUMPTIONS.some((line) => line.includes("Vmax")));
});
