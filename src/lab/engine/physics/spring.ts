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

/** Angular frequency ω = √(k / m), in rad/s. */
export function springAngularFrequency(massKg: number, kNewtonPerM: number): number | null {
  if (!Number.isFinite(massKg) || !Number.isFinite(kNewtonPerM)) return null;
  if (!(massKg > 0 && kNewtonPerM > 0)) return null;
  return Math.sqrt(kNewtonPerM / massKg);
}

/** Elastic potential energy E = ½ k x², in joules. */
export function springEnergy(kNewtonPerM: number, displacementM: number): number | null {
  if (!Number.isFinite(kNewtonPerM) || !Number.isFinite(displacementM)) return null;
  if (!(kNewtonPerM > 0)) return null;
  return 0.5 * kNewtonPerM * displacementM * displacementM;
}

export const SPRING_ASSUMPTIONS = [
  "Ideal massless spring, Hooke's law, no damping. T = 2π√(m/k), ω = √(k/m), and E = ½kx².",
  "Gravity shifts the equilibrium position of a vertical spring without changing the ideal period.",
  "Displacement is measured from equilibrium; illustrations are schematic."
];
