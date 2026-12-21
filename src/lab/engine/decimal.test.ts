import { test } from "node:test";
import { equal, ok } from "node:assert/strict";
import {
  addExact,
  bump,
  canonical,
  divideExact,
  multiplyExact,
  parseDecimal,
  quantize,
  quantizedString,
  subtractExact,
} from "./decimal.ts";

test("addExact keeps decimal sums that binary floats distort", () => {
  equal(addExact("0.1", "0.2"), "0.3");
  equal(addExact("0.10", "0.20"), "0.3");
  equal(addExact("-0.1", "0.1"), "0");
  equal(addExact("1e2", "1"), "101");
  equal(addExact("+2", "3"), "5");
  equal(addExact("  1.50 ", "0.50"), "2");
});

test("addExact returns null for text that is not a finite number", () => {
  equal(addExact("0.1", "abc"), null);
  equal(addExact("", "1"), null);
  equal(addExact("   ", "1"), null);
  equal(addExact("Infinity", "1"), null);
  equal(addExact("NaN", "1"), null);
  equal(addExact("1.2.3", "1"), null);
  equal(addExact("1", "--2"), null);
});

test("parseDecimal and canonical trim zeros without changing the value", () => {
  const trimmed = parseDecimal("  1.50 ");
  ok(trimmed);
  if (!trimmed) return;
  equal(canonical(trimmed), "1.5");
  const zero = parseDecimal("-0");
  ok(zero);
  if (!zero) return;
  equal(canonical(zero), "0");
  equal(parseDecimal(""), null);
  equal(parseDecimal("1e"), null);
});

test("quantize uses half-even rounding and refuses a bad step", () => {
  const twoAndHalf = parseDecimal("2.5");
  const threeAndHalf = parseDecimal("3.5");
  const half = parseDecimal("0.5");
  const oneAndHalf = parseDecimal("1.5");
  ok(twoAndHalf && threeAndHalf && half && oneAndHalf);
  if (!twoAndHalf || !threeAndHalf || !half || !oneAndHalf) return;
  const q2 = quantize(twoAndHalf, "1");
  const q3 = quantize(threeAndHalf, "1");
  const q0 = quantize(half, "1");
  const q1 = quantize(oneAndHalf, "1");
  ok(q2 && q3 && q0 && q1);
  if (!q2 || !q3 || !q0 || !q1) return;
  equal(canonical(q2), "2");
  equal(canonical(q3), "4");
  equal(canonical(q0), "0");
  equal(canonical(q1), "2");
  equal(quantize(twoAndHalf, "0"), null);
  equal(quantize(twoAndHalf, "-1"), null);
  equal(quantize(twoAndHalf, "nope"), null);
  equal(quantizedString("1.25", "0.1"), "1.2");
  equal(quantizedString("1.35", "0.1"), "1.4");
  equal(quantizedString("2", "0"), null);
  equal(quantizedString("nope", "1"), null);
  equal(quantizedString("1", "abc"), null);
});

test("bump steps by a positive amount and rejects a bad step", () => {
  equal(bump("1.0", "0.1", 1), "1.1");
  equal(bump("1", "0.1", -1), "0.9");
  equal(bump("0", "0.1", -1), "-0.1");
  equal(bump("x", "0.1", 1), null);
  equal(bump("1", "", 1), null);
  equal(bump("1", "0", 1), null);
  equal(bump("1", "-0.1", 1), null);
  equal(bump("1", "0.1", 2 as unknown as -1 | 1), null);
});

test("subtractExact, multiplyExact, and divideExact avoid binary float error", () => {
  equal(subtractExact("0.3", "0.1"), "0.2");
  equal(multiplyExact("0.1", "0.2"), "0.02");
  equal(divideExact("1", "8"), "0.125");
  equal(divideExact("1", "0"), null);
  equal(divideExact("1", "-0"), null);
  equal(subtractExact("x", "1"), null);
  equal(multiplyExact("1", "NaN"), null);
  equal(parseDecimal(123 as unknown as string), null);
  equal(parseDecimal(null as unknown as string), null);
});
