import { Decimal, canonical, parseDecimal } from "../decimal.ts";

export const HARDY_WEINBERG_ASSUMPTIONS = [
  "Single biallelic autosomal locus with allele frequencies p + q = 1 and equilibrium genotype frequencies p² (AA), 2pq (Aa), and q² (aa).",
  "Assumes an infinitely large, randomly mating population with no mutation, migration, natural selection, or genetic drift.",
  "hardyWeinbergFromCounts estimates p from observed genotype counts (2·nAA + nAa) / (2·N) and returns the expected Hardy–Weinberg counts for the same sample size N.",
  "Deviation between observed and expected counts must be evaluated with a statistical test (e.g. chi-square), not assumed by eye.",
];

const ONE = new Decimal(1);
const TWO = new Decimal(2);

export type HardyWeinbergFrequencies = {
  p: string;
  q: string;
  aaDom: string;
  het: string;
  aaRec: string;
};

export type HardyWeinbergFromCounts = {
  total: string;
  p: string;
  q: string;
  expected: {
    aaDom: string;
    het: string;
    aaRec: string;
  };
};

/** Genotype frequencies p², 2pq, q² for dominant allele frequency p in [0, 1]. */
export function hardyWeinbergFrequencies(pInput: string): HardyWeinbergFrequencies | null {
  const p = parseDecimal(pInput);
  if (!p || p.isNeg() || p.gt(ONE)) return null;
  const q = ONE.minus(p);
  return {
    p: canonical(p),
    q: canonical(q),
    aaDom: canonical(p.mul(p)),
    het: canonical(TWO.mul(p).mul(q)),
    aaRec: canonical(q.mul(q)),
  };
}

function parseCount(input: string): Decimal | null {
  const value = parseDecimal(input);
  if (!value || value.isNeg() || !value.isInteger()) return null;
  return value;
}

/** Estimates p, q, and expected Hardy–Weinberg counts from non-negative integer counts (AA, Aa, aa). */
export function hardyWeinbergFromCounts(
  aaDomCount: string,
  hetCount: string,
  aaRecCount: string,
): HardyWeinbergFromCounts | null {
  const aaDom = parseCount(aaDomCount);
  const het = parseCount(hetCount);
  const aaRec = parseCount(aaRecCount);
  if (!aaDom || !het || !aaRec) return null;
  const total = aaDom.plus(het).plus(aaRec);
  if (total.isZero()) return null;
  const p = TWO.mul(aaDom).plus(het).div(TWO.mul(total));
  const q = ONE.minus(p);
  return {
    total: canonical(total),
    p: canonical(p),
    q: canonical(q),
    expected: {
      aaDom: canonical(total.mul(p).mul(p)),
      het: canonical(total.mul(TWO).mul(p).mul(q)),
      aaRec: canonical(total.mul(q).mul(q)),
    },
  };
}
