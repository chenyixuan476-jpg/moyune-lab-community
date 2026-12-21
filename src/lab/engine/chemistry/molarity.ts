import { canonical, parseDecimal } from "../decimal.ts";
import {
  isMassUnit,
  isVolumeUnit,
  massFactorInGrams,
  toGramsDecimal,
  toMillilitersDecimal,
  type MassUnit,
  type VolumeUnit,
} from "../units.ts";

export const MOLARITY_ASSUMPTIONS = [
  "Single solute in an ideal solution: n = m / M and c = n / V, where m is mass (g), M is molar mass (g/mol), n is amount of substance (mol), V is final solution volume (L), and c is molarity (mol/L).",
  "Mass units (g, mg) and volume units (L, mL, uL) are converted using the shared unit table in units.ts.",
  "V is the final total volume of the solution, not the volume of solvent added before dissolving the solute.",
  "Temperature expansion, hydration/solvation heat, density change, and incomplete dissolution or solubility limits are not modeled.",
];

export type MolarityFailure = { ok: false; code: "invalid-number" | "non-positive" };
export type MolarityResult<T> = ({ ok: true } & T) | MolarityFailure;

function readPositiveLiters(value: string, unit: string) {
  if (!isVolumeUnit(unit)) return { ok: false as const, code: "invalid-number" as const };
  const amount = parseDecimal(value);
  if (!amount) return { ok: false as const, code: "invalid-number" as const };
  if (amount.lte(0)) return { ok: false as const, code: "non-positive" as const };
  const ml = toMillilitersDecimal(value, unit);
  if (!ml) return { ok: false as const, code: "invalid-number" as const };
  return { ok: true as const, liters: ml.div(1000) };
}

function readNonNegativeGrams(value: string, unit: string) {
  if (!isMassUnit(unit)) return { ok: false as const, code: "invalid-number" as const };
  const amount = parseDecimal(value);
  if (!amount) return { ok: false as const, code: "invalid-number" as const };
  if (amount.isNeg()) return { ok: false as const, code: "non-positive" as const };
  const grams = toGramsDecimal(value, unit);
  if (!grams) return { ok: false as const, code: "invalid-number" as const };
  return { ok: true as const, grams };
}

/** Amount of substance n = m / M, in mol. Zero mass is allowed and yields 0 mol. */
export function molesFromMass(
  mass: string,
  massUnit: MassUnit,
  molarMassGPerMol: string,
): MolarityResult<{ moles: string }> {
  const m = readNonNegativeGrams(mass, massUnit);
  if (!m.ok) return m;
  const molarMass = parseDecimal(molarMassGPerMol);
  if (!molarMass) return { ok: false, code: "invalid-number" };
  if (molarMass.lte(0)) return { ok: false, code: "non-positive" };
  return { ok: true, moles: canonical(m.grams.div(molarMass)) };
}

/** Solute mass m = c · V · M needed to reach molarity c (mol/L) in final volume V. */
export function massForMolarity(
  molarityMolPerL: string,
  volume: string,
  volumeUnit: VolumeUnit,
  molarMassGPerMol: string,
  outUnit: MassUnit = "g",
): MolarityResult<{ mass: string; unit: MassUnit }> {
  if (!isMassUnit(outUnit)) return { ok: false, code: "invalid-number" };
  const c = parseDecimal(molarityMolPerL);
  const molarMass = parseDecimal(molarMassGPerMol);
  if (!c || !molarMass) return { ok: false, code: "invalid-number" };
  if (c.isNeg() || molarMass.lte(0)) return { ok: false, code: "non-positive" };
  const vol = readPositiveLiters(volume, volumeUnit);
  if (!vol.ok) return vol;
  const factor = massFactorInGrams(outUnit);
  if (!factor || factor.lte(0)) return { ok: false, code: "invalid-number" };
  return { ok: true, mass: canonical(c.mul(vol.liters).mul(molarMass).div(factor)), unit: outUnit };
}

/** Molar concentration c = m / (M · V), in mol/L. */
export function molarityFromMass(
  mass: string,
  massUnit: MassUnit,
  molarMassGPerMol: string,
  volume: string,
  volumeUnit: VolumeUnit,
): MolarityResult<{ molarity: string }> {
  const m = readNonNegativeGrams(mass, massUnit);
  if (!m.ok) return m;
  const molarMass = parseDecimal(molarMassGPerMol);
  if (!molarMass) return { ok: false, code: "invalid-number" };
  if (molarMass.lte(0)) return { ok: false, code: "non-positive" };
  const vol = readPositiveLiters(volume, volumeUnit);
  if (!vol.ok) return vol;
  return { ok: true, molarity: canonical(m.grams.div(molarMass.mul(vol.liters))) };
}
