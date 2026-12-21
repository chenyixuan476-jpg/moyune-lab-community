import Decimal from "decimal.js";

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_EVEN });

const NUMERIC = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

export function parseDecimal(input: string): Decimal | null {
  if (typeof input !== "string") return null;
  const text = input.trim();
  if (!NUMERIC.test(text)) return null;
  try {
    const value = new Decimal(text);
    return value.isFinite() ? value : null;
  } catch {
    return null;
  }
}

/** Fixed-point string. Avoids binary float and keeps trailing exact decimals. */
export function canonical(value: Decimal): string {
  if (!value.isFinite()) return "NaN";
  if (value.isZero()) return "0";
  const abs = value.abs();
  if (abs.gte("1e-12") && abs.lt("1e15")) {
    const fixed = value.toSignificantDigits(18).toFixed();
    if (!fixed.includes("e") && !fixed.includes("E")) {
      return fixed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
    }
  }
  return value.toSignificantDigits(18).toString();
}

export function quantize(value: Decimal, step: string): Decimal | null {
  if (!value.isFinite()) return null;
  const size = parseDecimal(step);
  if (!size || size.lte(0)) return null;
  return value.div(size).toDecimalPlaces(0, Decimal.ROUND_HALF_EVEN).mul(size);
}

export function quantizedString(input: string, step: string): string | null {
  const value = parseDecimal(input);
  if (!value) return null;
  const stepped = quantize(value, step);
  if (!stepped) return null;
  return canonical(stepped);
}

export function addExact(a: string, b: string): string | null {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right) return null;
  return canonical(left.plus(right));
}

export function subtractExact(a: string, b: string): string | null {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right) return null;
  return canonical(left.minus(right));
}

export function multiplyExact(a: string, b: string): string | null {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right) return null;
  return canonical(left.mul(right));
}

export function divideExact(a: string, b: string): string | null {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  if (!left || !right || right.isZero()) return null;
  return canonical(left.div(right));
}

export function bump(input: string, step: string, direction: -1 | 1): string | null {
  const value = parseDecimal(input);
  const size = parseDecimal(step);
  if (!value || !size || size.lte(0)) return null;
  if (direction !== -1 && direction !== 1) return null;
  return canonical(value.plus(size.mul(direction)));
}

export { Decimal };
