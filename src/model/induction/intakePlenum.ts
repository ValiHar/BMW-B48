import type { Point2, Point3 } from '../types.ts';
import type { InductionTools } from './index.ts';

// Plate 11_9089 and photographs of 11 61 8 487 589. The joint has four
// asymmetric seals and a shared row of five captive M6 fasteners. Heights
// of the ribs and seating depths are estimates relative to the port pitch.
export function intakePlenum(api: InductionTools) {
  const { m, part, sub, face, box, poly, pipe, ring, X, screw, across, shelf, cyl } = api;
  const shell = part('manifold');
  const port = (scale: number): Point2[] =>
    [
      [-26, -11],
      [-20, -20],
      [20, -20],
      [26, -11],
      [25, 10],
      [14, 17],
      [0, 23],
      [-14, 17],
      [-25, 10],
    ].map(([x, y]) => [x * scale, y * scale]);
  for (const x of X) {
    const runner = sub(shell, x, 269, 92);
    const seal = poly(port(1.05), 7);
    seal.holes.push(poly(port(0.96), 6, true));
    const joint = sub(part('manifoldSeals'), x, 269, 92);
    face(joint, m.copper, seal, 0, 2, 0.22);
    const entry = poly(port(1.12), 8);
    entry.holes.push(poly(port(0.88), 6, true));
    face(runner, m.black, entry, 2, 12, 0.65);

    const bend: Point3[] = [
      [0, 0, 13],
      [0, 0, 34],
      [0, -3, 58],
      [0, -12, 78],
      [0, -31, 92],
      [0, -54, 94],
    ];
    pipe(runner, m.black, bend, 20.7).scale.x = 1.37;
    api.liner(runner, m.trim, bend, 17.6).scale.x = 1.29;
    for (const dx of [-24, -16, -8, 0, 8, 16, 24]) {
      const lift = 24 * Math.sqrt(1 - (dx / 31) ** 2);
      const rib = poly(
        [
          [13, lift - 7],
          [13, lift + 1],
          [36, lift + 1],
          [68, lift - 1],
          [87, lift - 7],
          [109, lift - 24],
          [114, lift - 40],
          [99, lift - 45],
          [86, lift - 20],
          [61, lift - 9],
        ],
        3,
      );
      across(runner, m.black, rib, dx, 1.8);
      // Cross-hatch the underside as on the injection moulded shell.
      across(
        runner,
        m.black,
        poly(
          [
            [13, -lift + 5],
            [14, -lift - 2],
            [48, -lift - 4],
            [67, -lift - 12],
            [76, -lift - 4],
            [51, -lift + 4],
          ],
          2,
        ),
        dx,
        1.6,
      );
    }
    const boss = sub(runner, 0, 19, 46, Math.atan2(19, 49));
    ring(boss, m.black, 0, 1, 0, 11.8, 7.3, 14, 'y', 22);
    ring(boss, m.trimEdge, 0, 9, 0, 10.4, 7.2, 2, 'y', 22);
    for (const z of [29, 51, 67]) {
      const bridge = poly(
        [
          [-30, 0],
          [-25, 17],
          [-14, 23],
          [14, 23],
          [25, 17],
          [30, 0],
          [27, -5],
          [18, 10],
          [-18, 10],
          [-27, -5],
        ],
        3,
      );
      face(runner, m.black, bridge, z, 1.65).position.y = z === 67 ? -3 : 0;
    }
  }

  for (const [x, sign] of [
    [-174, 1],
    [-91, -1],
    [0, 1],
    [91, -1],
    [174, 1],
  ]) {
    const y = 269 + 12 * sign;
    const mount = sub(shell, x, y, 0);
    ring(mount, m.black, 0, 0, 103, 10, 3.8, 18, 'z', 24);
    ring(mount, m.steel, 0, 0, 113, 6.8, 3.4, 2, 'z', 20);
    screw(part('manifoldBolts'), [x, y, 114], [0, 0, 1], 6, 33.5);
    for (const s of [-1, 1]) {
      if (Math.abs(x + s * 20) > 179) continue;
      box(mount, m.black, s * 14, -sign * 3, 98, 17, 13, 7, 2).rotation.z = -s * sign * 0.32;
      for (const offset of [-4, 4]) {
        shelf(
          mount,
          m.black,
          poly(
            [
              [s * 6, 99],
              [s * 6, 110],
              [s * 23, 133],
              [s * 23, 99],
            ],
            1,
          ),
          offset - 2,
          1.9,
        );
      }
    }
  }
  for (const x of [-93, 0, 93]) {
    box(shell, m.black, x, 263, 158, 44, 6, 32, 1.3);
    cyl(shell, m.black, x, 270, 167, 6, 20, 'y', 18);
    ring(shell, m.trimEdge, x, 281, 167, 6.5, 3.1, 4, 'y', 18);
  }
  barrel(api);
  cableMounts(api);
}

function barrel({ part, m, Y, Z, shaft, ring, box, poly, shelf, pipe, cyl }: InductionTools) {
  const shell = part('manifold');
  // The barrel narrows and the stiffening ribs terminate just before the
  // three-eared throttle flange, leaving a smooth neck for the branch.
  shaft(shell, m.black, -9, Y, Z, 308, 37, 35, 48);
  shaft(shell, m.black, -169, Y, Z, 12, 30, 37);
  shaft(shell, m.black, -176, Y, Z, 3, 28, 30);
  ring(shell, m.black, 171.5, Y, Z, 32, 27, 53, 'x', 40);
  ring(shell, m.trimEdge, 198, Y, Z, 35, 27, 2, 'x', 36);
  for (let i = 0; i < 38; i++) {
    const x = -166 + i * 9.15;
    const r = 42 - 0.048 * i - Math.max(0, i - 33) * 1.48;
    ring(shell, m.black, x, Y, Z, r, i > 33 ? 31 : 34.5, 1.85, 'x', 36);
    if (i % 3 === 0) cyl(shell, m.trim, x, Y - 3, Z + r - 0.35, 1.65, 1.6, 'z', 10);
  }
  const ridge: Point2[] = [
    [-180, 198],
    [-159, 221],
    [-61, 235],
    [13, 233],
    [107, 227],
    [162, 216],
    [191, 208],
    [199, 209],
    [189, 216],
    [162, 224],
    [107, 235],
    [11, 241],
    [-62, 242],
    [-160, 229],
    [-180, 204],
  ];
  shelf(shell, m.black, poly(ridge, 6), 216.3, 3.5, 0.4);
  pipe(
    shell,
    m.black,
    [
      [-165, 239, 191],
      [-174, 266, 197],
      [-161, 277.8, 201],
      [-142, 277.8, 201],
      [-44, 277.8, 201],
      [-23, 277.8, 201],
      [18, 272.6, 201],
      [36, 272.6, 201],
      [126, 272.6, 201],
      [148, 272.6, 201],
      [166, 267, 193],
      [166, 255, 187],
    ],
    2.25,
  );
  ring(shell, m.rubber, -92, 277.8, 201, 6.9, 2.4, 135, 'x', 18);
  ring(shell, m.black, 166, 245, 187, 8.5, 5.5, 26, 'y', 22);
  ring(shell, m.dark, 166, 258, 187, 9, 5.8, 2, 'y', 22);
  box(shell, m.trimEdge, 169, 205, 217, 27, 15, 2, 1);
  box(shell, m.white, 169, 205, 218, 21, 10, 1, 0.4);
}

// Split clips sit on moulded tabs. One root per service part lets the
// viewer count and isolate the retaining hardware independently.
function cableMounts({ T, part, m, sub, box, extrude, ring, pipe }: InductionTools) {
  const shell = part('manifold');
  for (const [x, id, r] of [
    [-142, 'manifoldClips', 7.8],
    [-44, 'manifoldClips', 7.8],
    [36, 'inletClip', 2.6],
    [126, 'rearClip', 2.6],
  ] as const) {
    const z = 201;
    box(shell, m.black, x, 261, z, 16, 14, 9, 1);
    const clip = sub(part(id), x, 268, z);
    box(clip, m.trimEdge, 0, 0, 0, 10, 3, 12, 0.7);
    if (id === 'rearClip') {
      for (const side of [-1, 1]) {
        box(clip, m.trimEdge, 0, -4, side * 5, 6, 8, 2, 0.6);
        box(clip, m.trimEdge, 0, -7, side * 4, 6, 2, 3.5, 0.4);
      }
    } else box(clip, m.trimEdge, 0, -4, 4, 8, 8, 3, 1);
    const path = new T.Shape();
    const outside = r + 1.6;
    path.absarc(0, 0, outside, 2.14, 7.28, false);
    path.absarc(0, 0, r, 7.28, 2.14, true);
    path.closePath();
    const spring = extrude(clip, m.trimEdge, path, 6, 0.22);
    spring.rotation.y = Math.PI / 2;
    spring.position.set(-3, r + 2, 0);
  }
  const tie = sub(part('intakeTie'), -14, 218, 239);
  ring(tie, m.rubber, 0, 0, 0, 10.2, 9, 4.2, 'x', 24);
  box(tie, m.black, 0, 10, 0, 7, 5, 7, 1);
  pipe(
    tie,
    m.rubber,
    [
      [0, 11, 0],
      [0, 10, -10],
      [0, 5, -12],
    ],
    1.5,
  );
}
