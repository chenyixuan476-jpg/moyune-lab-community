import { test } from "node:test";
import { deepEqual, equal, ok } from "node:assert/strict";
import {
  GAS_CONSTANT_R,
  IDEAL_GAS_ASSUMPTIONS,
  idealGasMoles,
  idealGasPressure,
  idealGasTemperature,
  idealGasVolume,
} from "./idealGas.ts";

function assertCloseText(actual: string, expected: number, tolerance = 1e-10): void {
  const value = Number(actual);
  ok(Number.isFinite(value));
  ok(Math.abs(value - expected) < tolerance);
}

test("idealGas functions agree on STP molar volume (~22.711 L at 100 kPa, 273.15 K)", () => {
  equal(GAS_CONSTANT_R, "8.314462618");
  const vol = idealGasVolume("1", "273.15", "100", "L");
  ok(vol.ok);
  if (!vol.ok) return;
  equal(vol.unit, "L");
  assertCloseText(vol.volume, (8.314462618 * 273.15) / 100);

  const volMl = idealGasVolume("1", "273.15", "100", "mL");
  ok(volMl.ok);
  if (!volMl.ok) return;
  assertCloseText(volMl.volume, 8.314462618 * 273.15 * 10);

  const p = idealGasPressure("1", "273.15", vol.volume, "L");
  ok(p.ok);
  if (!p.ok) return;
  assertCloseText(p.pressureKPa, 100, 1e-9);

  const n = idealGasMoles("100", volMl.volume, "mL", "273.15");
  ok(n.ok);
  if (!n.ok) return;
  assertCloseText(n.moles, 1, 1e-11);

  const t = idealGasTemperature("100", vol.volume, "L", "1");
  ok(t.ok);
  if (!t.ok) return;
  assertCloseText(t.tempK, 273.15, 1e-9);
});

test("idealGas allows zero moles/pressure boundaries and rejects invalid inputs", () => {
  deepEqual(idealGasPressure("0", "300", "1", "L"), { ok: true, pressureKPa: "0" });
  deepEqual(idealGasVolume("0", "300", "100", "mL"), { ok: true, volume: "0", unit: "mL" });
  deepEqual(idealGasMoles("0", "1", "L", "300"), { ok: true, moles: "0" });

  deepEqual(idealGasPressure("1", "0", "1", "L"), { ok: false, code: "non-positive" });
  deepEqual(idealGasPressure("1", "300", "0", "L"), { ok: false, code: "non-positive" });
  deepEqual(idealGasPressure("1", "300", "1", "gal" as "L"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(idealGasVolume("1", "300", "0", "L"), { ok: false, code: "non-positive" });
  deepEqual(idealGasVolume("1", "300", "100", "toString" as "L"), {
    ok: false,
    code: "invalid-number",
  });
  deepEqual(idealGasTemperature("0", "1", "L", "1"), { ok: false, code: "non-positive" });
  deepEqual(idealGasTemperature("100", "1", "L", "0"), { ok: false, code: "non-positive" });
  deepEqual(idealGasMoles("bad", "1", "L", "300"), { ok: false, code: "invalid-number" });
});

test("IDEAL_GAS_ASSUMPTIONS states PV = nRT and ideal-gas limits", () => {
  ok(IDEAL_GAS_ASSUMPTIONS.length >= 3);
  ok(IDEAL_GAS_ASSUMPTIONS.every((line) => line.length > 0));
  ok(IDEAL_GAS_ASSUMPTIONS.some((line) => line.includes("PV = nRT")));
});
