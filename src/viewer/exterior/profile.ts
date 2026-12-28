import type { Point } from './geometry.ts';

// The bumper corners turn in sharply ahead of the tyres. Both end faces
// meet the flanks at |x|=872, Z=474 / -3180 independent of height.
export function frontPoint(x: number, y: number, lift = 0): Point {
  const w = Math.min(1, Math.abs(x) / 872);
  const roll = Math.max(0, (y - 846) / 104);
  const nose = 854 - 37 * roll ** 2 - 43 * ((y - 630) / 445) ** 2 + 13 * Math.exp(-(((y - 316) / 80) ** 2));
  const z = nose - (nose - 474) * (0.31 * w ** 2 + 0.32 * w ** 5 + 0.37 * w ** 11);
  return [x, y, z + lift];
}
export function rearPoint(x: number, y: number, lift = 0): Point {
  const w = Math.min(1, Math.abs(x) / 872);
  const tail = 3570 + 38 * Math.exp(-(((y - 459) / 109) ** 2)) - 50 * ((y - 600) / 500) ** 2;
  const z = tail - (tail - 3180) * (0.28 * w ** 2 + 0.19 * w ** 5 + 0.53 * w ** 16);
  return [x, y, -z - lift];
}
