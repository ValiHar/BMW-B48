import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point2, Point3 } from '../types.ts';
import { gearboxInternals } from './gearboxInternals.ts';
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
function bell({ part, m, sub, box, cyl, ring, screw, circle, poly, hole, across, rib }: GearboxTools) {
  const bell = part('clutchBell');
  ring(bell, m.milled, 249, 0, 0, 163, 148, 12, 'x', 56);
  ring(bell, m.al, 292, 0, 0, 154, 148, 76, 'x', 56);
  ring(bell, m.al, 327, 0, 0, 157, 127, 8, 'x', 56);
  ring(bell, m.al, 356, 0, 0, 135, 127, 54, 'x', 48);
  ring(bell, m.light, 378, 0, 0, 140, 126, 6, 'x', 48);
  circle(17, (a, i) => {
    if (i === 12 || i === 13) return;
    const g = sub(bell, 0, 0, 0, a);
    box(g, m.al, 291, 155, 0, 80, 11, 5);
    rib(g, [329, 157, 0], [376, 135, 0], 7, 5);
    if (i % 2 === 0) rib(g, [266, 154, 0], [329, 150, 33], 4, 4);
  });
  const boltRows = [
    ['dctBolts12', 12, 75, [-1.12, -0.71, -0.25, 0.25, 0.71, 1.12]],
    ['dctBolts40', 8, 40, [1.55, 1.93, 2.29, 2.67]],
    ['dctBolts45', 8, 45, [3.07, 3.43, 3.81]],
  ] as const;
  for (const [id, d, length, angles] of boltRows)
    for (const a of angles) {
      const y = 164 * cos(a),
        z = 164 * sin(a),
        x = d === 12 ? 282 : 263;
      const boss = sub(bell, 0, y, z, a);
      ring(boss, m.al, (243 + x) / 2, 0, 0, d + 3, d / 2 + 0.5, x - 243, 'x', 16);
      ring(boss, m.milled, x, 0, 0, d + 1, d / 2 + 0.5, 1.6, 'x', 16);
      box(boss, m.al, 259, -9, 0, 24, 7, 23);
      screw(part(id), [x + 1, y, z], [1, 0, 0], d, length);
    }
  for (const angle of [1.32, -1.34]) {
    const y = 161 * cos(angle),
      z = 161 * sin(angle);
    ring(bell, m.al, 254, y, z, 12, 7.3, 22, 'x', 16);
    ring(part('dctDowels'), m.steel, 243, y, z, 7.25, 5.8, 20, 'x', 16);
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
    [-179, 17],
    [-149, 9],
    [-174, -40],
  ];
  for (const [z, y] of corners) hole(contour, z, y, 4.4, 4.4, 12);
  const cover = part('dctStarterCover');
  across(cover, m.black, contour, 278, 6, 0.5);
  ring(cover, m.dark, 285, -14, -169, 18, 14, 4, 'x', 20);
  cyl(cover, m.black, 284, -14, -169, 14, 4, 'x', 16);
  for (const [z, y] of corners) {
    ring(bell, m.al, 260, y, z, 9, 4.4, 30, 'x', 16);
    screw(part('dctStarterBolts'), [282, y, z], [1, 0, 0], 8, 25);
  }
  ring(bell, m.al, 258, -15, -164, 29, 23, 33, 'x', 32);
  ring(bell, m.al, 275, -15, -164, 30, 22, 6, 'x', 32);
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
    [266, 64, 28, 12],
    [298, 51, 28, 54],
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
  const bridge = poly(
    [
      [-233, -17],
      [-135, 36],
      [-93, 4],
      [-87, -105],
      [-119, -146],
      [-188, -158],
    ],
    14,
  );
  bridge.holes.push(
    poly(
      [
        [-211, -23],
        [-135, 20],
        [-110, -8],
        [-102, -104],
        [-125, -137],
        [-184, -144],
      ],
      10,
      true,
    ),
  );
  across(body, m.al, bridge, 403, 105);
  for (const x of [353, 401, 451]) {
    rib(body, [x, -11, -231], [x, 46, -113], 7, 9);
    rib(body, [x, -152, -191], [x, -125, -81], 7, 9);
  }
  for (const [id, x, r, bore] of [
    ['dctOuterSeal', 262, 31, 26.5],
    ['dctInnerSeal', 276, 26.5, 17],
    ['dctOutputSeal', 462, 27, 17],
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
