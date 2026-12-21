import { Decimal, canonical, parseDecimal } from "../decimal.ts";

export const OHM_ASSUMPTIONS = [
  "Ideal ohmic resistors under steady DC conditions: V = I·R, I = V / R, R = V / I, and P = V·I.",
  "Units: voltage in volts (V), current in amperes (A), resistance in ohms (Ω), and power in watts (W).",
  "Resistance must be strictly positive (passive ideal resistor). Voltage and current may be negative to represent reversed polarity or direction, but ohmResistance requires V and I to share the same sign.",
  "equivalentResistance supports series (R = ΣRi) and parallel (1/R = Σ(1/Ri)) networks of positive resistors only.",
  "Temperature-dependent resistance, wire resistance, reactance (AC circuits), and non-ohmic devices such as diodes are not modeled.",
];

export type ConnectionMode = "series" | "parallel";

/** I = V / R, in amperes (A). Resistance must be strictly positive. */
export function ohmCurrent(voltageV: string, resistanceOhm: string): string | null {
  const v = parseDecimal(voltageV);
  const r = parseDecimal(resistanceOhm);
  if (!v || !r || r.lte(0)) return null;
  return canonical(v.div(r));
}

/** V = I · R, in volts (V). Resistance must be strictly positive. */
export function ohmVoltage(currentA: string, resistanceOhm: string): string | null {
  const i = parseDecimal(currentA);
  const r = parseDecimal(resistanceOhm);
  if (!i || !r || r.lte(0)) return null;
  return canonical(i.mul(r));
}

/** R = V / I, in ohms (Ω). Current must be nonzero and V/I must be strictly positive. */
export function ohmResistance(voltageV: string, currentA: string): string | null {
  const v = parseDecimal(voltageV);
  const i = parseDecimal(currentA);
  if (!v || !i || i.isZero()) return null;
  const r = v.div(i);
  if (r.lte(0)) return null;
  return canonical(r);
}

/** Electrical power P = V · I, in watts (W). */
export function electricalPower(voltageV: string, currentA: string): string | null {
  const v = parseDecimal(voltageV);
  const i = parseDecimal(currentA);
  if (!v || !i) return null;
  return canonical(v.mul(i));
}

/** Equivalent resistance of positive resistors in series or parallel, in ohms (Ω). */
export function equivalentResistance(
  resistorsOhm: string[],
  mode: ConnectionMode,
): string | null {
  if (!Array.isArray(resistorsOhm) || resistorsOhm.length === 0) return null;
  if (mode !== "series" && mode !== "parallel") return null;
  const parsed: Decimal[] = [];
  for (const text of resistorsOhm) {
    const r = parseDecimal(text);
    if (!r || r.lte(0)) return null;
    parsed.push(r);
  }
  if (mode === "series") {
    let total = new Decimal(0);
    for (const r of parsed) total = total.plus(r);
    return canonical(total);
  }
  let reciprocalSum = new Decimal(0);
  const one = new Decimal(1);
  for (const r of parsed) reciprocalSum = reciprocalSum.plus(one.div(r));
  return canonical(one.div(reciprocalSum));
}
