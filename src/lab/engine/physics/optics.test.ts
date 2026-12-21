import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  OPTICS_ASSUMPTIONS,
  criticalAngle,
  snellRefractedAngle,
  thinLensImage,
} from "./optics.ts";

function assertClose(actual: number | null, expected: number, tolerance = 1e-12): void {
  ok(actual !== null && Number.isFinite(actual));
  if (actual === null) return;
  ok(Math.abs(actual - expected) < tolerance);
}

test("snellRefractedAngle and criticalAngle match n1 sin(θ1) = n2 sin(θ2)", () => {
  deepEqual(snellRefractedAngle(0, 1, 1.5), { ok: true, theta2Deg: 0 });
  deepEqual(snellRefractedAngle(37, 1.33, 1.33), { ok: true, theta2Deg: 37 });
  const bent = snellRefractedAngle(30, 1, 1.5);
  ok(bent.ok);
  if (!bent.ok) return;
  assertClose(bent.theta2Deg, (Math.asin(0.5 / 1.5) * 180) / Math.PI);

  const tc = criticalAngle(1.5, 1);
  assertClose(tc, (Math.asin(1 / 1.5) * 180) / Math.PI);
  equal(criticalAngle(1, 1.5), null);
  equal(criticalAngle(1.5, 1.5), null);

  deepEqual(snellRefractedAngle(45, 1.5, 1), {
    ok: false,
    code: "total-internal-reflection",
  });
  deepEqual(snellRefractedAngle(-5, 1, 1.5), { ok: false, code: "invalid-input" });
  deepEqual(snellRefractedAngle(91, 1, 1.5), { ok: false, code: "invalid-input" });
  deepEqual(snellRefractedAngle(30, 0, 1.5), { ok: false, code: "invalid-input" });
  equal(criticalAngle(Number.NaN, 1), null);
});

test("thinLensImage computes exact image distance, magnification, and type", () => {
  // Converging lens, object beyond 2f -> real, inverted, diminished.
  deepEqual(thinLensImage("0.1", "0.3"), {
    ok: true,
    imageDistanceM: "0.15",
    magnification: "-0.5",
    imageType: "real",
    orientation: "inverted",
  });
  // Converging lens, object inside f -> virtual, upright, enlarged.
  deepEqual(thinLensImage("0.2", "0.1"), {
    ok: true,
    imageDistanceM: "-0.2",
    magnification: "2",
    imageType: "virtual",
    orientation: "upright",
  });
  // Diverging lens -> virtual, upright, diminished.
  deepEqual(thinLensImage("-0.1", "0.1"), {
    ok: true,
    imageDistanceM: "-0.05",
    magnification: "0.5",
    imageType: "virtual",
    orientation: "upright",
  });
  // At focal point -> rays are parallel.
  deepEqual(thinLensImage("0.15", "0.15"), { ok: false, code: "at-focal-point" });
  deepEqual(thinLensImage("0", "0.3"), { ok: false, code: "invalid-input" });
  deepEqual(thinLensImage("0.1", "-0.3"), { ok: false, code: "invalid-input" });
  deepEqual(thinLensImage("abc", "0.3"), { ok: false, code: "invalid-input" });
});

test("OPTICS_ASSUMPTIONS names Snell's law and the thin-lens equation", () => {
  ok(OPTICS_ASSUMPTIONS.length >= 3);
  ok(OPTICS_ASSUMPTIONS.every((line) => line.length > 0));
  ok(OPTICS_ASSUMPTIONS.some((line) => line.includes("1/f = 1/do + 1/di")));
});
