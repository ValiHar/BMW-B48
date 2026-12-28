import type { Group } from 'three';
import type { Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { oilFlange, filterHoles, valveSeat } from './oilPorts.ts';
import { timingSeats, timingDowels } from '../dimensions.ts';
import { intakeGalleries, beltFace, lowerRail, exhaustWebs } from './blockDetails.ts';
// 11_9078 and 11_9500. Positive Z faces the intake. The balance-shaft
// tunnels follow the axes in crank/balancers.ts. The two sides differ
// in profile, with a large Y on the intake and a long exhaust rib.
export function crankcase(api: ModelTools) {
  const { part, m, ring, box, poly, hole, across } = api;
  const body = part('crankcase');
  for (const sign of [-1, 1]) {
    const center = sign < 0 ? -88 : 93;
    const skin = poly(
      [
        [sign * 58, -64],
        [sign * 77, -64],
        [sign * 76, -22],
        [sign * 69, 6],
        [sign * 69, 53],
        [sign * 65, 74],
        [sign * 59, 105],
        [sign * 55, 102],
      ],
      3,
    );
    across(body, m.cast, skin, 0, 383, 1);
    ring(body, m.cast, 0, 31, center, 26, 17.4, 385, 'x', 56);
    // Thick bearing saddles blend into the long barrel of each tunnel.
    for (const [x, w, r] of [
      [-170, 45, 31],
      [-102, 25, 28],
      [104, 24, 28],
      [163, 58, 32],
    ]) {
      ring(body, m.cast, x, 31, center, r, 17.45, w, 'x', 48);
      for (const end of [-1, 1])
        ring(body, m.cast, x + end * (w / 2 - 2), 31, center, r + 1.6, r - 0.7, 3.8, 'x', 40);
    }
    for (const x of [-170, -101, 1, 93, 164]) {
      const foot = poly(
        [
          [sign * 68, 12],
          [sign * 87, 8],
          [sign * 91, -13],
          [sign * 80, -62],
          [sign * 64, -63],
        ],
        4,
      );
      across(body, m.cast, foot, x, 10, 1.3);
    }
    for (const x of [-113, 119]) {
      const web = poly(
        [
          [sign * 62, 60],
          [sign * 62, 150],
          [sign * 67, 150],
          [sign * 73, 115],
          [sign * 94, 74],
          [sign * 104, 53],
        ],
        5,
      );
      across(body, m.cast, web, x, 5, 1.25);
    }
    // A continuous foot joins the curved wall to the oil pan.
    box(body, m.cast, 0, -59, sign * 73, 382, 12, 25, 3);
    for (const x of [-180, -153, -99, -2, 99, 153, 181])
      ring(body, m.cast, x, 31, center, 28.5, 26, 6, 'x', 40);
  }
  // The barrel and the belly sit behind the visible cast webs. Join
  // the shoulders to the deck and carry the flange down to the sump.
  for (const z of [-1, 1]) {
    for (const x of [-151, -85, -34, 36, 99, 148]) {
      const pillar = poly(
        [
          [z * 61, 119],
          [z * 62, 217],
          [z * 76, 217],
          [z * 72, 193],
          [z * 69, 171],
          [z * 71, 119],
        ],
        4,
      );
      across(body, m.cast, pillar, x, 16, 1.3);
    }
    box(body, m.cast, 0, 211, z * 68, 379, 11, 9, 2);
    box(body, m.cast, 0, -53, z * 79, 382, 18, 16, 3);
    for (const x of [-167, -77, 78, 174]) {
      box(body, m.cast, x, -27, z * 79, 24, 61, 23, 4);
    }
  }
  intakeSide(api, body);
  exhaustSide(api, body);
  intakeGalleries(api, body);
  exhaustWebs(api, body);
  lowerRail(api, body);
  timingEnd(api, body);
  // End walls around the main bearing and the two hollow shaft bosses.
  for (const sign of [-1, 1]) {
    const end = poly(
      [
        [-116, -63],
        [-117, 29],
        [-100, 56],
        [-70, 81],
        [-65, 115],
        [65, 115],
        [71, 82],
        [112, 61],
        [121, 36],
        [118, -64],
      ],
      8,
    );
    hole(end, 0, 0, 27, 27, 48);
    for (const z of [-88, 93]) hole(end, z, 31, 18, 18, 32);
    across(body, m.cast, end, sign * 188, 8, 0.7);
    for (const z of [-52, 52]) {
      box(body, m.cast, sign * 193, 153, z, 7, 125, 6, 2);
      for (const y of [94, 168, 204]) ring(body, m.milled, sign * 196, y, z, 8, 4, 10, 'x', 22);
    }
  }
  // The removable radial seal is already part of the belt drive.
  ring(body, m.cast, -192, 0, 0, 54, 34, 8, 'x', 56);
  ring(body, m.milled, -196, 0, 0, 42, 34, 2, 'x', 56);
  beltFace(api, body);
  for (const [y, z] of [
    [109, 7],
    [176, -19],
  ]) {
    ring(body, m.cast, -195, y, z, 23, 17, 10, 'x', 32);
    ring(body, m.milled, -201, y, z, 22, 17, 2, 'x', 32);
  }
}

// Bosses are bored collars, with a machined lip and a recessed blind end.
function tooling({ m, ring, cyl, box, poly, face }: ModelTools, body: Group, side: 1 | -1) {
  function boss(x: number, y: number, outer: number, r = 8, drill = 3.5, base = 64) {
    const len = outer - base;
    ring(body, m.cast, x, y, side * (base + len / 2), r, drill, len, 'z', 24);
    ring(body, m.milled, x, y, side * outer, r - 0.4, drill, 0.9, 'z', 24);
    // The recessed inner wall stays dark even when the exposed lip catches light.
    ring(body, m.iron, x, y, side * (outer - 2.6), drill + 0.25, drill - 0.1, 5.1, 'z', 20);
    cyl(body, m.dark, x, y, side * (outer - Math.min(len - 1, drill >= 9 ? 24 : 12)), drill, 0.8, 'z', 20);
  }
  function rib(x: number, y: number, u: number, v: number, base: number, depth: number, w = 5) {
    const web = box(
      body,
      m.cast,
      (x + u) / 2,
      (y + v) / 2,
      side * (base + depth / 2),
      Math.hypot(u - x, v - y),
      w,
      depth,
      1.2,
    );
    web.rotation.z = Math.atan2(v - y, u - x);
  }
  function relief(points: Point2[], base: number, top: number, bevel: number, windows: Point2[][] = []) {
    const panel = poly(points, 5);
    for (const loop of windows) panel.holes.push(poly(loop, 3, true));
    face(body, m.cast, panel, side === 1 ? base : -top, top - base, bevel);
  }
  return { boss, rib, relief };
}

function intakeSide(api: ModelTools, body: Group) {
  const { m, poly, across, hole, ring, face, slot } = api;
  const { boss, rib, relief } = tooling(api, body, 1);
  // A forked upper casting blends into a saddle wrapped around the shaft.
  relief(
    [
      [-103, 216],
      [-77, 216],
      [-45, 194],
      [14, 185],
      [50, 193],
      [71, 208],
      [80, 192],
      [60, 166],
      [29, 149],
      [17, 134],
      [-22, 132],
      [-37, 148],
      [-93, 185],
    ],
    67,
    88,
    4,
  );
  const saddle = poly(
    [
      [66, -61],
      [66, 165],
      [91, 161],
      [91, 114],
      [97, 90],
      [117, 59],
      [125, 39],
      [125, 21],
      [114, -3],
      [95, -23],
      [92, -60],
    ],
    9,
  );
  hole(saddle, 93, 31, 17.6, 17.6, 40);
  across(body, m.cast, saddle, -6, 37, 3);
  // Machined oil-module face with two tapered windows and two rectangular ones.
  const pad = oilFlange(api);
  face(body, m.cast, pad, 77, 32);
  face(body, m.milled, pad, 109, 2, 0.65);
  for (const [x, y] of filterHoles) boss(x, y, 111, 7, 3.5);
  boss(24, 131, 101, 7, 3);
  const [u, v, w] = valveSeat;
  boss(u, v, w, 15, 10, 75);
  for (const dx of [-17, 17]) boss(u + dx, v, w, 7, 3.3, 75);
  boss(135, 177, 90, 21, 16);
  ring(body, m.milled, 135, 177, 92, 19, 16, 4, 'z', 32);
  const arch = poly(
    [
      [-180, 167],
      [-181, 129],
      [-172, 130],
      [-150, 151],
      [-109, 151],
      [-105, 171],
      [-131, 181],
      [-165, 184],
    ],
    6,
  );
  slot(arch, -154, 162, 20, 19, 4);
  face(body, m.cast, arch, 62, 29, 1.6);
  face(
    body,
    m.iron,
    poly(
      [
        [-165, 152],
        [-143, 152],
        [-143, 173],
        [-165, 173],
      ],
      3,
    ),
    68,
    1,
  );
  for (const [x, y, z] of [
    [-170, 192, 82],
    [-132, 140, 96],
    [-100, 197, 92],
    [-63, 182, 89],
    [28, 209, 94],
    [59, 190, 88],
    [97, 202, 91],
  ]) {
    boss(x, y, z);
  }
  boss(167, 119, 90, 11.5, 7.5);
  // 11_9078 / 04. Small side port below the oil pressure sensor.
  const plug = new api.T.Group();
  api.part('blockPlug').add(plug);
  plug.position.set(167, 119, 90.5);
  api.cyl(plug, m.black, 0, 0, -6, 7, 12, 'z', 24, 6.6);
  ring(plug, m.rubber, 0, 0, -8, 7.5, 6.3, 1.8, 'z', 24);
  api.cyl(plug, m.black, 0, 0, 2, 10.5, 4, 'z', 28);
  ring(plug, m.dark, 0, 0, 4.4, 8.5, 6.8, 1, 'z', 24);
  api.box(plug, m.black, 0, 0, 7, 3.8, 12, 6, 1);
  rib(-163, 62, -117, 144, 65, 21);
  rib(-118, 148, -83, 67, 65, 25);
  rib(-178, 62, -21, 68, 64, 33, 6);
  rib(142, 68, 180, 85, 66, 21);
  for (const x of [-159, -80, 53, 152]) boss(x, 66, 110, 8, 3, 69);
  for (const x of [-162, -98, 21, 102, 166]) boss(x, -38, 88, 9, 4);
}

function exhaustSide(api: ModelTools, body: Group) {
  const { m, poly, across, box } = api;
  const { boss, rib, relief } = tooling(api, body, -1);
  relief(
    [
      [-183, 109],
      [-166, 145],
      [-132, 174],
      [-94, 175],
      [-46, 164],
      [59, 163],
      [114, 176],
      [139, 200],
      [148, 195],
      [146, 158],
      [182, 132],
      [180, 99],
      [132, 123],
      [64, 125],
      [-65, 123],
      [-110, 133],
      [-154, 116],
    ],
    67,
    88,
    4.2,
  );
  // Cored gussets curve out to the cast galleries on the exhaust side.
  for (const x of [-122, 60]) {
    const support = poly(
      [
        [-65, 150],
        [-91, 143],
        [-92, 115],
        [-97, 93],
        [-118, 55],
        [-108, 47],
        [-73, 56],
        [-65, 76],
      ],
      6,
    );
    across(body, m.cast, support, x, 10, 1.5);
  }
  rib(-170, 80, -128, 117, 64, 24, 7);
  rib(105, 101, 145, 143, 64, 24);
  for (const [x, y, z, r] of [
    [-158, 67, 112, 11],
    [-93, 188, 82, 9],
    [-46, 189, 78, 7],
    [29, 196, 84, 8],
    [106, 175, 88, 12],
    [115, 116, 96, 10],
    [141, 152, 91, 9],
    [177, 81, 98, 8],
  ])
    boss(x, y, z, r);
  for (const [x, y] of [
    [-80, 76],
    [-12, 69],
    [17, 69],
    [84, 72],
    [-126, -20],
    [-93, -31],
    [-55, -29],
    [24, -24],
    [71, -26],
  ]) {
    boss(x, y, y > 0 ? 112 : 96, 8.5, 3.6);
    rib(x, y, x + (x > 0 ? -17 : 17), y > 0 ? 116 : -58, 68, 18);
  }
  for (const x of [-48, -28]) box(body, m.milled, x, 143, -89, 15, 12, 2, 1.2);
  for (const x of [-168, 159]) {
    rib(x, 5, x, -55, 74, 19, 23);
    boss(x, -4, 115, 13, 6, 73);
  }
}

// Machined rear face inside the timing housing. Recesses leave the
// sprocket and both balance-shaft bores open.
function timingEnd({ m, poly, across, box, ring }: ModelTools, body: Group) {
  const edge: Point2[] = [
    [-136, -64],
    [-136, 21],
    [-125, 55],
    [-96, 84],
    [-75, 106],
    [-75, 209],
    [-65, 220],
    [62, 220],
    [75, 208],
    [76, 105],
    [102, 83],
    [131, 52],
    [139, 25],
    [139, -64],
    [122, -64],
    [122, 25],
    [115, 53],
    [89, 73],
    [64, 100],
    [64, 206],
    [-63, 206],
    [-63, 102],
    [-85, 78],
    [-115, 51],
    [-120, 25],
    [-120, -64],
  ];
  across(body, m.milled, poly(edge, 6), 193, 5, 0.65);
  for (const [y, z] of timingSeats) {
    ring(body, m.cast, 192, y, z, 9, 3.3, 8, 'x', 22);
    ring(body, m.milled, 196, y, z, 7.8, 3.3, 1.3, 'x', 22);
  }
  for (const [y, z] of timingDowels) ring(body, m.milled, 192, y, z, 10, 7.3, 8, 'x', 24);
  for (const s of [-1, 1]) {
    for (const z of [40, 89, 116]) box(body, m.cast, 193, -41, s * z, 5, 45, 5, 1.5);
    box(body, m.cast, 196, 149, 42 * s, 6, 104, 4, 1.2);
    for (const y of [122, 151, 192]) box(body, m.cast, 195, y, s * 36, 6, 5, 52, 1.2);
    const web = box(body, m.cast, 195, 86, s * 35, 5, 6, 67, 1);
    web.rotation.x = 0.45 * s;
    box(body, m.cast, 188, -29, s * 119, 18, 71, 22, 4);
  }
  for (const z of [-55, 0, 55]) ring(body, m.cast, 194, 201, z, 9, 4, 25, 'y', 22);
}
