import { pendulumPeriod } from "./pendulum.ts";
import { thinLens, refract } from "./optics.ts";
function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
const period = pendulumPeriod(1, 9.80665);
assert(period !== null && Math.abs(period - 2.0064) < 0.001, "one-meter pendulum");
assert(pendulumPeriod(-1) === null, "negative length");
assert(pendulumPeriod(Infinity) === null, "nonfinite length");
const lens = thinLens(0.1, 0.2);
assert(lens?.kind === "finite" && Math.abs(lens.imageDistanceM - 0.2) < 1e-12 && Math.abs(lens.magnification + 1) < 1e-12, "2f lens");
assert(thinLens(0.1, 0.1)?.kind === "infinite", "focal plane");
assert(thinLens(0, 1) === null, "invalid focal length");
assert(refract(1.5, 1, Math.PI / 3)?.kind === "total-internal-reflection", "total internal reflection");
const ray = refract(1, 1.5, Math.PI / 6);
assert(ray?.kind === "transmitted" && Math.abs(Math.sin(ray.angleRad) - 1/3) < 1e-12, "Snell law");
