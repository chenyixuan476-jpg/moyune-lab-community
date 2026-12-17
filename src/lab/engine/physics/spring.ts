/** Ideal Hooke's-law oscillator. The analytic period is exact for this model. */

export function springPeriod(massKg: number, kNewtonPerM: number): number | null {
  if (!Number.isFinite(massKg) || !Number.isFinite(kNewtonPerM)) return null;
  if (!(massKg > 0 && kNewtonPerM > 0)) return null;
  return 2 * Math.PI * Math.sqrt(massKg / kNewtonPerM);
}

export function springExtension(amplitudeM: number, omega: number, timeS: number): number | null {
  if (!Number.isFinite(amplitudeM) || !Number.isFinite(omega) || !Number.isFinite(timeS)) return null;
  return amplitudeM * Math.cos(omega * timeS);
}

export const SPRING_ASSUMPTIONS = [
  "Ideal massless spring, Hooke's law, no damping. T = 2π√(m/k).",
  "Gravity shifts the equilibrium position of a vertical spring without changing the ideal period.",
  "Displacement is measured from equilibrium; illustrations are schematic."
];
