import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point2, Point3 } from '../types.ts';

// All left/right locations here are relative to the front carrier centre
// (world X = 100). Positive Z points out towards the person at the bonnet.
export function carrierTrim({ m, pipe, ring, box, cyl, bolt, poly, shelf }: ModelTools, beam: Group) {
  // Three resilient seats directly under the air-scoop lugs.
  for (const [x, z] of [
    [-230, 565],
    [122, 578],
    [243, 541],
  ]) {
    ring(beam, m.black, x, 2, z, 19, 6, 9, 'y', 24);
    ring(beam, m.steel, x, 5.5, z, 10, 5, 1.8, 'y', 20);
  }
  // Raised beads of the pressing around the intake and the two latch pockets.
  for (const s of [-1, 1]) {
    const bead: Point3[] = [
      [s * 557, 1, 565],
      [s * 456, 1, 603],
      [s * 364, 1, 631],
      [s * 267, 1, 670],
      [s * 227, 1, 676],
      [s * 35, 1, 667],
    ];
    pipe(beam, m.black, bead, 5);
    for (const [x, z, r] of [
      [455, 650, 32],
      [532, 615, 18],
      [353, 694, 17],
      [291, 597, 19],
      [229, 645, 12],
    ]) {
      ring(beam, m.trimEdge, s * x, 1, z, r + 4, r, 4, 'y', 28);
    }
    // A ribbed stop sits in the large round aperture beside each lock.
    cyl(beam, m.rubber, s * 455, -4, 650, 29, 13, 'y', 24);
    ring(beam, m.black, s * 455, 4, 650, 23, 19, 4, 'y', 18);
    for (let k = 0; k < 6; k++) {
      const t = (k * Math.PI) / 3;
      box(beam, m.trim, s * 455 + Math.sin(t) * 16, 5, 650 + Math.cos(t) * 16, 5, 5, 22, 1).rotation.y = t;
    }
    for (const z of [586, 635]) {
      ring(beam, m.steel, s * 414, 2, z, 12, 4, 5, 'y', 14);
      bolt(beam, s * 414, 5, z, 'y', 5);
    }
    const retainer = poly(
      [
        [290, 698],
        [329, 694],
        [360, 788],
        [252, 793],
      ].map(([x, z]) => [s * x, z]),
      7,
    );
    shelf(beam, m.trim, retainer, -12, 16, 2);
    bolt(beam, s * 307, 7, 710, 'y', 5);
  }
  // Rubber leading seal and the apron over the bumper. The underside is
  // open, leaving the V stays and the cooling pack visible from below.
  const skirt = poly(
    [
      [-606, 634],
      [-477, 708],
      [-213, 738],
      [213, 738],
      [477, 708],
      [606, 634],
      [585, 737],
      [465, 801],
      [225, 847],
      [92, 851],
      [67, 865],
      [-67, 865],
      [-92, 851],
      [-225, 847],
      [-465, 801],
      [-585, 737],
    ],
    28,
  );
  shelf(beam, m.trim, skirt, -34, 18, 4);
  const lip: Point3[] = [
    [-600, -6, 656],
    [-482, -8, 755],
    [-300, -8, 792],
    [0, -8, 805],
    [300, -8, 792],
    [482, -8, 755],
    [600, -6, 656],
  ];
  pipe(beam, m.black, lip, 16);
  pipe(
    beam,
    m.rubber,
    lip.map(([x, y, z]) => [x, y + 9, z - 14]),
    7,
  );
  pipe(
    beam,
    m.steel,
    [
      [-79, 9, 751],
      [-67, 20, 752],
      [-26, 24, 754],
      [28, 24, 754],
      [67, 20, 752],
      [79, 9, 751],
    ],
    5,
  );
  for (const x of [-192, 192]) {
    box(beam, m.black, x, -15, 809, 54, 9, 38, 4);
    box(beam, m.void, x, -10, 810, 19, 1, 13, 1);
  }
}

// The lamp frames have a broad moulded upper surface, with a continuous
// water channel from the cowl, clips and a ribbed inboard flange.
export function sideFinisher(api: ModelTools, lamp: Group, s: number) {
  const { m, pipe, box, bolt, poly, shelf, hole, ring } = api;
  const side = (points: Point2[]) =>
    poly(
      points.map(([x, z]) => [x * s, z]),
      16,
    );
  const cheek = side([
    [500, 565],
    [498, 485],
    [542, 347],
    [660, 206],
    [701, 178],
    [733, 255],
    [714, 470],
    [648, 593],
    [591, 649],
    [556, 617],
  ]);
  hole(cheek, s * 578, 534, 16, 44, 24);
  shelf(lamp, m.black, cheek, 356, 24, 3);
  const lid = side([
    [530, 507],
    [570, 378],
    [659, 273],
    [695, 287],
    [684, 487],
    [642, 553],
    [598, 569],
    [596, 498],
  ]);
  shelf(lamp, m.trim, lid, 397, 9, 2);
  for (const x of [614, 625, 636, 647, 658]) {
    box(lamp, m.trimEdge, s * x, 407, 414, 3, 4, 91, 1).rotation.y = -0.19 * s;
  }
  const gutter: Point3[] = [
    [678 * s, 447, -44],
    [732 * s, 446, 85],
    [746 * s, 404, 225],
    [711 * s, 395, 406],
    [686 * s, 390, 525],
    [649 * s, 395, 601],
    [600 * s, 401, 656],
  ];
  pipe(lamp, m.black, gutter, 21);
  pipe(
    lamp,
    m.rubber,
    gutter.map(([x, y, z]) => [x - 12 * s, y + 14, z - 3]),
    7,
  );
  for (const [x, z] of [
    [659, 339],
    [635, 510],
    [552, 494],
  ]) {
    ring(lamp, m.steel, s * x, 407, z, 11, 4, 4, 'y', 12);
    bolt(lamp, s * x, 409, z, 'y', 5);
  }
  // Side baffles turn inwards at the radiator and leave access to
  // both lower fasteners. The tank occupies the shorter side.
  const shroud = side([
    [366, 580],
    [364, 412],
    [399, 328],
    [458, 258],
    [607, 262],
    [629, 309],
    [564, 499],
    [492, 568],
  ]);
  hole(shroud, s * 426, 428, 27, 42, 18);
  hole(shroud, s * 467, 505, 14);
  shelf(lamp, m.black, shroud, 366, 9, 2);
  const flange: Point3[] = [
    [371 * s, 374, 553],
    [377 * s, 376, 410],
    [411 * s, 384, 324],
    [470 * s, 396, 263],
    [612 * s, 398, 278],
  ];
  pipe(lamp, m.trimEdge, flange, 9);
  for (const [x, z] of [
    [388, 490],
    [432, 351],
    [492, 304],
  ]) {
    ring(lamp, m.steel, x * s, 377, z, 12, 4, 3, 'y', 16);
    bolt(lamp, x * s, 380, z, 'y', 6);
  }
  const corner = side([
    [640, 23],
    [702, 13],
    [729, 168],
    [690, 331],
    [622, 294],
    [621, 216],
    [645, 146],
  ]);
  shelf(lamp, m.trimEdge, corner, 335, 15, 3);
  const stiffener = side([
    [624, 244],
    [646, 213],
    [690, 324],
    [631, 304],
    [535, 465],
    [512, 452],
  ]);
  shelf(lamp, m.black, stiffener, 351, 22, 2);
  if (s < 0) {
    const apron = side([
      [463, -33],
      [596, -28],
      [593, 95],
      [675, 202],
      [631, 298],
      [477, 290],
      [443, 190],
    ]);
    hole(apron, -582, 75, 60, 55, 26);
    shelf(lamp, m.black, apron, 348, 8, 2);
    pipe(
      lamp,
      m.trim,
      [
        [-468, 357, -15],
        [-451, 359, 126],
        [-457, 366, 241],
        [-482, 370, 277],
      ],
      6,
    );
    for (const z of [34, 148, 229]) bolt(lamp, -475, 357, z, 'y', 5);
    washerNeck(api, lamp);
  }
}

// Visible landmark on the belt side. Only the portion above the inner
// wing is inferred from the photograph, without assigning a new SKU.
function washerNeck({ T, m, pipe, box, cyl, ring, bolt }: ModelTools, lamp: Group) {
  const neck = new T.Group();
  lamp.add(neck);
  neck.position.set(-561, 455, 30);
  const bend: Point3[] = [
    [0, -9, 0],
    [-8, -43, 3],
    [-37, -89, 28],
    [-84, -117, 67],
    [-103, -136, 114],
    [-105, -169, 150],
  ];
  pipe(neck, m.black, bend, 19);
  for (const y of [-12, -18, -24]) ring(neck, m.trimEdge, -2, y, 1, 22, 18, 3, 'y', 24);
  box(neck, m.trim, -104, -128, 154, 40, 13, 73, 4);
  bolt(neck, -105, -121, 173, 'y', 5);
  const cap = new T.Group();
  neck.add(cap);
  cap.rotation.z = -0.15;
  cyl(cap, m.sensorBlue, 0, -3, 0, 31, 9, 'y', 40);
  ring(cap, m.sensorBlue, 0, 2, 0, 30, 27, 3, 'y', 40);
  box(cap, m.sensorBlue, 0, -2, 31, 24, 6, 12, 3);
  cyl(cap, m.sensorBlue, 0, -3, -30, 4, 28, 'x', 12);
  // Raised windscreen and two arcs of spray on the blue lid.
  pipe(
    cap,
    m.black,
    [
      [-16, 2, -2],
      [-8, 2, -4],
      [8, 2, -4],
      [16, 2, -2],
      [11, 2, 11],
      [0, 2, 10],
      [-11, 2, 11],
      [-16, 2, -2],
    ],
    1.3,
  );
  for (const s of [-1, 1]) {
    pipe(
      cap,
      m.black,
      [
        [s * 2, 2, 4],
        [s * 4, 2, -7],
        [s * 10, 2, -14],
        [s * 16, 2, -12],
      ],
      1.3,
    );
  }
}
