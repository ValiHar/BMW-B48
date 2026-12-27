import type { Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { cylinderCenters, mainBearings } from '../dimensions.ts';

// The block, head and gasket use the same registration points. Positions of
// the drillings and water slots are reconstructed from the deck photographs.
const sides = [-1, 1];
const ports = [
  [-109, 68, 17, 12],
  [-24, 68, 37, 11],
  [69, 68, 21, 12],
  [111, 68, 20, 12],
  [-70, -67, 22, 12],
  [110, -67, 19, 12],
];

export function deckProfile(
  { poly, hole, slot }: Pick<ModelTools, 'poly' | 'hole' | 'slot'>,
  radius: number,
  timingWindow = false,
) {
  const edge: Point2[] = [
    [-196, -71],
    [-173, -76],
    [-119, -76],
    [-110, -80],
    [-59, -80],
    [-51, -75],
    [62, -75],
    [72, -80],
    [119, -80],
    [132, -75],
    [187, -75],
    ...(timingWindow
      ? ([
          [196, -87],
          [211, -94],
          [222, -90],
          [241, -90],
          [246, -81],
          [244, -52],
          [249, -49],
          [249, -38],
          [243, -34],
          [243, -8],
          [249, -5],
          [249, 5],
          [243, 8],
          [243, 34],
          [249, 38],
          [249, 49],
          [244, 52],
          [245, 83],
          [237, 90],
          [224, 90],
          [217, 96],
          [200, 96],
          [190, 84],
        ] satisfies Point2[])
      : ([
          [196, -70],
          [196, 78],
        ] satisfies Point2[])),
    [181, 85],
    [149, 84],
    [139, 80],
    [62, 80],
    [43, 84],
    [14, 84],
    [8, 80],
    [-121, 80],
    [-130, 76],
    [-185, 76],
    [-196, 71],
  ];
  const q = poly(edge, 4);
  if (timingWindow) {
    slot(q, 216, 0, 31, 149, 5);
    for (const z of [-44, 0, 44]) hole(q, 241, z, 3.8);
    for (const z of [-83, 85]) hole(q, 205, z, 3.6);
  }
  for (const x of cylinderCenters) {
    hole(q, x, 0, radius, radius, 72);
    for (const sign of sides) {
      // Narrow coolant slots follow the circular wall around the bore.
      const curved = (u: number) => sign * Math.sqrt(47.8 ** 2 - u ** 2);
      const points: Point2[] = [];
      for (let u = -11; u <= 11; u += 2) points.push([x + u, curved(u)]);
      for (let u = 11; u >= -11; u -= 2) points.push([x + u, curved(u) + sign * 4.5]);
      q.holes.push(poly(points, 1.3, true));
    }
  }
  for (const [x, z, w, d] of ports) slot(q, x, z, w, d, 3.8);
  for (const x of mainBearings)
    for (const s of sides) {
      hole(q, x, 56 * s, 6.2);
      if (Math.abs(x) < 180) {
        q.holes.push(
          poly(
            [
              [x - 5, 26 * s],
              [x, 15 * s],
              [x + 5, 26 * s],
            ],
            2,
            true,
          ),
        );
        hole(q, x, 37 * s, 3.7);
      } else {
        hole(q, x, 33 * s, 3.8);
      }
    }
  for (const x of [-187, 187]) hole(q, x, 0, 4);
  for (const [x, z] of [
    [-158, 67],
    [-120, -65],
    [37, -64],
    [137, -65],
    [162, 71],
  ])
    hole(q, x, z, 2.4);
  return q;
}

export function deck(api: ModelTools) {
  const { m, part, poly, hole, shelf, ring, cyl, slot } = api;
  const body = part('crankcase'),
    gasket = part('gasket');
  shelf(body, m.milled, deckProfile(api, 43.2), 217, 8);
  // Recesses under the overhanging machined deck leave the supporting
  // columns exposed, particularly on the intake side.
  const jacket = poly(
    [
      [-191, -58],
      [-155, -61],
      [-121, -58],
      [-89, -63],
      [-52, -59],
      [7, -62],
      [51, -58],
      [89, -62],
      [132, -59],
      [192, -64],
      [192, 60],
      [154, 53],
      [134, 54],
      [110, 51],
      [76, 52],
      [41, 56],
      [8, 59],
      [-31, 54],
      [-78, 55],
      [-123, 52],
      [-157, 55],
      [-191, 58],
    ],
    9,
  );
  for (const x of cylinderCenters) hole(jacket, x, 0, 43.2, 43.2, 72);
  for (const x of mainBearings)
    for (const s of sides) {
      hole(jacket, x, s * 37, 3.4);
    }
  // The head-bolt wells are drilled through a wider upper casting.
  const outer = poly(
    [
      [-192, -64],
      [192, -64],
      [192, 64],
      [-192, 64],
    ],
    4,
  );
  for (const x of cylinderCenters) hole(outer, x, 0, 43.2, 43.2, 72);
  for (const x of mainBearings)
    for (const s of sides) {
      hole(outer, x, s * 56, 6.2);
      if (Math.abs(x) < 180) hole(outer, x, s * 37, 3.8);
    }
  for (const [x, z, w] of ports) slot(outer, x, z * 0.86, w - 1, 8, 2.8);
  shelf(body, m.cast, outer, 116, 101);
  shelf(body, m.cast, jacket, 79, 37);
  for (const x of cylinderCenters) {
    ring(body, m.steel, x, 152, 0, 43.2, 41, 146, 'y', 72);
    ring(body, m.light, x, 224.85, 0, 43.55, 41.05, 0.42, 'y', 72);
  }
  for (const s of sides)
    for (const x of mainBearings) {
      ring(body, m.cast, x, 139, s * 56, 12.0, 6.2, 156, 'y', 28);
      cyl(body, m.steel, x, 118, s * 56, 6.15, 0.5, 'y', 20);
      ring(body, m.light, x, 224.9, s * 56, 7.8, 6.25, 0.3, 'y', 28);
    }
  for (const [x, z] of [
    [-182, 56],
    [182, -56],
  ])
    ring(body, m.steel, x, 228, z, 7.25, 6.1, 6, 'y', 26);

  // 11_9081, 0.80 mm option. Embossed fire rings around each cylinder.
  shelf(gasket, m.dark, deckProfile(api, 41.8, true), 225.66, 0.68);
  for (const x of cylinderCenters) {
    ring(gasket, m.light, x, 226, 0, 44.7, 41.35, 0.76, 'y', 72);
    ring(gasket, m.steel, x, 226, 0, 43.6, 42.85, 0.8, 'y', 72);
  }
  for (const x of mainBearings)
    for (const s of sides) ring(gasket, m.light, x, 226, s * 56, 8.7, 6.2, 0.8, 'y', 24);
}
