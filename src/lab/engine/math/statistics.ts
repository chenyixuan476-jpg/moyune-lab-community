import { Decimal, canonical, parseDecimal } from "../decimal.ts";

export const STATISTICS_ASSUMPTIONS = [
  "Computes exact-decimal descriptive statistics over numeric strings with no assumed unit conversion; all inputs must already share the same unit.",
  "mean requires at least 1 observation; populationStdDev divides squared deviations by n (n >= 1); sampleStdDev uses Bessel's correction and divides by n - 1 (n >= 2).",
  "percentError = |measured - accepted| / |accepted| × 100%, requiring accepted != 0.",
  "Assumes ungrouped, equally weighted independent measurements; systematic bias and outlier detection are not modeled.",
];

const HUNDRED = new Decimal(100);

function parseAll(values: string[]): Decimal[] | null {
  if (!Array.isArray(values) || values.length === 0) return null;
  const parsed: Decimal[] = [];
  for (const text of values) {
    const num = parseDecimal(text);
    if (!num) return null;
    parsed.push(num);
  }
  return parsed;
}

function sumOfSquaredDeviations(parsed: Decimal[]): Decimal {
  let sum = new Decimal(0);
  for (const x of parsed) sum = sum.plus(x);
  const avg = sum.div(parsed.length);
  let ssd = new Decimal(0);
  for (const x of parsed) {
    const diff = x.minus(avg);
    ssd = ssd.plus(diff.mul(diff));
  }
  return ssd;
}

/** Arithmetic mean of one or more decimal measurements. */
export function mean(values: string[]): string | null {
  const parsed = parseAll(values);
  if (!parsed) return null;
  let sum = new Decimal(0);
  for (const x of parsed) sum = sum.plus(x);
  return canonical(sum.div(parsed.length));
}

/** Population standard deviation (divides by n). Requires at least 1 measurement. */
export function populationStdDev(values: string[]): string | null {
  const parsed = parseAll(values);
  if (!parsed) return null;
  const ssd = sumOfSquaredDeviations(parsed);
  return canonical(ssd.div(parsed.length).sqrt());
}

/** Sample standard deviation with Bessel's correction (divides by n - 1). Requires at least 2 measurements. */
export function sampleStdDev(values: string[]): string | null {
  const parsed = parseAll(values);
  if (!parsed || parsed.length < 2) return null;
  const ssd = sumOfSquaredDeviations(parsed);
  return canonical(ssd.div(parsed.length - 1).sqrt());
}

/** Percent error |measured - accepted| / |accepted| × 100. Returns null when accepted is 0. */
export function percentError(measured: string, accepted: string): string | null {
  const m = parseDecimal(measured);
  const a = parseDecimal(accepted);
  if (!m || !a || a.isZero()) return null;
  return canonical(m.minus(a).abs().div(a.abs()).mul(HUNDRED));
}
