/** Ideal small-angle pendulum; SI units. */
export const PENDULUM_ASSUMPTIONS = [
  "Point mass, massless string, no air resistance.",
  "Small-angle approximation; not valid for large swings."
];
export function pendulumPeriod(lengthM: number, gravity = 9.80665): number | null {
  if (!Number.isFinite(lengthM) || !Number.isFinite(gravity) || lengthM <= 0 || gravity <= 0) return null;
  const period = 2 * Math.PI * Math.sqrt(lengthM / gravity);
  return Number.isFinite(period) && period > 0 ? period : null;
}
