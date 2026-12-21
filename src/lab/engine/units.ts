import { Decimal, canonical, parseDecimal } from "./decimal.ts";

export type MassUnit = "g" | "mg";
export type VolumeUnit = "L" | "mL" | "uL";
export type Quantity =
  | { kind: "mass"; value: string; unit: MassUnit }
  | { kind: "volume"; value: string; unit: VolumeUnit };

const MASS_IN_G: Record<MassUnit, string> = { g: "1", mg: "0.001" };
const VOLUME_IN_ML: Record<VolumeUnit, string> = { L: "1000", mL: "1", uL: "0.001" };

export function isMassUnit(unit: string): unit is MassUnit {
  return typeof unit === "string" && Object.hasOwn(MASS_IN_G, unit);
}

export function isVolumeUnit(unit: string): unit is VolumeUnit {
  return typeof unit === "string" && Object.hasOwn(VOLUME_IN_ML, unit);
}

export function massFactorInGrams(unit: MassUnit): Decimal | null {
  if (!isMassUnit(unit)) return null;
  return parseDecimal(MASS_IN_G[unit]);
}

export function volumeFactorInMilliliters(unit: VolumeUnit): Decimal | null {
  if (!isVolumeUnit(unit)) return null;
  return parseDecimal(VOLUME_IN_ML[unit]);
}

export function toGramsDecimal(value: string, unit: MassUnit): Decimal | null {
  const factor = massFactorInGrams(unit);
  const amount = parseDecimal(value);
  if (!amount || !factor) return null;
  return amount.mul(factor);
}

export function toMillilitersDecimal(value: string, unit: VolumeUnit): Decimal | null {
  const factor = volumeFactorInMilliliters(unit);
  const amount = parseDecimal(value);
  if (!amount || !factor) return null;
  return amount.mul(factor);
}

export function toGrams(value: string, unit: MassUnit): string | null {
  const grams = toGramsDecimal(value, unit);
  return grams ? canonical(grams) : null;
}

export function toMilliliters(value: string, unit: VolumeUnit): string | null {
  const ml = toMillilitersDecimal(value, unit);
  return ml ? canonical(ml) : null;
}

export function convertMass(value: string, from: MassUnit, to: MassUnit): string | null {
  const grams = toGramsDecimal(value, from);
  const targetFactor = massFactorInGrams(to);
  if (!grams || !targetFactor) return null;
  return canonical(grams.div(targetFactor));
}

export function convertVolume(value: string, from: VolumeUnit, to: VolumeUnit): string | null {
  const ml = toMillilitersDecimal(value, from);
  const targetFactor = volumeFactorInMilliliters(to);
  if (!ml || !targetFactor) return null;
  return canonical(ml.div(targetFactor));
}

export type SumResult =
  | { ok: true; kind: "mass"; grams: string }
  | { ok: true; kind: "volume"; milliliters: string }
  | { ok: false; code: "mixed-units" | "invalid-number" };

/** Same dimension only. Mass is never added to volume. */
export function addQuantities(items: Quantity[]): SumResult {
  if (!Array.isArray(items) || items.length === 0) return { ok: false, code: "invalid-number" };
  const kind = items[0].kind;
  if (kind !== "mass" && kind !== "volume") return { ok: false, code: "invalid-number" };
  if (items.some((item) => item.kind !== kind)) return { ok: false, code: "mixed-units" };
  let total = new Decimal(0);
  if (kind === "mass") {
    for (const item of items) {
      if (item.kind !== "mass") return { ok: false, code: "mixed-units" };
      const next = toGramsDecimal(item.value, item.unit);
      if (!next) return { ok: false, code: "invalid-number" };
      total = total.plus(next);
    }
    return { ok: true, kind: "mass", grams: canonical(total) };
  }
  for (const item of items) {
    if (item.kind !== "volume") return { ok: false, code: "mixed-units" };
    const next = toMillilitersDecimal(item.value, item.unit);
    if (!next) return { ok: false, code: "invalid-number" };
    total = total.plus(next);
  }
  return { ok: true, kind: "volume", milliliters: canonical(total) };
}
