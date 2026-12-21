import { Decimal, canonical, parseDecimal } from "../decimal.ts";
import {
  isVolumeUnit,
  toMillilitersDecimal,
  volumeFactorInMilliliters,
  type VolumeUnit,
} from "../units.ts";

/** Exact SI 2019 molar gas constant R = 8.314462618 kPa·L/(mol·K) (= J/(mol·K)). */
export const GAS_CONSTANT_R = "8.314462618";

export const IDEAL_GAS_ASSUMPTIONS = [
  "Ideal gas law: PV = nRT with exact SI 2019 constant R = 8.314462618 kPa·L/(mol·K).",
  "Units: pressure in kPa, volume in L / mL / uL (converted via units.ts), amount in mol, and absolute temperature in kelvin (K).",
  "Assumes point particles with negligible volume and no intermolecular forces.",
  "Breaks down at high pressure, low temperature, or near phase transitions; real gases require models such as van der Waals.",
];

export type IdealGasFailure = { ok: false; code: "invalid-number" | "non-positive" };
export type IdealGasResult<T> = ({ ok: true } & T) | IdealGasFailure;

const R = new Decimal(GAS_CONSTANT_R);

function readPositiveLiters(value: string, unit: string) {
  if (!isVolumeUnit(unit)) return { ok: false as const, code: "invalid-number" as const };
  const amount = parseDecimal(value);
  if (!amount) return { ok: false as const, code: "invalid-number" as const };
  if (amount.lte(0)) return { ok: false as const, code: "non-positive" as const };
  const ml = toMillilitersDecimal(value, unit);
  if (!ml) return { ok: false as const, code: "invalid-number" as const };
  return { ok: true as const, liters: ml.div(1000) };
}

/** P = nRT / V, in kPa. Zero moles is allowed and yields 0 kPa. */
export function idealGasPressure(
  moles: string,
  tempK: string,
  volume: string,
  volumeUnit: VolumeUnit,
): IdealGasResult<{ pressureKPa: string }> {
  const n = parseDecimal(moles);
  const t = parseDecimal(tempK);
  if (!n || !t) return { ok: false, code: "invalid-number" };
  if (n.isNeg() || t.lte(0)) return { ok: false, code: "non-positive" };
  const vol = readPositiveLiters(volume, volumeUnit);
  if (!vol.ok) return vol;
  return { ok: true, pressureKPa: canonical(n.mul(R).mul(t).div(vol.liters)) };
}

/** V = nRT / P, reported in outUnit. Zero moles is allowed and yields 0. */
export function idealGasVolume(
  moles: string,
  tempK: string,
  pressureKPa: string,
  outUnit: VolumeUnit = "L",
): IdealGasResult<{ volume: string; unit: VolumeUnit }> {
  if (!isVolumeUnit(outUnit)) return { ok: false, code: "invalid-number" };
  const n = parseDecimal(moles);
  const t = parseDecimal(tempK);
  const p = parseDecimal(pressureKPa);
  if (!n || !t || !p) return { ok: false, code: "invalid-number" };
  if (n.isNeg() || t.lte(0) || p.lte(0)) return { ok: false, code: "non-positive" };
  const factorMl = volumeFactorInMilliliters(outUnit);
  if (!factorMl || factorMl.lte(0)) return { ok: false, code: "invalid-number" };
  const ml = n.mul(R).mul(t).div(p).mul(1000);
  return { ok: true, volume: canonical(ml.div(factorMl)), unit: outUnit };
}

/** n = PV / RT, in mol. Zero pressure is allowed and yields 0 mol. */
export function idealGasMoles(
  pressureKPa: string,
  volume: string,
  volumeUnit: VolumeUnit,
  tempK: string,
): IdealGasResult<{ moles: string }> {
  const p = parseDecimal(pressureKPa);
  const t = parseDecimal(tempK);
  if (!p || !t) return { ok: false, code: "invalid-number" };
  if (p.isNeg() || t.lte(0)) return { ok: false, code: "non-positive" };
  const vol = readPositiveLiters(volume, volumeUnit);
  if (!vol.ok) return vol;
  return { ok: true, moles: canonical(p.mul(vol.liters).div(R.mul(t))) };
}

/** T = PV / nR, in K. Pressure, volume, and moles must all be positive. */
export function idealGasTemperature(
  pressureKPa: string,
  volume: string,
  volumeUnit: VolumeUnit,
  moles: string,
): IdealGasResult<{ tempK: string }> {
  const p = parseDecimal(pressureKPa);
  const n = parseDecimal(moles);
  if (!p || !n) return { ok: false, code: "invalid-number" };
  if (p.lte(0) || n.lte(0)) return { ok: false, code: "non-positive" };
  const vol = readPositiveLiters(volume, volumeUnit);
  if (!vol.ok) return vol;
  return { ok: true, tempK: canonical(p.mul(vol.liters).div(n.mul(R))) };
}
