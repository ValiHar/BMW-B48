import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point2, Point3 } from '../types.ts';
import { gearboxInternals } from './gearboxInternals.ts';
import { sumpHoles, bellDowels, ptoLugs } from './gearboxInterfaces.ts';
import { gearboxControl } from './gearboxControl.ts';

const tau = 2 * Math.PI;
const { sin, cos } = Math;
// Position shared with the angle drive and the two front half-shafts.
const diffY = -87,
  diffZ = -212;

function tools(api: ModelTools) {
  const { T, box, m } = api;
  function sub(parent: Group, x = 0, y = 0, z = 0, angle = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.x = angle;
    parent.add(g);
    return g;
  }
  function rib(parent: Group, start: Point3, end: Point3, w = 5, h = 5) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end);
    const v = b.clone().sub(a);
    const beam = box(parent, m.al, 0, 0, 0, v.length(), w, h);
    beam.position.lerpVectors(a, b, 0.5);
    beam.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), v.normalize());
    return beam;
  }
  function circle(n: number, fn: (a: number, i: number) => void, theta = 0) {
    for (let i = 0; i < n; i++) fn(theta + (i * tau) / n, i);
  }
  return { ...api, sub, rib, circle, dy: diffY, dz: diffZ };
}
export type GearboxTools = ReturnType<typeof tools>;

// 28_0081. A circular seat clears the ring gear. The thickened flange
// carries the separate M12 and M8 bolt groups and the two locating bushes.
function bell({ T, part, m, sub, box, cyl, ring, screw, circle, poly, hole, across, rib }: GearboxTools) {
  const bell = part('clutchBell');
  // A scalloped landing runs from the pan's X=234.7 face to the
  // counterbores. Keep the two inboard screw heads ahead of the starter
  // ring gear, which begins at X=252.5 and sweeps a radius of 145 mm.
  const mounts: [number, number, number, number][] = [];
  for (const a of [-1.12, -0.71, -0.25, 0.25, 0.71, 1.12]) mounts.push([164 * cos(a), 164 * sin(a), 12, 75]);
  for (const [y, z] of sumpHoles) mounts.push([y, z, 8, 40]);
  for (const a of [1.55, 1.93, 2.52]) mounts.push([164 * cos(a), 164 * sin(a), 8, 45]);
  const perimeter: Point2[] = [];
  circle(96, (a) => {
    const radial = Math.max(
      160,
      ...[...mounts, ...bellDowels, [-15, -164]].map(([y, z]) => {
        const radius = Math.hypot(y, z);
        const distance2 = 2 * (1 - (cos(a) * y + sin(a) * z) / radius);
        return radius + (z === -164 ? 35 : 16) - 280 * distance2;
      }),
    );
    perimeter.push([radial * sin(a), radial * cos(a)]);
  });
  const flange = poly(perimeter);
  hole(flange, 0, 0, 137, 137, 80);
  hole(flange, -164, -15, 22.7, 22.7, 32);
  for (const [y, z, d] of mounts) hole(flange, z, y, d / 2 + 0.5, d / 2 + 0.5, 16);
  for (const [y, z] of bellDowels) hole(flange, z, y, 7.4, 7.4, 18);
  across(bell, m.milled, flange, 240.35, 11.3);
  // A cutout in the sleeve leaves room for the pinion. The short
  // C-shaped starter pocket opens towards the ring gear.
  function sleeve(start: number, end: number, x: number, depth: number) {
    const outline: Point2[] = [];
    const segments = Math.ceil((end - start) * 12);
    for (const [r, a, b] of [
      [154, start, end],
      [149, end, start],
    ]) {
      for (let i = 0; i <= segments; i++) {
        const theta = a + ((b - a) * i) / segments;
        outline.push([r * cos(theta), r * sin(theta)]);
      }
    }
    across(bell, m.al, poly(outline), x, depth);
  }
  sleeve(-2.94, 2.77, 265, 26);
  // Interrupt the first 6 mm of the lip for the four M8 heads.
  let start = -2.94;
  for (const a of sumpHoles.map(([y, z]) => Math.atan2(y, z)).sort((a, b) => a - b)) {
    sleeve(start, a - 0.072, 249, 6);
    start = a + 0.072;
  }
  sleeve(start, 2.77, 249, 6);
  ring(bell, m.al, 304, 0, 0, 154, 148, 52, 'x', 56);
  ring(bell, m.al, 327, 0, 0, 157, 127, 8, 'x', 56);
  ring(bell, m.al, 356, 0, 0, 135, 127, 54, 'x', 48);
  ring(bell, m.light, 378, 0, 0, 140, 126, 6, 'x', 48);
  circle(17, (a, i) => {
    if (i === 12 || i === 13) return;
    const g = sub(bell, 0, 0, 0, a);
    const blocked = mounts.some(([y, z]) => Math.hypot(y - 155 * cos(a), z - 155 * sin(a)) < 20);
    const start = blocked ? 294 : 253;
    box(g, m.al, (start + 330) / 2, 155, 0, 330 - start, 11, 5);
    rib(g, [329, 157, 0], [376, 135, 0], 7, 5);
    if (i % 2 === 0) rib(g, [266, 154, 0], [329, 150, 33], 4, 4);
  });
  for (const [y, z, d, length] of mounts) {
    const seat = length === 40 ? 246 : d === 12 ? 282 : 263;
    const id = length === 40 ? 'dctBolts40' : d === 12 ? 'dctBolts12' : 'dctBolts45';
    if (seat > 246) {
      ring(bell, m.al, (246 + seat) / 2, y, z, d + 3, d / 2 + 0.5, seat - 246, 'x', 20);
      ring(bell, m.milled, seat - 0.75, y, z, d + 3.5, d / 2 + 0.5, 1.5, 'x', 20);
    }
    screw(part(id), [seat, y, z], [1, 0, 0], d, length);
  }
  for (const [y, z] of bellDowels) {
    ring(bell, m.al, 254, y, z, 12, 7.4, 16, 'x', 20);
    ring(part('dctDowels'), m.steel, 234.7, y, z, 7.25, 5.8, 20, 'x', 20);
  }
  const cap = part('dctCap');
  box(bell, m.al, 258, -154, -25, 32, 14, 42, 3);
  box(cap, m.black, 258, -163, -25, 27, 6, 36, 2);
  box(cap, m.dark, 258, -166, -25, 17, 3, 28, 1);
  // 28_0159. The starter reaches the ring gear through this side pocket.
  const contour = poly(
    [
      [-190, 18],
      [-183, 28],
      [-151, 26],
      [-138, 12],
      [-143, -40],
      [-155, -53],
      [-184, -48],
      [-194, -22],
    ],
    7,
  );
  const corners = [
    [-179, 16],
    [-154, 10],
    [-177, -42],
  ];
  for (const [z, y] of corners) hole(contour, z, y, 4.4, 4.4, 12);
  const cover = part('dctStarterCover');
  across(cover, m.black, contour, 278, 6, 0.5);
  ring(cover, m.dark, 285, -14, -169, 18, 14, 4, 'x', 20);
  cyl(cover, m.black, 284, -14, -169, 14, 4, 'x', 16);
  for (const [z, y] of corners) {
    ring(bell, m.al, 260.5, y, z, 8, 4.4, 29, 'x', 16);
    screw(part('dctStarterBolts'), [282, y, z], [1, 0, 0], 8, 25);
  }
  const pocket = new T.Shape();
  pocket.absarc(-164, -15, 32, 1.08, tau - 1.08, false);
  pocket.absarc(-164, -15, 25, tau - 1.08, 1.08, true);
  pocket.closePath();
  across(bell, m.al, pocket, 260.5, 29);
  for (const [z, y] of corners) rib(bell, [268, y, z], [268, y * 0.93, z * 0.92], 4, 4);
  // Connect the lip on either side of the pinion to the barrel.
  for (const [y, z] of [
    [-43, -158],
    [14, -158],
  ]) {
    rib(bell, [247, y, z], [276, y, z], 5, 5);
    rib(bell, [274, y, z], [280, y * 0.9, z * 0.93], 4, 4);
  }
}

// Local profile coordinates are Z, Y. The asymmetric extension houses
// the final drive. The outer cover steps down to the three capped bores.
function housing({
  part,
  m,
  sub,
  poly,
  hole,
  across,
  box,
  ring,
  cyl,
  circle,
  rib,
  bolt,
  shelf,
  dy,
  dz,
}: GearboxTools) {
  const body = part('gearboxBody'),
    cover = part('gearboxEnd');
  const outline: Point2[] = [
    [-140, 27],
    [-126, 83],
    [-87, 121],
    [-38, 134],
    [42, 134],
    [89, 111],
    [127, 71],
    [135, 12],
    [123, -66],
    [90, -111],
    [20, -135],
    [-69, -134],
    [-114, -119],
    [-146, -74],
  ];
  function profile(k: number) {
    return outline.map(([z, y]): Point2 => [z * k, y * k]);
  }
  function wall(k: number, x: number, d: number) {
    const q = poly(profile(k), 26);
    q.holes.push(poly(profile(0.915), 23, true));
    across(body, m.al, q, x, d);
  }
  wall(1, 453, 154);
  for (const x of [381, 423, 493, 527]) wall(1.038, x, 6);
  for (let i = 0; i < outline.length; i++) {
    const [z, y] = outline[i],
      [z2, y2] = outline[(i + 1) % outline.length];
    const a = (z + z2) * 0.5,
      b = (y + y2) * 0.5;
    rib(body, [378, b, a], [528, b, a], 7, 8);
    if (i % 2 === 0) rib(body, [425, b, a], [494, 0.94 * y, 0.94 * z], 5, 5);
    ring(body, m.al, 510, b, a, 8.5, 4.4, 43, 'x', 14);
    bolt(cover, 543, b, a, 'x', 4.6);
  }
  // The cover bears three service plugs on a triangular pattern.
  const plugs = [
    [78, -58],
    [17, 69],
    [-74, -38],
  ];
  const end = poly(profile(1.035), 28);
  for (const [y, z] of plugs) hole(end, z, y, 17, 17, 20);
  across(cover, m.al, end, 536, 13);
  for (const [y, z] of plugs) {
    ring(cover, m.al, 545, y, z, 28, 17, 13, 'x', 24);
    ring(cover, m.milled, 551, y, z, 22, 17, 3, 'x', 22);
    const disc = sub(part('dctPlugs'), 551, y, z);
    cyl(disc, m.black, 0, 0, 0, 16.9, 8, 'x', 22);
    ring(disc, m.dark, 4, 0, 0, 16.5, 13, 2, 'x', 20);
    circle(6, (a) => cyl(disc, m.void, 4, 10 * cos(a), 10 * sin(a), 1.6, 1, 'x', 8));
    circle(6, (a) => {
      const g = sub(cover, 0, y, z, a);
      box(g, m.al, 545, 37, 0, 7, 27, 4);
    });
  }
  ring(cover, m.al, 546, 0, 0, 33, 25, 11, 'x', 28);
  cyl(cover, m.al, 545, 0, 0, 26, 6, 'x', 28);
  for (let i = 0; i < plugs.length; i++) {
    const [y, z] = plugs[i],
      [a, b] = plugs[(i + 1) % plugs.length];
    rib(cover, [546, y, z], [546, a, b], 7, 5);
    rib(cover, [546, y, z], [546, 0, 0], 5, 5);
  }
  // Webbed end bearing pockets, joined by the raised parting ridge.
  for (const [a, b] of [
    [
      [83, -77],
      [52, -106],
    ],
    [
      [52, -106],
      [-39, -117],
    ],
    [
      [-39, -117],
      [-107, -72],
    ],
    [
      [-107, -72],
      [-112, 14],
    ],
    [
      [-112, 14],
      [-71, 80],
    ],
    [
      [-71, 80],
      [2, 100],
    ],
    [
      [2, 100],
      [92, 73],
    ],
    [
      [92, 73],
      [110, 12],
    ],
    [
      [110, 12],
      [103, -46],
    ],
  ]) {
    rib(cover, [544, a[0], a[1]], [544, b[0], b[1]], 6, 6);
    rib(cover, [544, a[0], a[1]], [544, a[0] * 0.63, a[1] * 0.63], 4, 4);
  }
  for (const [y, z, r] of [
    [-54, 52, 29],
    [15, -76, 30],
    [73, 35, 25],
  ]) {
    cyl(cover, m.al, 545, y, z, r, 7, 'x', 22);
    ring(cover, m.al, 550, y, z, r, r - 4, 6, 'x', 22);
    ring(cover, m.milled, 550, y, z, 11, 5, 8, 'x', 16);
    bolt(cover, 554, y, z, 'x', 5);
  }
  // Cast upper mounting table shared with the left transmission support.
  const pad = poly(
    [
      [411, -73],
      [431, -90],
      [541, -90],
      [541, 23],
      [517, 30],
      [435, 30],
      [411, 9],
    ],
    8,
  );
  for (const [x, z] of [
    [433, -30],
    [510, -67],
    [510, 7],
  ]) {
    hole(pad, x, z, 5.2, 5.2, 14);
    ring(body, m.al, x, 133, z, 15, 5.2, 30, 'y', 18);
    ring(body, m.milled, x, 149, z, 14, 5.2, 2, 'y', 18);
  }
  shelf(body, m.al, pad, 140, 8);
  for (const x of [417, 468, 530]) box(body, m.al, x, 128, -30, 6, 25, 107);
  for (const z of [-82, -8, 23]) box(body, m.al, 476, 126, z, 113, 30, 5);

  // Narrow neck at the PTO, larger bowl around the differential cage.
  for (const [x, r, ri, d] of [
    [265, 64, 31.2, 10],
    [296.5, 51, 28, 53],
    [336, 70, 43, 26],
    [389, 79, 71, 91],
    [444, 67, 47, 24],
    [455, 47, 27, 18],
  ]) {
    ring(body, m.al, x, dy, dz, r, ri, d, 'x', 36);
  }
  for (const [x, r] of [
    [272, 62],
    [326, 71],
    [345, 82],
    [408, 82],
    [434, 82],
    [452, 56],
  ])
    ring(body, m.al, x, dy, dz, r, r - 6, 6, 'x', 32);
  circle(10, (a) => {
    const g = sub(body, 0, dy, dz, a);
    rib(g, [267, 61, 0], [329, 67, 0], 5, 5);
    box(g, m.al, 389, 79, 0, 89, 6, 5);
    rib(g, [434, 78, 0], [454, 50, 0], 5, 5);
  });
  // Four complementary bolt seats face the take-off flange at X=260.
  // Only the upper boss carries the larger counterbore for the guide bush.
  for (const [i, [y, z]] of ptoLugs.entries()) {
    const lug = sub(body, 0, dy, dz, Math.atan2(z, y));
    const r = Math.hypot(y, z);
    ring(lug, m.al, 272, r, 0, 14, i === 0 ? 8.2 : 5.5, 24, 'x', 18);
    ring(lug, m.milled, 261, r, 0, 14.4, i === 0 ? 8.2 : 5.5, 2, 'x', 18);
    if (i === 0) ring(lug, m.al, 278.5, r, 0, 8.2, 5.5, 11, 'x', 18);
    box(lug, m.al, 268, (r + 42) / 2, 0, 16, r - 59, 12);
    rib(lug, [283, r - 3, 0], [314, 49, 0], 7, 7);
    for (const side of [-1, 1]) rib(lug, [277, r - 6, 9 * side], [286, 49, 23 * side], 4, 4);
  }
  // Two gussets run tangent to the final-drive bowl. No internal wall
  // crosses the through-bore or the crown wheel.
  const bridges: Point2[][] = [
    [
      [-229, -14],
      [-137, 43],
      [-112, 12],
      [-133, -10],
      [-184, -20],
    ],
    [
      [-202, -160],
      [-149, -142],
      [-120, -108],
      [-84, -120],
      [-117, -147],
      [-177, -169],
    ],
  ];
  for (const sketch of bridges) across(body, m.al, poly(sketch, 8), 403, 105);
  for (const x of [353, 401, 451]) {
    rib(body, [x, -11, -231], [x, 46, -113], 7, 9);
    rib(body, [x, -152, -191], [x, -125, -81], 7, 9);
  }
  for (const [id, x, r, bore] of [
    ['dctOuterSeal', 264.5, 31, 26.5],
    ['dctInnerSeal', 276, 26.5, 17],
    ['dctOutputSeal', 459.5, 27, 17],
  ] as const) {
    const seal = sub(part(id), x, dy, dz);
    ring(seal, m.rubber, 0, 0, 0, r, bore, 8, 'x', 26);
    for (const s of [-1, 1]) ring(seal, m.dark, s * 4, 0, 0, r - 1, bore + 0.8, 1, 'x', 24);
  }
}

export function transmission(api: ModelTools) {
  const g = tools(api);
  bell(g);
  housing(g);
  gearboxInternals(g);
  gearboxControl(g);
}
