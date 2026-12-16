import { canonical, parseDecimal, quantize } from "../decimal.ts";
/** Virtual balance only: abstract sample masses, not chemical recipes. */
export const BALANCE_ASSUMPTIONS = ["Ideal digital balance with 1 mg display resolution and half-even rounding.", "No physical measurement uncertainty is modeled."];
export function balanceReadingMg(grossMg: string, tareMg = "0"): string | null {
  const gross = parseDecimal(grossMg);
  const tare = parseDecimal(tareMg);
  if (!gross || !tare || gross.lt(0) || tare.lt(0) || gross.gt("1000000") || tare.gt("1000000")) return null;
  return canonical(quantize(gross.minus(tare), "1"));
}
