/** Ideal thin lens; positive focal length denotes a converging lens. */
export const LENS_ASSUMPTIONS = [
  "Paraxial rays, ideal thin lens, no aberration.",
  "Positive object distance denotes a real object; negative image distance denotes a virtual image."
];
export type LensResult = { kind: "infinite" } | { kind: "finite"; imageDistanceM: number; magnification: number };
export function thinLens(focalM: number, objectM: number): LensResult | null {
  if (!Number.isFinite(focalM) || !Number.isFinite(objectM) || focalM === 0 || objectM <= 0) return null;
  if (focalM === objectM) return { kind: "infinite" };
  const imageDistanceM = focalM / (1 - focalM / objectM);
  const magnification = -imageDistanceM / objectM;
  return Number.isFinite(imageDistanceM) && Number.isFinite(magnification) ? { kind: "finite", imageDistanceM, magnification } : null;
}
export const REFRACTION_ASSUMPTIONS = ["Ideal planar interface, positive refractive indices, angles measured from the normal."];
export function refract(n1: number, n2: number, incidentRad: number): { kind: "total-internal-reflection" } | { kind: "transmitted"; angleRad: number } | null {
  if (![n1,n2,incidentRad].every(Number.isFinite) || n1 <= 0 || n2 <= 0 || incidentRad < 0 || incidentRad > Math.PI/2) return null;
  if (incidentRad === 0) return { kind: "transmitted", angleRad: 0 };
  const sine = (n1 / n2) * Math.sin(incidentRad);
  return sine > 1 ? { kind: "total-internal-reflection" } : { kind: "transmitted", angleRad: Math.asin(sine) };
}
