/** Small-angle simple pendulum. The analytic period is exact only inside this approximation. */

/** Standard gravity, in m/s². */
export const STANDARD_GRAVITY = 9.80665;

export function pendulumPeriod(lengthM: number, gravity = STANDARD_GRAVITY): number | null {
  if (!Number.isFinite(lengthM) || !Number.isFinite(gravity)) return null;
  if (!(lengthM > 0 && gravity > 0)) return null;
  return 2 * Math.PI * Math.sqrt(lengthM / gravity);
}

/** Inverse small-angle relation: L = g (T / 2π)², in meters. */
export function pendulumLength(periodS: number, gravity = STANDARD_GRAVITY): number | null {
  if (!Number.isFinite(periodS) || !Number.isFinite(gravity)) return null;
  if (!(periodS > 0 && gravity > 0)) return null;
  const ratio = periodS / (2 * Math.PI);
  return gravity * ratio * ratio;
}

export const PENDULUM_ASSUMPTIONS = [
  "Small-angle approximation: T = 2π√(L/g). The period does not depend on amplitude, which is only reasonable for angles of roughly 15 degrees or less.",
  "Simple pendulum: point mass, massless inextensible string or rod, fixed frictionless pivot.",
  "Uniform gravity. The default g is 9.80665 m/s²; pass another positive value to override it. Length is in meters and period is in seconds.",
  "Air resistance, buoyancy, string stretch, and the elliptic period for large angles are not modeled."
];
