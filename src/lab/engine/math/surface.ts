/** z = a sin(x) cos(y). One demonstrated family, not a general formula parser. */

export function surfaceHeight(x: number, y: number, amplitude: number): number | null {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(amplitude)) return null;
  return amplitude * Math.sin(x) * Math.cos(y);
}

export const SURFACE_ASSUMPTIONS = [
  "Only z = a sin(x) cos(y) is implemented; no arbitrary formula evaluation.",
  "Sampling and visualization use the same function."
];
