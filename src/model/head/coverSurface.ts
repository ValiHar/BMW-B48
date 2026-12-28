import type { Point2 } from '../types.ts';
import type { HeadTools } from './index.ts';

// Molded features inferred from the top and underside of 11127952875.
// Keep the existing pump, loom, breather and filler datums in this model.
// The windows follow the centre rail and have a narrow, stepped lower lip.
export const coverWindows = [
  [-132, 31],
  [-34, 41],
  [45, 59],
  [131, 56],
] as const;

export function coverSurface(tools: HeadTools) {
  sideMolding(tools);
  centerRail(tools);
  separatorBaffles(tools);
  upperMolding(tools);
  coverFittings(tools);
}

function sideMolding({ m, cover, sides, box, poly, face, ring, cyl, pipe, across }: HeadTools) {
  // The deep side apron tapers to the lower seal. Keep the two
  // penetrations on the inlet side clear of the stiffening webs.
  for (const s of sides) {
    const reliefs =
      s > 0
        ? [
            [-102, -42],
            [23, 75],
            [101, 165],
          ]
        : [
            [-163, -104],
            [-73, -20],
            [19, 70],
            [106, 163],
          ];
    for (const [a, b] of reliefs) {
      const shape = poly(
        [
          [a, 385],
          [a - 4, 373],
          [a, 362],
          [a + 9, 357],
          [b - 10, 357],
          [b, 364],
          [b + 1, 380],
          [b - 4, 385],
        ],
        4,
      );
      face(cover, m.black, shape, s > 0 ? 81 : -90, 9, 0.65);
      box(cover, m.black, (a + b) / 2, 358, s * 88, b - a - 10, 3.8, 8, 1);
      const cheek = poly(
        [
          [a, 365],
          [b, 365],
          [b - 8, 357],
          [b - 13, 328],
          [a + 14, 328],
          [a + 9, 357],
        ],
        3,
      );
      face(cover, m.black, cheek, s > 0 ? 81 : -86, 5, 0.65);
    }
    for (const x of [-170, -86, 4, 83, 166]) {
      if (s > 0 && (x === -86 || x === 4)) continue;
      ring(cover, m.black, x, 379, 83 * s, 5.1, 2.4, 19, 'y', 16);
      cyl(cover, m.void, x, 387, 83 * s, 2.4, 0.7, 'y', 12);
      box(cover, m.black, x, 367, 85 * s, 2.5, 26, 10, 0.4);
    }
    // Smaller molded cells between the two bearing bosses.
    for (const z of [-17, -7, 7, 17]) {
      const cell = poly(
        [
          [z - 1.25, 322],
          [z + 1.25, 322],
          [z + 1.25, 374],
          [z - 1.25, 378],
        ],
        0.6,
      );
      across(cover, m.black, cell, 196.6 * s, 2.1);
    }
    for (const y of [327, 335, 343, 351, 359, 367]) {
      box(cover, m.black, 196.8 * s, y, 0, 2, 2, 39, 0.2);
    }
  }
  // Ribbed boss around the tilted high-pressure-pump drive.
  for (const d of sides) {
    const x = -140 + 21 * d;
    ring(cover, m.black, x, 360, 87, 6, 3.2, 9, 'z', 18);
    pipe(
      cover,
      m.black,
      [
        [x, 378, 84],
        [x + 5 * d, 368, 86],
        [x + 6 * d, 347, 85],
        [x + 8 * d, 331, 85],
      ],
      1.8,
    );
    pipe(
      cover,
      m.black,
      [
        [-140 + 9 * d, 334, 84],
        [x, 332, 85],
        [x + 8 * d, 326, 84],
      ],
      1.7,
    );
  }
  for (const [x, y] of [
    [-34, 348],
    [4, 348],
  ]) {
    ring(cover, m.black, x, y, 86, 6.2, 3.3, 7, 'z', 18);
  }
}

function centerRail({
  m,
  cover,
  seal,
  box,
  poly,
  shelf,
  slot,
  ring,
  pipe,
  webs,
  sides,
  local,
  capX,
  capZ,
  X,
}: HeadTools) {
  for (const [x, w] of coverWindows) {
    const dx = w / 2;
    const frame = poly(
      [
        [x - dx - 3, 19],
        [x + dx + 3, 19],
        [x + dx + 3, 38],
        [x + 10, 38],
        [x, 41],
        [x - 10, 38],
        [x - dx - 3, 38],
      ],
      3,
    );
    slot(frame, x, 28.5, w, 13, 3);
    shelf(cover, m.black, frame, 377, 9, 0.5);
    shelf(cover, m.dark, frame, 394, 1.4, 0.4);
    // The thin transverse ties stiffen the long windows.
    box(cover, m.black, x + dx * 0.38, 387, 28, 2.4, 19, 17, 0.4);
    for (const d of sides) box(cover, m.black, x + dx * d, 383, 30, 3, 13, 19, 0.4);
  }
  for (const s of sides) {
    const contour: Point2[] = [];
    for (const x of X) {
      contour.push(
        [x - 43, 38],
        [x - 27, 38],
        [x - 16, 40],
        [x, 43],
        [x + 16, 40],
        [x + 27, 38],
        [x + 43, 38],
      );
    }
    const edge = contour.map(([x, z]) => [x, 330, s > 0 ? z : -18] as [number, number, number]);
    pipe(seal, m.rubber, edge, 1.9);
    pipe(
      cover,
      m.black,
      contour.map(([x, z]) => {
        const offset = x - capX;
        const neck = Math.abs(offset) < 32 ? capZ + Math.sqrt(32 ** 2 - offset ** 2) : 0;
        return [x, 394, s > 0 ? Math.max(z, neck) : -18];
      }),
      1.8,
    );
    pipe(
      seal,
      m.rubber,
      [
        [s * 179.5, 330, -18],
        [s * 183, 330, -14],
        [s * 183, 330, 32],
        [s * 179.5, 330, 38],
      ],
      1.9,
    );
    for (const x of webs) {
      const u = x === 0 && s > 0 ? 13 : x;
      const boss = local(cover, u, 357, 85 * s);
      ring(boss, m.dark, 0, 0, 0, 8.5, 3.8, 2, 'y', 18);
      ring(boss, m.light, 0, 0.4, 0, 5.4, 3.25, 1, 'y', 18);
      for (const d of sides) {
        box(boss, m.black, d * 7, -17, -3 * s, 2.5, 30, 11, 0.5).rotation.z = d * 0.11;
      }
    }
    for (const x of [-91, 91]) {
      ring(seal, m.rubber, x, 316, 85 * s, 8.3, 4.4, 3.7, 'y', 24);
    }
  }
  for (const x of [-176, -91, 0, 91, 176]) {
    ring(cover, m.dark, x, 400.9, 0, 9.7, 3.5, 1.2, 'y', 22);
    ring(cover, m.milled, x, 401.3, 0, 5.55, 3.3, 0.8, 'y', 18);
  }
}

function separatorBaffles({ cover, m, poly, shelf, slot, hole, ring, pipe, box, capX, capZ }: HeadTools) {
  // The covers close the labyrinth underneath the shell. Preserve the
  // drain cutouts and the opening around the oil filler neck.
  const front = poly(
    [
      [-122, 42],
      [-111, 42],
      [-108, 55],
      [-89, 65],
      [-68, 61],
      [-58, 43],
      [101, 43],
      [112, 52],
      [108, 76],
      [-119, 76],
    ],
    4,
  );
  // Trim the inner edge around the oil filler, without narrowing its bore.
  front.holes.push(
    poly(
      [
        [-43, 49],
        [-26, 49],
        [-26, 62],
        [-43, 62],
      ],
      2,
      true,
    ),
  );
  slot(front, 88, 58, 14, 16, 2);
  const rear = poly(
    [
      [-131, -58],
      [-122, -76],
      [-22, -74],
      [-14, -64],
      [28, -64],
      [42, -50],
      [48, -35],
      [26, -26],
      [-31, -29],
      [-56, -35],
      [-120, -35],
    ],
    5,
  );
  slot(rear, -105, -53, 18, 23, 2);
  hole(rear, 23, -42, 6);
  for (const baffle of [front, rear]) {
    shelf(cover, m.dark, baffle, 381.8, 3);
    shelf(cover, m.milled, baffle, 380.5, 1.25, 0.25);
  }
  for (const [x, z] of [
    [-111, 69],
    [9, 53],
    [97, 70],
    [-77, -63],
    [16, -52],
  ]) {
    ring(cover, m.iron, x, 379.7, z, 3.95, 1.9, 1.5, 'y', 14);
    box(cover, m.dark, x, 379, z, 3.3, 0.4, 1);
  }
  pipe(
    cover,
    m.milled,
    [
      [-84, 380, 69],
      [-28, 380, 67],
      [2, 380, 62],
      [49, 380, 62],
      [68, 380, 70],
      [91, 380, 70],
    ],
    0.95,
  );
  pipe(
    cover,
    m.milled,
    [
      [-83, 380, -63],
      [-45, 380, -64],
      [-15, 380, -54],
      [24, 380, -53],
    ],
    0.95,
  );
  ring(cover, m.black, capX, 383.5, capZ, 23, 20, 3, 'y', 32);
}

function upperMolding({ m, cover, poly, shelf, box, pipe, ring, cyl, part, screw, sides }: HeadTools) {
  const front = poly(
    [
      [-54, 43],
      [-32, 42],
      [-25, 39],
      [94, 39],
      [102, 43],
      [110, 42],
      [114, 66],
      [99, 72],
      [69, 69],
      [65, 75],
      [12, 75],
      [5, 68],
      [-35, 73],
      [-57, 63],
    ],
    3,
  );
  shelf(cover, m.black, front, 394, 8, 1.25);
  const rear = poly(
    [
      [-122, -79],
      [-28, -79],
      [-14, -68],
      [9, -68],
      [24, -38],
      [14, -26],
      [-23, -33],
      [-73, -45],
      [-112, -42],
    ],
    4,
  );
  shelf(cover, m.black, rear, 394, 9, 1);
  // Split line on the molded separator shell and two locating towers.
  pipe(
    cover,
    m.dark,
    [
      [-118, 404, -75],
      [-70, 404, -76],
      [-35, 404, -74],
      [-17, 404, -60],
      [1, 404, -57],
      [13, 404, -38],
    ],
    1,
  );
  for (const [x, z] of [
    [-87, -62],
    [-113, -49],
    [-42, 53],
    [106, 45],
    [-141, -26],
    [174, -26],
    [167, 23],
  ]) {
    const base = x === -87 || x === -113 || x === -42 || x === 106 ? 403 : 394;
    ring(cover, m.black, x, base + 2, z, 5.3, 2.5, 7, 'y', 18);
    ring(cover, m.dark, x, base + 5.4, z, 4.9, 2.45, 0.7, 'y', 18);
    cyl(cover, m.void, x, base + 0.5, z, 2.4, 0.5, 'y', 12);
  }
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const x = 6 + 29 * i;
      box(cover, m.black, x, 397, 72, 2.4, 10, 14, 0.5);
      box(cover, m.black, x + 13, 397, 72, 26, 2, 2, 0.4).rotation.z = s * 0.33;
    }
    // Radial gussets where the roof rolls into the VANOS return.
    for (const z of [11, 33, 54]) {
      const rib = box(cover, m.black, 180, 395, s * z, 23, 8, 2.4, 0.6);
      rib.rotation.z = 0.19;
    }
  }
  // Existing lambda-probe support shares one screw with 18_1484.
  for (const [x, y] of [
    [61, 330],
    [113, 337],
    [136, 330],
  ]) {
    ring(cover, m.black, x, y, -80, 6.2, 2.6, 7, 'z', 16);
    screw(part('probeClip'), [x, y, -87], [0, 0, -1], 5, 13);
  }
}

// 11_9080 positions 09 and 22. Symbolic warning panel and cable spring clip.
// No generated serial numbers or production codes are used as model details.
function coverFittings({ m, part, local, box, cyl, poly, hole, shelf, sides, ring, across }: HeadTools) {
  const decal = local(part('coverDecal'), 46, 403.3, 53);
  box(decal, m.white, 0, 0, 0, 101, 0.46, 22, 0.15);
  box(decal, m.brass, -42.25, 0.29, 0, 16, 0.22, 21, 0.1);
  for (const [x, z, width, angle] of [
    [-24, -1, 16, 1.07],
    [-32, -1, 16, -1.07],
    [-28, 6, 16, 0],
  ]) {
    box(decal, m.black, x, 0.4, z, width, 0.25, 0.95).rotation.y = -angle;
  }
  const flash = poly([
    [-27, -5],
    [-31, 1],
    [-28, 0.8],
    [-29, 5],
    [-24, -1],
    [-27, -0.8],
  ]);
  shelf(decal, m.black, flash, 0.32, 0.24);
  for (const x of [-10, 36]) {
    box(decal, m.black, x, 0.4, 2, 9, 0.2, 9, 0.15);
    for (let i = 0; i < 4; i++) box(decal, m.black, x - 3 + i * 2, 0.4, -4, 1.2, 0.25, 7 - i * 0.7);
    box(decal, m.black, x + 5, 0.4, 1, 1.8, 0.22, 6).rotation.y = 0.7;
  }
  for (const s of sides) box(decal, m.servoRed, 36, 0.65, 0, 1.8, 0.26, 23).rotation.y = s * 0.8;
  box(decal, m.dark, 8, 0.4, -1, 1.6, 0.24, 13);
  cyl(decal, m.dark, 8, 0.4, 5, 3, 0.24, 'y', 14);
  for (const z of [-6, -2, 2]) box(decal, m.dark, 11, 0.4, z, 4, 0.2, 0.9);
  const clip = local(part('coverClip'), 164, 398, 33);
  const base = poly(
    [
      [-8, -5],
      [-5, -8],
      [6, -8],
      [9, -5],
      [9, 8],
      [-8, 8],
    ],
    1.8,
  );
  hole(base, 0, 0, 2.5);
  shelf(clip, m.dark, base, -4, 2, 0.35);
  ring(clip, m.steel, 0, -2, 0, 4, 2.6, 1, 'y', 14);
  for (const s of sides) {
    const spring = poly(
      [
        [s * 6, -3],
        [s * 9, 2],
        [s * 8, 9],
        [s * 4, 11],
        [s * 5, 13],
        [s * 9, 12],
        [s * 9, 14],
        [s * 3, 15],
        [s * 2, 10],
        [s * 6, 7],
        [s * 6, 1],
        [s * 4, -3],
      ],
      0.8,
    );
    across(clip, m.black, spring, 0, 12, 0.26);
  }
}
