import { Decimal, canonical, parseDecimal } from "../decimal.ts";
import {
  isVolumeUnit,
  toMillilitersDecimal,
  volumeFactorInMilliliters,
  type VolumeUnit,
} from "../units.ts";

export const DILUTION_ASSUMPTIONS = [
  "Single solute and the dilution identity C1·V1 = C2·V2. Concentration units must already match on both sides (mol/L with mol/L, or g/L with g/L); this module does not convert them.",
  "Volumes are L, mL, or µL (written uL in code) and are converted with the shared unit table before the product is taken.",
  "Ideal mixing: the measured volumes are the volumes in the formula. Temperature, density change, and chemical reaction are ignored.",
  "A zero stock concentration stays zero when solving for C2. Solving for a volume requires both concentrations to be positive. The formula is algebraic, so a result with C2 greater than C1 describes concentration, not dilution.",
];

export type DilutionFailure = { ok: false; code: "invalid-number" | "non-positive" };
export type DilutionResult<T> = ({ ok: true } & T) | DilutionFailure;

export type DilutionPrepResult =
  | {
      ok: true;
      stockVolume: string;
      stockUnit: VolumeUnit;
      solventVolume: string;
      solventUnit: VolumeUnit;
    }
  | { ok: false; code: "invalid-number" | "non-positive" | "not-a-dilution" };

function readPositiveMl(value: string, unit: string) {
  if (!isVolumeUnit(unit)) return { ok: false as const, code: "invalid-number" as const };
  const amount = parseDecimal(value);
  if (!amount) return { ok: false as const, code: "invalid-number" as const };
  if (amount.lte(0)) return { ok: false as const, code: "non-positive" as const };
  const ml = toMillilitersDecimal(value, unit);
  if (!ml) return { ok: false as const, code: "invalid-number" as const };
  return { ok: true as const, ml };
}

function mlToUnit(ml: Decimal, unit: string): string | null {
  if (!isVolumeUnit(unit)) return null;
  const factor = volumeFactorInMilliliters(unit);
  if (!factor || factor.lte(0)) return null;
  return canonical(ml.div(factor));
}

/** C2 = C1·V1 / V2. A zero stock concentration is allowed and stays zero. */
export function dilutedConcentration(
  c1: string,
  v1: string,
  v1Unit: VolumeUnit,
  v2: string,
  v2Unit: VolumeUnit,
): DilutionResult<{ concentration: string }> {
  const concentration = parseDecimal(c1);
  if (!concentration) return { ok: false, code: "invalid-number" };
  if (concentration.isNeg()) return { ok: false, code: "non-positive" };
  const left = readPositiveMl(v1, v1Unit);
  if (!left.ok) return left;
  const right = readPositiveMl(v2, v2Unit);
  if (!right.ok) return right;
  return { ok: true, concentration: canonical(concentration.mul(left.ml).div(right.ml)) };
}

/** V2 = C1·V1 / C2, reported in outUnit. Both concentrations must be positive. */
export function dilutedVolume(
  c1: string,
  v1: string,
  v1Unit: VolumeUnit,
  c2: string,
  outUnit: VolumeUnit,
): DilutionResult<{ volume: string; unit: VolumeUnit }> {
  if (!isVolumeUnit(outUnit)) return { ok: false, code: "invalid-number" };
  const stock = parseDecimal(c1);
  const target = parseDecimal(c2);
  if (!stock || !target) return { ok: false, code: "invalid-number" };
  if (stock.lte(0) || target.lte(0)) return { ok: false, code: "non-positive" };
  const left = readPositiveMl(v1, v1Unit);
  if (!left.ok) return left;
  const volume = mlToUnit(left.ml.mul(stock).div(target), outUnit);
  if (!volume) return { ok: false, code: "invalid-number" };
  return { ok: true, volume, unit: outUnit };
}

/**
 * Bench recipe for diluting stock C1 to target C2 in final volume V2:
 * V1 = C2·V2 / C1 and V_solvent = V2 - V1 (under ideal mixing).
 * Rejects C2 > C1 because that requires concentration, not dilution.
 */
export function dilutionPrep(
  c1: string,
  c2: string,
  v2: string,
  v2Unit: VolumeUnit,
  stockUnit: VolumeUnit = v2Unit,
): DilutionPrepResult {
  if (!isVolumeUnit(stockUnit)) return { ok: false, code: "invalid-number" };
  const stock = parseDecimal(c1);
  const target = parseDecimal(c2);
  if (!stock || !target) return { ok: false, code: "invalid-number" };
  if (stock.lte(0) || target.isNeg()) return { ok: false, code: "non-positive" };
  if (target.gt(stock)) return { ok: false, code: "not-a-dilution" };
  const finalVol = readPositiveMl(v2, v2Unit);
  if (!finalVol.ok) return finalVol;
  const stockMl = finalVol.ml.mul(target).div(stock);
  const solventMl = finalVol.ml.minus(stockMl);
  const stockVolume = mlToUnit(stockMl, stockUnit);
  const solventVolume = mlToUnit(solventMl, v2Unit);
  if (!stockVolume || !solventVolume) return { ok: false, code: "invalid-number" };
  return {
    ok: true,
    stockVolume,
    stockUnit,
    solventVolume,
    solventUnit: v2Unit,
  };
}
