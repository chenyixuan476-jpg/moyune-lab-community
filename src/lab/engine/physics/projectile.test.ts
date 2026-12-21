import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  PROJECTILE_ASSUMPTIONS,
  projectileFlightTime,
  projectileMaxHeight,
  projectilePosition,
  projectileRange,
} from "./projectile.ts";

function assertClose(actual: number | null, expected: number, tolerance = 1e-12): void {
  ok(actual !== null && Number.isFinite(actual));
  if (actual === null) return;
  ok(Math.abs(actual - expected) < tolerance);
}

test("projectile metrics match flat-ground kinematics", () => {
  // At v0 = 10 m/s, θ = 45°, g = 10 m/s²: R = 10 m, H = 2.5 m, T = √2 s.
  assertClose(projectileRange(10, 45, 10), 10);
  assertClose(projectileMaxHeight(10, 45, 10), 2.5);
  assertClose(projectileFlightTime(10, 45, 10), Math.SQRT2);

  const halfTime = Math.SQRT2 / 2;
  const apex = projectilePosition(10, 45, halfTime, 10);
  ok(apex !== null);
  if (!apex) return;
  assertClose(apex.x, 5);
  assertClose(apex.y, 2.5);

  const flight = projectileFlightTime(10, 45, 10);
  ok(flight !== null);
  if (flight === null) return;
  const landing = projectilePosition(10, 45, flight, 10);
  ok(landing !== null);
  if (!landing) return;
  assertClose(landing.x, 10);
  equal(landing.y, 0);
});

test("projectile handles horizontal, vertical, and zero-speed boundaries cleanly", () => {
  equal(projectileRange(0, 45), 0);
  equal(projectileMaxHeight(0, 45), 0);
  equal(projectileFlightTime(0, 45), 0);
  deepEqual(projectilePosition(0, 45, 0), { x: 0, y: 0 });
  equal(projectileRange(10, 0), 0);
  equal(projectileMaxHeight(10, 0), 0);
  equal(projectileFlightTime(10, 0), 0);
  equal(projectileRange(10, 90), 0);
  assertClose(projectileMaxHeight(10, 90, 10), 5);
  const top = projectilePosition(10, 90, 1, 10);
  ok(top !== null);
  if (!top) return;
  equal(top.x, 0);
  assertClose(top.y, 5);
});

test("projectile rejects invalid speeds, angles, gravity, or out-of-flight times", () => {
  equal(projectileRange(-1, 45), null);
  equal(projectileRange(10, -1), null);
  equal(projectileRange(10, 91), null);
  equal(projectileRange(10, 45, 0), null);
  equal(projectileMaxHeight(Number.NaN, 45), null);
  equal(projectileFlightTime(10, Number.POSITIVE_INFINITY), null);
  equal(projectilePosition(10, 45, -0.1, 10), null);
  equal(projectilePosition(10, 45, 2, 10), null);
});

test("PROJECTILE_ASSUMPTIONS names flat-ground kinematics and drag omission", () => {
  ok(PROJECTILE_ASSUMPTIONS.length >= 3);
  ok(PROJECTILE_ASSUMPTIONS.every((line) => line.length > 0));
  ok(PROJECTILE_ASSUMPTIONS.some((line) => line.includes("sin(2θ)")));
});
