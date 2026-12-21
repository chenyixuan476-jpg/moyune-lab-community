import { Decimal, canonical, parseDecimal } from "../decimal.ts";

export const GROWTH_ASSUMPTIONS = [
  "Continuous deterministic models: exponential N(t) = N0·e^(r·t) and logistic N(t) = K / (1 + ((K - N0)/N0)·e^(-r·t)).",
  "N0 is initial population (>= 0), K is carrying capacity (> 0), r is intrinsic growth rate per unit time, and t is elapsed time (>= 0) in matching units.",
  "doublingTime(r) = ln(2) / r applies only to exponential growth with r > 0.",
  "Assumes homogeneous populations, constant r and K, no time lags, no stochastic extinction, and no migration or predation.",
];

const TWO = new Decimal(2);

/** Exponential growth or decay: N(t) = N0 · e^(r·t). */
export function exponentialGrowth(initial: string, rate: string, time: string): string | null {
  const n0 = parseDecimal(initial);
  const r = parseDecimal(rate);
  const t = parseDecimal(time);
  if (!n0 || !r || !t || n0.isNeg() || t.isNeg()) return null;
  if (n0.isZero()) return "0";
  try {
    const result = n0.mul(r.mul(t).exp());
    return result.isFinite() ? canonical(result) : null;
  } catch {
    return null;
  }
}

/** Logistic growth with carrying capacity K: N(t) = K / (1 + ((K - N0)/N0)·e^(-r·t)). */
export function logisticGrowth(
  initial: string,
  rate: string,
  carryingCapacity: string,
  time: string,
): string | null {
  const n0 = parseDecimal(initial);
  const r = parseDecimal(rate);
  const k = parseDecimal(carryingCapacity);
  const t = parseDecimal(time);
  if (!n0 || !r || !k || !t || n0.isNeg() || k.lte(0) || t.isNeg()) return null;
  if (n0.isZero()) return "0";
  if (n0.eq(k) || r.isZero() || t.isZero()) return canonical(n0);
  try {
    const decay = r.neg().mul(t).exp();
    if (!decay.isFinite()) return n0.gt(k) ? null : "0";
    const ratio = k.minus(n0).div(n0).mul(decay);
    const denom = new Decimal(1).plus(ratio);
    if (!denom.isFinite() || denom.lte(0)) return null;
    const result = k.div(denom);
    return result.isFinite() ? canonical(result) : null;
  } catch {
    return null;
  }
}

/** Exponential doubling time ln(2) / r, in the inverse unit of r. Requires r > 0. */
export function doublingTime(rate: string): string | null {
  const r = parseDecimal(rate);
  if (!r || r.lte(0)) return null;
  return canonical(TWO.ln().div(r));
}

/** Samples logisticGrowth from t = 0 through endTime inclusive. */
export function logisticCurve(
  initial: string,
  rate: string,
  carryingCapacity: string,
  endTime: string,
  count = 40,
): { t: string; n: string }[] | null {
  if (!Number.isInteger(count) || count < 2) return null;
  const end = parseDecimal(endTime);
  if (!end || end.isNeg()) return null;
  const first = logisticGrowth(initial, rate, carryingCapacity, "0");
  if (!first) return null;
  const points: { t: string; n: string }[] = [];
  for (let i = 0; i < count; i += 1) {
    const tText = canonical(end.mul(i).div(count - 1));
    const n = logisticGrowth(initial, rate, carryingCapacity, tText);
    if (!n) return null;
    points.push({ t: tText, n });
  }
  return points;
}
