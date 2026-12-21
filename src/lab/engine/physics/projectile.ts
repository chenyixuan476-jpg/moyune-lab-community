import { STANDARD_GRAVITY } from "./pendulum.ts";

export const PROJECTILE_ASSUMPTIONS = [
  "Ideal projectile over flat ground (launch and landing at y = 0) with uniform downward gravity g (default 9.80665 m/s² from pendulum.ts).",
  "Formulas: R = v0² sin(2θ) / g, H = (v0 sin θ)² / (2g), T = 2 v0 sin θ / g, x(t) = v0 cos(θ)·t, y(t) = v0 sin(θ)·t - ½gt².",
  "Units: speed in m/s (v0 >= 0), launch angle θ in degrees (0 <= θ <= 90), time in seconds (0 <= t <= T), distances in meters.",
  "Air drag, wind, lift, Earth curvature, rotation, and unequal launch/landing elevations are not modeled.",
];

function validLaunch(speedMps: number, angleDeg: number, gravity: number): boolean {
  if (!Number.isFinite(speedMps) || !Number.isFinite(angleDeg) || !Number.isFinite(gravity)) {
    return false;
  }
  return speedMps >= 0 && angleDeg >= 0 && angleDeg <= 90 && gravity > 0;
}

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Total time of flight T = 2 v0 sin(θ) / g, in seconds. */
export function projectileFlightTime(
  speedMps: number,
  angleDeg: number,
  gravity = STANDARD_GRAVITY,
): number | null {
  if (!validLaunch(speedMps, angleDeg, gravity)) return null;
  if (speedMps === 0 || angleDeg === 0) return 0;
  const rad = toRadians(angleDeg);
  return (2 * speedMps * Math.sin(rad)) / gravity;
}

/** Horizontal range R = v0² sin(2θ) / g on flat ground, in meters. */
export function projectileRange(
  speedMps: number,
  angleDeg: number,
  gravity = STANDARD_GRAVITY,
): number | null {
  if (!validLaunch(speedMps, angleDeg, gravity)) return null;
  if (speedMps === 0 || angleDeg === 0 || angleDeg === 90) return 0;
  const rad = toRadians(angleDeg);
  return (speedMps * speedMps * Math.sin(2 * rad)) / gravity;
}

/** Maximum height H = (v0 sin θ)² / (2g) above launch elevation, in meters. */
export function projectileMaxHeight(
  speedMps: number,
  angleDeg: number,
  gravity = STANDARD_GRAVITY,
): number | null {
  if (!validLaunch(speedMps, angleDeg, gravity)) return null;
  if (speedMps === 0 || angleDeg === 0) return 0;
  const vy = speedMps * Math.sin(toRadians(angleDeg));
  return (vy * vy) / (2 * gravity);
}

/** Position (x, y) in meters at time t (0 <= t <= T). Returns null outside the flight interval. */
export function projectilePosition(
  speedMps: number,
  angleDeg: number,
  timeS: number,
  gravity = STANDARD_GRAVITY,
): { x: number; y: number } | null {
  const flightTime = projectileFlightTime(speedMps, angleDeg, gravity);
  if (flightTime === null || !Number.isFinite(timeS)) return null;
  if (timeS < 0 || timeS > flightTime) return null;
  const rad = toRadians(angleDeg);
  const x = angleDeg === 90 ? 0 : speedMps * Math.cos(rad) * timeS;
  const rawY = speedMps * Math.sin(rad) * timeS - 0.5 * gravity * timeS * timeS;
  const y = rawY < 0 && Math.abs(rawY) < 1e-12 ? 0 : Math.max(0, rawY);
  return { x, y };
}
