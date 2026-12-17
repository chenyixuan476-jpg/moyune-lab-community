import { canonical, parseDecimal } from "./decimal.ts";

export type MassUnit = "g" | "mg";
export type VolumeUnit = "L" | "mL" | "uL";
export type Quantity =
  | { kind: "mass"; value: string; unit: MassUnit }
  | { kind: "volume"; value: string; unit: VolumeUnit };

const MASS_IN_G: Record<MassUnit, string> = { g: "1", mg: "0.001" };
const VOLUME_IN_ML: Record<VolumeUnit, string> = { L: "1000", mL: "1", uL: "0.001" };

export function toGrams(value: string, unit: MassUnit): string | null {
  const perUnit = MASS_IN_G[unit];
  if (perUnit === undefined) return null;
  const amount = parseDecimal(value);
  const factor = parseDecimal(perUnit);
  if (!amount || !factor) return null;
  return canonical(amount.mul(factor));
}

export function toMilliliters(value: string, unit: VolumeUnit): string | null {
  const perUnit = VOLUME_IN_ML[unit];
  if (perUnit === undefined) return null;
  const amount = parseDecimal(value);
  const factor = parseDecimal(perUnit);
  if (!amount || !factor) return null;
  return canonical(amount.mul(factor));
}

export type SumResult =
  | { ok: true; kind: "mass"; grams: string }
  | { ok: true; kind: "volume"; milliliters: string }
  | { ok: false; code: "mixed-units" | "invalid-number" };

/** Same dimension only. Mass is never added to volume. */
export function addQuantities(items: Quantity[]): SumResult {
  if (items.length === 0) return { ok: false, code: "invalid-number" };
  const kind = items[0].kind;
  if (items.some((item) => item.kind !== kind)) return { ok: false, code: "mixed-units" };
  if (kind === "mass") {
    let total = parseDecimal("0");
    if (!total) return { ok: false, code: "invalid-number" };
    for (const item of items) {
      if (item.kind !== "mass") return { ok: false, code: "mixed-units" };
      const grams = toGrams(item.value, item.unit);
      const next = grams ? parseDecimal(grams) : null;
      if (!next) return { ok: false, code: "invalid-number" };
      total = total.plus(next);
    }
    return { ok: true, kind: "mass", grams: canonical(total) };
  }
  let total = parseDecimal("0");
  if (!total) return { ok: false, code: "invalid-number" };
  for (const item of items) {
    if (item.kind !== "volume") return { ok: false, code: "mixed-units" };
    const ml = toMilliliters(item.value, item.unit);
    const next = ml ? parseDecimal(ml) : null;
    if (!next) return { ok: false, code: "invalid-number" };
    total = total.plus(next);
  }
  return { ok: true, kind: "volume", milliliters: canonical(total) };
}
