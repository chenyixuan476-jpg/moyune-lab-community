import { canonical, parseDecimal } from "../decimal.ts";

export const ENZYME_ASSUMPTIONS = [
  "Michaelis–Menten model: v = Vmax [S] / (Km + [S]).",
  "Initial rate, steady state, single substrate, no inhibitor.",
  "Temperature and pH are not modeled; this is not a prediction of actual intracellular rates."
];

export function michaelisMenten(vmax: string, km: string, substrate: string): string | null {
  const max = parseDecimal(vmax);
  const constant = parseDecimal(km);
  const s = parseDecimal(substrate);
  if (!max || !constant || !s || max.isNeg() || constant.lte(0) || s.isNeg()) return null;
  return canonical(max.mul(s).div(constant.plus(s)));
}

export function enzymeCurve(vmax: string, km: string, count = 40): { s: string; v: string }[] | null {
  if (!Number.isInteger(count) || count < 2) return null;
  const max = parseDecimal(vmax);
  const constant = parseDecimal(km);
  if (!max || !constant || max.isNeg() || constant.lte(0)) return null;
  const points: { s: string; v: string }[] = [];
  for (let i = 0; i < count; i += 1) {
    const sText = canonical(constant.mul(4).mul(i).div(count - 1));
    const v = michaelisMenten(vmax, km, sText);
    if (!v) return null;
    points.push({ s: sText, v });
  }
  return points;
}
