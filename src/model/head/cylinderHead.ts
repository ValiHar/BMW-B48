import type { Point2 } from '../types.ts';
import type { HeadTools } from './index.ts';
import { portFlange, cutPorts, outletX } from './exhaustFlange.ts';
import { deckProfile } from '../castings/deck.ts';
export function cylinderHead({
  T,
  part,
  unit,
  m,
  box,
  cyl,
  ring,
  socket,
  screw,
  pi,
  tau,
  X,
  head,
  sides,
  webs,
  poly,
  hole,
  slot,
  shelf,
  face,
  across,
  mirrored,
}: HeadTools) {
  const bracket = part('headBracket');
  // 11_9081:17. Recessed casting with three counterbored seats and
  // triangular gussets carrying the load to the upper machined flange.
  const profile = poly(
    [
      [-64, 278],
      [-56, 267],
      [-20, 269],
      [-12, 265],
      [46, 268],
      [58, 278],
      [58, 295],
      [48, 300],
      [-58, 300],
    ],
    4,
  );
  for (const z of [-48, 0, 42]) hole(profile, z, 285, 5);
  for (const z of [-24, 21]) slot(profile, z, 282, 19, 12, 4);
  across(bracket, m.cast, profile, -205, 16, 0.55);
  const ledge = poly(
    [
      [-250, -43],
      [-236, -60],
      [-199, -59],
      [-199, 52],
      [-229, 54],
      [-253, 35],
    ],
    6,
  );
  for (const z of [-33, 24]) hole(ledge, -240, z, 8.5);
  for (const z of [-4, 44, -49]) hole(ledge, -221, z, 4.2);
  shelf(bracket, m.milled, ledge, 296, 6, 0.45);
  for (const z of [-56, -37, -11, 11, 34, 52]) {
    const gusset = poly(
      [
        [-237, 295],
        [-212, 272],
        [-208, 272],
        [-208, 298],
        [-237, 298],
      ],
      1.8,
    );
    face(bracket, m.cast, gusset, z - 1.6, 3.2, 0.35);
  }
  for (const z of [-48, 0, 42]) {
    ring(bracket, m.cast, -217, 285, z, 11, 5, 21, 'x', 22);
    ring(bracket, m.milled, -228, 285, z, 10.4, 5, 1.5, 'x', 22);
    screw(bracket, [-228.75, 285, z], [-1, 0, 0], 8, 35);
  }
  for (const z of [-33, 24]) {
    ring(bracket, m.cast, -240, 289, z, 13, 8, 16);
    ring(bracket, m.light, -240, 302.7, z, 11.6, 8, 1.4);
  }
  const eye = part('liftingEye');
  const liftingTab = poly(
    [
      [-186, 288],
      [-154, 288],
      [-154, 304],
      [-163, 318],
      [-150, 342],
      [-159, 356],
      [-179, 356],
      [-190, 343],
      [-177, 316],
      [-186, 306],
    ],
    7,
  );
  hole(liftingTab, -169, 341, 10, 10, 26);
  for (const x of [-178, -160]) hole(liftingTab, x, 298, 4.35);
  face(eye, m.steel, liftingTab, -105.8, 5.6, 0.6);
  ring(eye, m.iron, -169, 341, -103, 12.7, 10, 6.6, 'z', 28);
  for (const x of [-178, -160]) {
    cyl(eye, m.steel, x, 298, -93, 9, 16, 'z', 16);
    screw(eye, [x, 298, -106], [0, 0, -1], 8, 22);
  }
  const sensor = part('coolantSender');
  cyl(sensor, m.brass, 119, 284, -84, 6, 22, 'z');
  for (let i = 0; i < 8; i++) cyl(sensor, m.steel, 119, 284, -81 - 1.3 * i, 6.6, 0.72, 'z', 16, 6.1);
  ring(sensor, m.copper, 119, 284, -92, 8, 6, 1.3, 'z', 22);
  box(sensor, m.rubber, 119, 284, -118, 14, 10, 0.5, 2);
  box(sensor, m.dark, 119, 291, -111, 8, 3, 8, 0.65);
  for (const x of [115.5, 122.5]) box(sensor, m.brass, x, 284, -118.5, 1.3, 2, 2);
  cyl(sensor, m.steel, 119, 284, -97, 9, 9, 'z', 6);
  box(sensor, m.black, 119, 284, -109, 16, 14, 18, 3);
  socket('headTemp', sensor, 119, 284, -118, 0, Math.PI);
  const vent = part('bleedFitting');
  cyl(vent, m.steel, -96, 252, 81, 8, 25, 'z');
  for (const z of [77, 88, 92]) ring(vent, m.rubber, -96, 252, z, 9, 7, 2, 'z');
  ring(vent, m.dark, -96, 252, 98, 6, 4, 11, 'z');
  const base = mirrored([
    [-196, 63],
    [-185, 74],
    [-154, 74],
    [-145, 69],
    [-118, 69],
    [-109, 74],
    [-73, 74],
    [-65, 69],
    [-25, 69],
    [-17, 74],
    [16, 74],
    [24, 69],
    [62, 69],
    [72, 74],
    [106, 74],
    [114, 69],
    [149, 69],
    [158, 74],
    [185, 74],
    [197, 62],
  ]);
  shelf(head, m.milled, deckProfile({ poly, hole, slot }, 40), 227, 9);
  for (let layer = 1; layer < 3; layer++) {
    // Clearance above the intake-side divider for the steep DI nozzles.
    const upperEdge: Point2[] = [
      [-196, 63],
      [-185, 74],
      ...X.flatMap<Point2>((x) => [
        [x - 22, 74],
        [x - 11, 53],
        [x + 11, 53],
        [x + 22, 74],
      ]),
      [185, 74],
      [197, 62],
    ];
    const q = poly(layer === 2 ? [...upperEdge, ...base.slice(base.length / 2)] : base, 4);
    for (const x of X) {
      hole(q, x, 0, layer === 1 ? 6.7 : 11.2);
      if (layer === 1) hole(q, x, 19.5, 3.55, 7.3);
      for (const s of sides)
        for (const d of sides) {
          if (layer === 1) hole(q, x + d * 18, s * 18.6, s > 0 ? 13.25 : 11.85);
          if (layer === 2) hole(q, x + d * 18, s * 31, 12.85, 13.25, 24);
        }
    }
    for (const x of webs)
      for (const s of sides) {
        hole(q, x, s * 56, 6.2, 6.2, 12);
        hole(q, x, s * 33, 3.8, 3.8, 10);
      }
    for (const s of sides) hole(q, s * 187, 0, 4.4);
    shelf(head, m.cast, q, layer === 1 ? 236 : 284, layer === 1 ? 5 : 7);
  }
  // Register each spring cup with its guide. Recess the lower seats
  // instead of letting the springs disappear through the cam-box floor.
  for (const x of X)
    for (const d of sides)
      for (const s of sides) {
        const u = x + 18 * d;
        const z = 31 * s;
        const cupY = s > 0 ? 285 : 286.8;
        ring(head, m.al, u, cupY, z, 13.4, 6.1, 1.8, 'y', 22);
        ring(head, m.cast, u, 291, z, 14.4, 12.72, 12, 'y', 24);
        ring(head, m.milled, u, 297, z, 14.6, 12.8, 0.85, 'y', 24);
        // Neighbouring raised bosses carry the hydraulic lash adjusters.
        // Shorten the boss above the upper turbo stud to leave its bore open.
        const relief = s < 0 && Math.abs(u - (outletX + 33)) < 12 ? 9 : 0;
        ring(head, m.cast, u, 298 + relief / 2, 66 * s, 9.3, 7.2, 17 - relief, 'y', 20);
        ring(head, m.milled, u, 306.65, 66 * s, 9.1, 7.2, 1.1, 'y', 20);
        box(head, m.cast, u + 5 * d, 295, 49 * s, 3, 11, 16, 0.6).rotation.y = d * s * 0.23;
        box(head, m.cast, u + 14 * d, 296, 22 * s, 11, 12, 3, 0.6).rotation.y = d * s * 0.41;
      }
  // Loft the two valve throats into each oval inlet. The two exhaust collectors
  // group cylinders 1+4 and 2+3 and terminate at stacked flange openings.
  type Station = [x: number, y: number, z: number, width: number, height: number, angle: number];
  function duct(stations: Station[]) {
    const vertices: number[] = [],
      faces: number[] = [],
      N = 24;
    // Sample the short bend under each guide more closely so the stem
    // and its sleeve can pass through the upper wall of the gas port.
    const [axisX, , z0] = stations[0],
      axisSide = Math.sign(z0);
    const bend: Station[] = [];
    for (let i = 1; i < 10; i++)
      bend.push(stations[1].map((v, d) => v + ((stations[2][d] - v) * i) / 10) as Station);
    stations.splice(2, 0, ...bend);
    function nearGuide(i: number) {
      const x = vertices[3 * i] - axisX,
        y = vertices[3 * i + 1] - 231;
      const z = vertices[3 * i + 2] * axisSide - 16.9;
      return y > 20 && Math.hypot(x, z * Math.cos(0.242) - y * Math.sin(0.242)) < 4.6;
    }
    stations.forEach(([x, y, z, a, b, angle], j) => {
      for (let i = 0; i < N; i++) {
        const u = (tau * i) / N,
          v = b * Math.sin(u);
        vertices.push(x + a * Math.cos(u), y + v * Math.sin(angle), z + v * Math.cos(angle));
      }
      if (j)
        for (let i = 0; i < N; i++) {
          const k = j * N + i,
            h = j * N + ((i + 1) % N);
          if (![k - N, h - N, h, k].some(nearGuide)) faces.push(k - N, h - N, h, k - N, h, k);
        }
    });
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geom.setIndex(faces);
    geom.computeVertexNormals();
    head.add(new T.Mesh(geom, m.iron));
    const rev = geom.clone();
    rev.setIndex(faces.reverse());
    rev.computeVertexNormals();
    head.add(new T.Mesh(rev, m.steel));
  }
  for (const [i, x] of X.entries()) {
    ring(head, m.al, x, 247, 0, 10.8, 6.6, 13, 'y', 18);
    ring(head, m.al, x, 268.5, 0, 13.4, 10.2, 31, 'y', 24);
    ring(head, m.al, x, 310.5, 0, 15.2, 11.1, 40, 'y', 24);
    ring(head, m.light, x, 330, 0, 16.3, 11.15, 3.2, 'y', 24);
    for (const d of sides) {
      const u = x + d * 18,
        t = i === 0 || i === 3 ? 284 : 256;
      duct([
        [u, 241, 18.6, 13.25, 13.25, 0],
        [u, 252, 24, 12.4, 12.4, -0.54],
        [x + d * 16, 263, 38, 11.9, 13, -1.15],
        [x + d * 15, 265, 58, 8, 11, -pi / 2],
        [x + d * 14, 266, 65.4, 7, 10, -pi / 2],
      ]);
      duct([
        [u, 241, -18.6, 11.85, 11.85, 0],
        [u, 252, -25, 11, 11, 0.62],
        [x + d * 11, 258, -40, 10.8, 11, 1.3],
        [x + d * 11, 261, -44, 10.5, 10, pi / 2],
        ...(i === 0 || i === 3 ? ([[0.51 * x + d * 6, 274, -39, 8, 7.6, pi / 2]] satisfies Station[]) : []),
        [outletX + 10 * Math.sign(x) + d * 4.5, t, -51, 5, 7.5, pi / 2],
        [outletX + 10 * Math.sign(x) + d * 5, t, -69.1, 5.5, 7.7, pi / 2],
      ]);
    }
  }
  // Port faces, counterbores and cast buttresses.
  const inletSeats: Point2[] = [
    [-174, 281],
    [-91, 257],
    [0, 281],
    [91, 257],
    [174, 281],
  ];
  const inlet = (h: number, notch = false) => {
    const shoulders = notch
      ? X.slice()
          .reverse()
          .flatMap<Point2>((x) => [
            [x + 17, h],
            [x + 7, 270],
            [x - 7, 270],
            [x - 17, h],
          ])
      : [];
    const baseLine: Point2[] = [
      [-194, 257],
      [-188, 244],
      ...X.flatMap<Point2>((x, i) => [
        [x - 27, 245],
        [x - 19, 241],
        [x + 19, 241],
        [x + 27, 246],
        ...(i === X.length - 1
          ? []
          : ([
              [x + 39, 247],
              [x + 46, 246],
              [x + 57, 247],
            ] as Point2[])),
      ]),
      [189, 245],
      [194, 253],
    ];
    const q = poly([...baseLine, [194, h], ...shoulders, [-194, h]], 4);
    for (const x of X) {
      if (notch)
        q.holes.push(
          poly(
            [
              [-21, 259],
              [-12, 253],
              [12, 253],
              [21, 259],
              [21, 274],
              [16, 282],
              [9, 266],
              [-9, 266],
              [-16, 282],
              [-21, 274],
            ].map(([u, y]) => [x + u, y]),
            4,
            true,
          ),
        );
      else hole(q, x, 269, 21.76, 17, 32);
    }
    for (const [x, y] of inletSeats) hole(q, x, y, 4.2, 4.2, 16);
    return q;
  };
  face(head, m.cast, inlet(290, true), 65, 18);
  face(head, m.cast, inlet(288), 83, 3);
  face(head, m.milled, inlet(294), 86, 6);
  for (const [x, y] of inletSeats) {
    ring(head, m.al, x, y, 91.8, 7.3, 4.2, 0.6, 'z', 18);
    ring(head, m.cast, x, y, 69, 8.8, 4.25, 10, 'z', 18);
  }
  for (const x of X) {
    for (const s of sides) {
      box(head, m.cast, x + 28 * s, 246, 78, 3, 14, 14, 1).rotation.z = -s * 0.18;
    }
  }
  const rear = poly(
    [
      [-194, 236],
      [194, 236],
      [194, 297],
      [95, 298],
      [-118, 306],
      [-194, 292],
    ],
    6,
  );
  cutPorts(rear, { poly, hole });
  face(head, m.cast, rear, -74, 6);
  const flange = portFlange({ poly, hole });
  for (const [mat, z, d] of [
    [m.milled, -94, 4],
    [m.cast, -90, 16],
  ] as const) {
    const mount = face(head, mat, flange, z, d);
    mount.position.x = outletX;
    mount.position.y = 270;
  }
  // Three slightly rising ribs run along the integrated collector.
  for (const y of [247, 267, 287]) {
    const web = poly(
      [
        [-17, y - 5],
        [15, y],
        [64, y],
        [92, y - 5],
        [149, y - 5],
        [152, y - 1],
        [99, y + 1],
        [66, y + 6],
        [14, y + 6],
        [-17, y + 2],
      ],
      2,
    );
    face(head, m.cast, web, -82, 9, 1.3);
    box(head, m.cast, -141, y, -77, 76, 5, 8, 2);
  }
  for (const [x, y] of [
    [-156, 236],
    [-141, 249],
    [-123, 308],
    [-105, 307],
    [24, 305],
    [50, 305],
    [46, 235],
    [129, 302],
    [148, 242],
    [169, 306],
  ]) {
    ring(head, m.cast, x, y, -80, 10, 4, 19, 'z', 24);
    ring(head, m.milled, x, y, -90, 9.5, 4, 1.2, 'z', 24);
  }
  for (const s of sides) {
    const endPlate = poly(
      [
        [-68, 235],
        [-73, 251],
        [-69, 296],
        [-56, 311],
        [-13, 311],
        [0, 307],
        [45, 311],
        [71, 300],
        [71, 250],
        [58, 235],
      ],
      5,
    );
    if (s > 0) for (const z of [-44, 0, 44]) hole(endPlate, z, 265, 14.4, 14.4, 30);
    across(head, m.cast, endPlate, 192 * s, 9, 0.5);
    if (s > 0)
      for (const z of [-67, -22, 22, 67]) {
        const rib = poly(
          [
            [195, 236],
            [204, 239],
            [199, 268],
            [202, 301],
            [195, 308],
          ],
          2,
        );
        face(head, m.cast, rib, z - 1.7, 3.4, 0.45);
      }
    if (s < 0)
      for (const z of [-55, -23, 18, 55]) {
        cyl(head, m.al, 193.5 * s, 266, z, 10, 8, 'x', 18);
        ring(head, m.steel, 198 * s, 266, z, 8, 4, 1.6, 'x', 16);
        cyl(head, m.dark, 198 * s, 266, z, 4, 1, 'x', 10);
        box(head, m.al, 196 * s, 262, z, 5, 46, 3, 1);
      }
    if (s < 0) box(head, m.cast, 0, 307, 76 * s, 383, 18, 9, 2);
    else
      for (const x of webs) {
        const end = Math.abs(x) > 170;
        box(head, m.al, end ? x * 0.95 : x, 301, 76, end ? 34 : 68, 24, 9, 1.5);
      }
    if (s < 0) box(head, m.light, 0, 314, 79 * s, 391, 4, 13, 1);
    else
      for (const x of webs) {
        const end = Math.abs(x) > 170;
        box(head, m.light, end ? x * 0.95 : x, 314, 79, end ? 38 : 64, 4, 13, 1);
      }
    box(head, m.al, 0, 241, 69 * s, 385, 6, 12, 1.6);
    for (const x of webs) {
      ring(head, m.al, x, 263, s * 56, 10.5, 6.2, 45, 'y', 16);
      // Open bolt seats between the risers. Ten M11 x 188 head bolts, 11_9081.
      ring(head, m.al, x, 298, s * 56, 12, 6.2, 16, 'y', 24);
      const fix = unit('headScrews'),
        z = s * 56;
      ring(part('headWashers'), m.steel, x, 307.2, z, 10.7, 5.75, 2.4, 'y', 24);
      cyl(fix, m.steel, x, 214.4, z, 4.87, 188, 'y', 18);
      for (let j = 0; j < 20; j++) cyl(fix, m.iron, x, 121.2 + j * 1.55, z, 5.5, 0.85, 'y', 14, 5.04);
      cyl(fix, m.al, x, 309.6, z, 9.3, 2.4, 'y', 24);
      cyl(fix, m.steel, x, 314.5, z, 7.3, 7.5, 'y', 18);
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6;
        cyl(fix, m.al, x + 7 * Math.cos(a), 314.5, z + 7 * Math.sin(a), 1.8, 7.4, 'y', 8);
      }
      cyl(fix, m.dark, x, 318.3, z, 3.8, 0.4, 'y', 12);
      box(head, m.al, x, 312, s * 31.7, 17, 42, 24, 2);
      ring(head, m.al, x, 308, s * 22, 9, 4, 36, 'y', 18);
      // Shorter boss above the upper pulley-side turbine stud.
      const offset = s < 0 && x === -91 ? 10 : 0;
      cyl(head, m.cast, x, 310 + offset / 2, s * 70.5, 4, 40 - offset, 'y', 16);
      box(head, m.cast, x, 301 + offset / 2, s * 78, 9, 27 - offset, 18, 2);
      cyl(head, m.al, x, 311, s * 81, 8, 10, 'y', 14);
    }
    for (const x of X) {
      for (const d of sides) {
        box(head, m.al, x + d * 32, 300, 75 * s, 4, 24, 19, 1);
      }
    }
  }
}
