/** Ideal virtual resistor networks; no physical wiring or hardware control. */
export const CIRCUIT_ASSUMPTIONS = ["Ideal positive resistances and steady-state DC; no thermal or transient effects."];
export function equivalentResistance(values: readonly number[], topology: "series" | "parallel"): number | null {
  if (!values.length || values.length > 1000 || values.some(v => !Number.isFinite(v) || v <= 0)) return null;
  if (topology !== "series" && topology !== "parallel") return null;
  const result = topology === "series" ? values.reduce((a,b)=>a+b,0) : 1 / values.reduce((a,b)=>a+1/b,0);
  return Number.isFinite(result) && result > 0 ? result : null;
}
