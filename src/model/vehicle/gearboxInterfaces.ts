import type { Point2, Point3 } from '../types.ts';

// Assembly datums in the vehicle coordinate system. The estimated positions
// are shared between the mating halves, never independent cable endpoints.
// All three cable couplings point along X. Each point is the split plane.
export const gearboxSockets: Record<'back' | 'front' | 'top', Point3> = {
  back: [355, 84, -155],
  front: [317, 54, 187],
  top: [286, 256, 13],
};

// Actuator centres and rotation of their local +Z mounting normal about X.
export const actuatorSeats = [
  ['drumMotors', 415, 112, -78, -2.175],
  ['drumMotors', 455, -119, 55, 1.12],
  ['clutchMotors', 303, -100, 145, 0.64],
  ['clutchMotors', 359, -107, 118, 0.74],
  ['dctCoolPump', 510, -104, 73, 0.92],
] as const;
export function actuatorConnector(i: number, depth = 28): Point3 {
  const [, x, y, z, angle] = actuatorSeats[i];
  return [
    x - 22,
    y + 7 * Math.cos(angle) - depth * Math.sin(angle),
    z + 7 * Math.sin(angle) + depth * Math.cos(angle),
  ];
}

// The lower four holes align with the machined transmission face of the pan.
// Coordinates in this table are Y, Z. The dowels are Ø14.5 (28_0081:04).
export const sumpHoles: Point2[] = [
  [-83, -122],
  [-82, 120],
  [-161, -60],
  [-153, 44],
];
export const bellDowels: Point2[] = [
  [41, 156],
  [39, -156],
];
export const ptoLugs: Point2[] = [
  [74, 0],
  [-60, 47],
  [-69, -45],
  [53, -56],
];
