import { Decimal, canonical, parseDecimal } from "../decimal.ts";

export const OPTICS_ASSUMPTIONS = [
  "Snell's law: n1 sin(θ1) = n2 sin(θ2), with angles measured from the surface normal in degrees (0 <= θ1 <= 90) and refractive indices n1, n2 > 0.",
  "Critical angle θc = arcsin(n2 / n1) exists only when n1 > n2 > 0; beyond θc, total internal reflection occurs.",
  "Thin-lens equation (paraxial approximation, exact decimals): 1/f = 1/do + 1/di and lateral magnification M = -di / do.",
  "Sign convention for thinLensImage: do > 0 (real object); f > 0 converging, f < 0 diverging; di > 0 real image (inverted when M < 0), di < 0 virtual image (upright when M > 0).",
  "Dispersion, absorption, lens thickness, spherical/chromatic aberrations, and polarization/Fresnel reflection amplitudes are not modeled.",
];

export type SnellResult =
  | { ok: true; theta2Deg: number }
  | { ok: false; code: "invalid-input" | "total-internal-reflection" };

export type ThinLensResult =
  | {
      ok: true;
      imageDistanceM: string;
      magnification: string;
      imageType: "real" | "virtual";
      orientation: "inverted" | "upright";
    }
  | { ok: false; code: "invalid-input" | "at-focal-point" };

/** Refracted angle θ2 in degrees from Snell's law n1 sin(θ1) = n2 sin(θ2). */
export function snellRefractedAngle(theta1Deg: number, n1: number, n2: number): SnellResult {
  if (!Number.isFinite(theta1Deg) || !Number.isFinite(n1) || !Number.isFinite(n2)) {
    return { ok: false, code: "invalid-input" };
  }
  if (theta1Deg < 0 || theta1Deg > 90 || !(n1 > 0 && n2 > 0)) {
    return { ok: false, code: "invalid-input" };
  }
  if (theta1Deg === 0) return { ok: true, theta2Deg: 0 };
  if (n1 === n2) return { ok: true, theta2Deg: theta1Deg };
  const sinTheta2 = (n1 / n2) * Math.sin((theta1Deg * Math.PI) / 180);
  if (sinTheta2 > 1) {
    if (sinTheta2 - 1 < 1e-15) return { ok: true, theta2Deg: 90 };
    return { ok: false, code: "total-internal-reflection" };
  }
  return { ok: true, theta2Deg: (Math.asin(sinTheta2) * 180) / Math.PI };
}

/** Critical angle θc in degrees for total internal reflection, or null if n1 <= n2. */
export function criticalAngle(n1: number, n2: number): number | null {
  if (!Number.isFinite(n1) || !Number.isFinite(n2)) return null;
  if (!(n1 > 0 && n2 > 0) || n1 <= n2) return null;
  return (Math.asin(n2 / n1) * 180) / Math.PI;
}

/** Thin-lens image distance and magnification using exact decimals (meters). */
export function thinLensImage(focalLengthM: string, objectDistanceM: string): ThinLensResult {
  const f = parseDecimal(focalLengthM);
  const dObj = parseDecimal(objectDistanceM);
  if (!f || !dObj || f.isZero() || dObj.lte(0)) {
    return { ok: false, code: "invalid-input" };
  }
  const denom = dObj.minus(f);
  if (denom.isZero()) return { ok: false, code: "at-focal-point" };
  // 1/di = 1/f - 1/do = (do - f) / (f * do) => di = (f * do) / (do - f)
  const dImg = f.mul(dObj).div(denom);
  const mag = dImg.div(dObj).neg();
  const isReal = dImg.gt(0);
  const isInverted = mag.lt(0);
  return {
    ok: true,
    imageDistanceM: canonical(dImg),
    magnification: canonical(mag.isZero() ? new Decimal(0) : mag),
    imageType: isReal ? "real" : "virtual",
    orientation: isInverted ? "inverted" : "upright",
  };
}
