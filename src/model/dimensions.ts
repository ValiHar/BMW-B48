import type { Point2 } from './types.ts';

// mm. X follows the crankshaft towards the flywheel. Y is up, +Z is intake.
export const boreSpacing = 91;
export const cylinderCenters = [-1.5, -0.5, 0.5, 1.5].map((i) => i * boreSpacing);
export const mainBearings = [-2, -1, 0, 1, 2].map((i) => i * boreSpacing);
export const crankRadius = 47.3;
export const rodLength = 148.2;

// 11_9047. Estimated M6 and dowel centre lines, in the YZ plane.
export const timingSeats: Point2[] = [[93, 0]];
export const timingDowels: Point2[] = [];
for (const s of [-1, 1]) {
  for (const [y, z] of [
    [-49, 128],
    [4, 125],
    [55, 110],
    [88, 82],
    [121, 61],
  ])
    timingSeats.push([y, s * z]);
  timingDowels.push([-22, s * 123], [136, s * 62]);
}
