import { Decimal, canonical, parseDecimal } from "../decimal.ts";

/** Water ion product Kw = 1.0 × 10⁻¹⁴ mol²/L² at 25 °C (pKw = 14). */
export const WATER_KW_25C = "1e-14";
export const WATER_PKW_25C = "14";

export const PH_ASSUMPTIONS = [
  "Definitions: pH = -log10([H+]) and [H+] = 10^(-pH), with concentrations in mol/L.",
  "Uses ideal activities (activity equals molar concentration). At high ionic strength or concentrated acid/base solutions, measured pH differs from these values.",
  "pOH = 14 - pH and strong acid/base calculations assume pure aqueous solution at 25 °C with Kw = 1e-14.",
  "strongAcidPh and strongBasePh model complete monoprotic dissociation plus water autoionization: [H+] (or [OH-]) = (c + √(c² + 4Kw)) / 2, so pure water (c = 0) gives pH 7 and very dilute acids stay below 7.",
  "Weak acids/bases, buffers, polyprotic species, CO2 absorption, and temperature shifts in Kw are not modeled.",
];

const KW = new Decimal(WATER_KW_25C);
const PKW = new Decimal(WATER_PKW_25C);
const FOUR_KW = KW.mul(4);
const TEN = new Decimal(10);

function autoionizedConcentration(c: Decimal): Decimal {
  return c.plus(c.mul(c).plus(FOUR_KW).sqrt()).div(2);
}

/** pH = -log10([H+]). Concentration must be strictly positive (mol/L). */
export function phFromHydronium(hMolPerL: string): string | null {
  const h = parseDecimal(hMolPerL);
  if (!h || h.lte(0)) return null;
  const ph = h.log(10).neg();
  return ph.isFinite() ? canonical(ph) : null;
}

/** [H+] = 10^(-pH), in mol/L. Returns null if the value overflows or underflows. */
export function hydroniumFromPh(ph: string): string | null {
  const p = parseDecimal(ph);
  if (!p) return null;
  try {
    const h = TEN.pow(p.neg());
    return h.isFinite() && h.gt(0) ? canonical(h) : null;
  } catch {
    return null;
  }
}

/** pOH = 14 - pH at 25 °C (Kw = 1e-14). */
export function pohFromPh(ph: string): string | null {
  const p = parseDecimal(ph);
  if (!p) return null;
  return canonical(PKW.minus(p));
}

/** pH of a monoprotic strong acid of concentration c (mol/L) at 25 °C, including water autoionization. */
export function strongAcidPh(concentrationMolPerL: string): string | null {
  const c = parseDecimal(concentrationMolPerL);
  if (!c || c.isNeg()) return null;
  const h = autoionizedConcentration(c);
  const ph = h.log(10).neg();
  return ph.isFinite() ? canonical(ph) : null;
}

/** pH of a monoprotic strong base of concentration c (mol/L) at 25 °C, including water autoionization. */
export function strongBasePh(concentrationMolPerL: string): string | null {
  const c = parseDecimal(concentrationMolPerL);
  if (!c || c.isNeg()) return null;
  const oh = autoionizedConcentration(c);
  const poh = oh.log(10).neg();
  const ph = PKW.minus(poh);
  return ph.isFinite() ? canonical(ph) : null;
}
