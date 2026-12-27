import type { Point2, Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';
// The same four openings meet at the block, seal and filter flange.
// Coordinates are in the XY plane of the intake face (11_9500, 11_9065).
const oilPorts: Point2[][] = [
  [
    [46, 85],
    [60, 108],
    [74, 86],
  ],
  [
    [65, 118],
    [78, 128],
    [89, 125],
    [88, 103],
  ],
  [
    [94, 80],
    [110, 80],
    [110, 104],
    [94, 104],
  ],
  [
    [123.5, 78],
    [136.5, 78],
    [136.5, 94],
    [123.5, 94],
  ],
];
export const filterHoles = [
  [39, 79],
  [78, 139],
  [115, 116],
  [144, 94],
  [132, 69],
];
export const knockSeats = [
  ['knockLeft', -91],
  ['knockRight', 39],
] as const;
export const valveSeat: Point3 = [80, 161, 103];

function centroid(contour: Point2[]) {
  return [0, 1].map((axis) => contour.reduce((sum, p) => sum + p[axis], 0) / contour.length);
}
export const oilCenters = oilPorts.map(centroid);
export function oilFlange({ poly, hole }: ModelTools) {
  const plate = poly(
    [
      [29, 75],
      [47, 117],
      [70, 144],
      [83, 147],
      [108, 133],
      [151, 99],
      [153, 90],
      [142, 62],
      [109, 62],
      [92, 73],
    ],
    5,
  );
  for (const path of oilPorts) plate.holes.push(poly(path, 3, true));
  for (const [x, y] of filterHoles) hole(plate, x, y, 4.2);
  return plate;
}
export function oilSeals({ m, part, poly, face }: ModelTools) {
  for (const [i, path] of oilPorts.entries()) {
    const [x, y] = oilCenters[i];
    const profile = poly(
      path.map(([u, v]) => [u + Math.sign(u - x) * 2.1, v + Math.sign(v - y) * 2.1]),
      4,
    );
    profile.holes.push(poly(path, 3, true));
    face(part('gallerySeals'), m.rubber, profile, 111.6, 3.4, 0.2);
  }
}
