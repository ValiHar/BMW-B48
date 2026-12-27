import type { Group } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
// 11135A6F189. Asymmetric sealing rail, shallow sensor shelf and a deep
// pickup well. The same coordinates drive both flanges and the screws.
export const panSeats: Point2[] = [
  [-153, 106],
  [-95, 102],
  [-32, 102],
  [40, 102],
  [117, 101],
  [181, 100],
  [-197, 66],
  [-198, -64],
  [-164, -99],
  [-94, -99],
  [-52, -100],
  [36, -105],
  [97, -95],
  [184, -98],
  [225, 52],
  [225, -53],
];
export const levelSeat: Point2 = [-42, 38];
export const senderMounts: Point2[] = [
  [-23, -12],
  [23, -8],
  [-6, 24],
];
const rim: Point2[] = [
  [-207, 71],
  [-193, 91],
  [-164, 109],
  [-151, 115],
  [139, 112],
  [183, 110],
  [212, 129],
  [235, 137],
  [236, 63],
  [242, 56],
  [242, -57],
  [237, -64],
  [237, -144],
  [213, -139],
  [161, -116],
  [120, -117],
  [94, -109],
  [68, -116],
  [18, -118],
  [-158, -111],
  [-183, -102],
  [-208, -75],
  [-208, -12],
  [-195, -3],
];
const wall: Point2[] = [
  [-187, 64],
  [-179, 85],
  [-147, 99],
  [-122, 105],
  [-95, 92],
  [-63, 105],
  [-31, 91],
  [4, 104],
  [40, 90],
  [79, 105],
  [117, 90],
  [154, 103],
  [181, 91],
  [207, 84],
  [221, 71],
  [215, 52],
  [229, 39],
  [229, -37],
  [215, -53],
  [220, -82],
  [199, -99],
  [183, -86],
  [164, -106],
  [116, -105],
  [99, -84],
  [74, -104],
  [37, -96],
  [8, -90],
  [-39, -99],
  [-53, -88],
  [-71, -99],
  [-95, -87],
  [-128, -101],
  [-162, -88],
  [-184, -88],
  [-191, -62],
  [-191, -23],
  [-182, -7],
  [-187, 8],
];
// A curved step runs diagonally past the sensor, leaving the pickup
// and its chain in the deep half, towards the gearbox.
const well: Point2[] = [
  [-6, -58],
  [-12, -17],
  [-6, 6],
  [9, 27],
  [20, 70],
  [61, 82],
  [144, 81],
  [199, 74],
  [218, 43],
  [219, -41],
  [204, -71],
  [134, -76],
  [84, -72],
  [43, -64],
];
function inset(loop: Point2[], inX: number, inZ: number): Point2[] {
  return loop.map(([x, z]) => [x * inX, z * inZ]);
}
// The upper rail belongs to two separate castings. Trace each open
// contour from the saw line to its other end, then return on the inside.
function railSection(path: Point2[], gearboxSide: boolean) {
  const joint = 196;
  const keep = ([x]: Point2) => (gearboxSide ? x > joint : x < joint);
  const start = path.findIndex((v, i) => keep(v) && !keep(path[(i + path.length - 1) % path.length]));
  if (start < 0) throw Error('Sump contour does not cross the joint');
  const section: Point2[] = [];
  function cut([x, z]: Point2, [u, v]: Point2): Point2 {
    return [joint, z + ((v - z) * (joint - x)) / (u - x)];
  }
  section.push(cut(path[(start + path.length - 1) % path.length], path[start]));
  let i = start;
  while (keep(path[i])) {
    section.push(path[i]);
    i = (i + 1) % path.length;
  }
  section.push(cut(path[(i + path.length - 1) % path.length], path[i]));
  return section;
}
export function sump(api: ModelTools) {
  const { m, part, poly, hole, ring, shelf, screw, box, cyl } = api;
  const p = part('sump');
  const cavity = inset(wall, 0.963, 0.919);
  function flange(group: Group, mat: Finish, y: number, thickness: number) {
    const q = poly(rim, 7);
    q.holes.push(poly(cavity, 12, true));
    for (const [x, z] of panSeats) hole(q, x, z, 4.35, 4.35, 18);

    shelf(group, mat, q, y, thickness);
  }
  for (const gearboxSide of [false, true]) {
    const rail = poly([...railSection(rim, gearboxSide), ...railSection(cavity, gearboxSide).reverse()], 4);
    for (const [x, z] of panSeats) if (x > 196 === gearboxSide) hole(rail, x, z, 4.35);
    shelf(part(gearboxSide ? 'caseBase' : 'crankcase'), m.cast, rail, -67, 5);
  }
  flange(p, m.dark, -68, 0.9);
  flange(p, m.milled, -75, 7);
  const sides = poly(wall, 13);
  sides.holes.push(poly(cavity, 12, true));
  shelf(p, m.cast, sides, -133, 58, 0.65);
  const floor = poly(wall, 13);
  floor.holes.push(poly(well, 14, true));
  hole(floor, ...levelSeat, 18, 18, 44);
  for (const [u, v] of senderMounts) hole(floor, levelSeat[0] + u, levelSeat[1] + v, 4.4);
  shelf(p, m.cast, floor, -140, 7, 1.1);

  const bowl = poly(
    well.map(([x, z]) => [1.055 * (x - 100) + 100, z * 1.085]),
    15,
  );
  bowl.holes.push(poly(well, 14, true));
  shelf(p, m.cast, bowl, -169, 32, 1);
  const bottom = poly(
    well.map(([x, z]) => [1.035 * (x - 100) + 100, z * 1.065]),
    15,
  );
  hole(bottom, 181, 54, 6.1);
  shelf(p, m.cast, bottom, -176, 6, 2.1);

  for (const [x, z] of panSeats) {
    ring(p, m.cast, x, -81, z, 9, 4.3, 12, 'y', 26);
    ring(p, m.milled, x, -87, z, 8.5, 4.25, 1, 'y', 26);
    screw(part('sumpBolts'), [x, -87.5, z], [0, -1, 0], 8, 30);
  }
  // Internal baffles and the sloped pockets on the shallow (belt) end.
  for (const [x, z, radius] of [
    [-150, -61, 16],
    [-121, 51, 9],
    [-106, 3, 7],
    [-41, -28, 6],
    [1, 73, 9],
  ]) {
    cyl(p, m.cast, x, -133, z, radius, 11, 'y', 24);
    ring(p, m.milled, x, -140, z, radius, 3, 4, 'y', 22);
    cyl(p, m.iron, x, -140, z, 3, 1, 'y', 18);
  }
  for (const [x, z] of [
    [112, 67],
    [162, 61],
    [195, -38],
  ]) {
    cyl(p, m.cast, x, -161, z, 9, 21, 'y', 28, 14);
    ring(p, m.milled, x, -150, z, 9, 3, 1, 'y', 24);
  }
  for (const [x, z, u, v, height] of [
    [-178, -48, -80, -29, 33],
    [-180, 26, -100, 4, 36],
    [-143, 71, -102, 31, 31],
    [-3, 18, 24, 94, 53],
    [97, -74, 109, -41, 33],
    [140, -75, 153, -47, 36],
  ]) {
    const y = x > 20 ? -170 : -134;
    const length = Math.hypot(u - x, v - z);
    const web = poly(
      [
        [0, 0],
        [length, 0],
        [length, 7],
        [9, height],
        [0, height],
      ],
      3,
    );
    const rib = api.extrude(p, m.cast, web, 3, 1);
    rib.position.set(x, y, z);
    rib.rotation.y = -Math.atan2(v - z, u - x);
  }
  for (const z of [-31, 27]) {
    box(p, m.cast, -164, -141, z, 52, 9, 6, 2);
    box(p, m.cast, -190, -108, z, 14, 66, 8, 2);
  }
  // Drain and copper washer share a drilled seat at the lowest point.
  ring(p, m.milled, 181, -177, 54, 15, 6.1, 5, 'y', 32);
  ring(part('drainSeal'), m.copper, 181, -180.5, 54, 8.5, 6, 2, 'y', 32);
  screw(part('drain'), [181, -181.5, 54], [0, -1, 0], 12, 16);
  floorDetails(api, p);
  gearboxFlange(api, p);
  sender(api, p);
}

// Formed pockets around the belt end of the pan, a longitudinal rib
// below the pickup and a threaded boss on the step between the two levels.
function floorDetails({ m, poly, shelf, across, box, ring, cyl }: ModelTools, p: Group) {
  const pocket = poly(
    [
      [-184, -76],
      [-191, 47],
      [-175, 78],
      [-122, 74],
      [-117, 29],
      [-123, -22],
      [-144, -54],
    ],
    12,
  );
  shelf(p, m.cast, pocket, -135, 14, 4);
  for (const z of [-38, 5, 53]) {
    box(p, m.cast, -155, -117, z, 59, 15, 7, 3).rotation.y = z < 0 ? -0.44 : 0.14;
    box(p, m.cast, -151, -142, z, 69, 11, 15, 5).rotation.y = z < 0 ? -0.44 : 0.14;
  }
  // Fillets along the two edges of the deep floor.
  const roll = poly(
    [
      [-71, -164],
      [-71, -153],
      [-63, -153],
      [-53, -162],
      [-31, -165],
      [-20, -165],
      [-8, -172],
      [8, -172],
      [20, -165],
      [45, -164],
      [63, -158],
      [70, -149],
      [74, -152],
      [74, -166],
      [65, -175],
      [17, -175],
      [6, -181],
      [-10, -181],
      [-27, -175],
      [-60, -174],
    ],
    6,
  );
  across(p, m.cast, roll, 95, 146, 3.8);
  for (const z of [-52, 39]) box(p, m.cast, 205, -157, z, 17, 26, 30, 7);
  for (const z of [-9, 9]) box(p, m.cast, 194, -158, z, 41, 20, 5, 2);
  for (const x of [20, 85, 154]) box(p, m.cast, x, -112, -95, 6, 74, 15, 3);
  ring(p, m.cast, -10, -157, -43, 12, 4.2, 25, 'x', 22);
  ring(p, m.milled, -23, -157, -43, 10, 4.2, 1.3, 'x', 22);
  cyl(p, m.iron, -14, -157, -43, 4, 1, 'x', 18);
  box(p, m.cast, -12, -145, -43, 17, 22, 18, 4);
}

function gearboxFlange({ m, poly, hole, across, box, ring }: ModelTools, p: Group) {
  const flange = poly(
    [
      [-144, -74],
      [-144, -86],
      [-121, -93],
      [-93, -136],
      [-75, -159],
      [-71, -177],
      [-49, -177],
      [-45, -169],
      [50, -169],
      [58, -153],
      [82, -146],
      [95, -117],
      [134, -89],
      [135, -74],
    ],
    5,
  );
  for (const [z, y] of [
    [-122, -83],
    [113, -82],
    [-60, -161],
    [44, -153],
  ])
    hole(flange, z, y, 5.25);
  across(p, m.milled, flange, 230, 8, 0.7);
  for (const [z, y] of [
    [-122, -83],
    [113, -82],
    [-60, -161],
    [44, -153],
  ])
    ring(p, m.cast, 222, y, z, 10, 5.25, 24, 'x', 22);
  for (const z of [-74, -58, 54, 73]) box(p, m.cast, 236, -109, z, 6, 64, 3, 1);
  for (const y of [-85, -119]) box(p, m.cast, 236, y, 0, 6, 4, 155, 1);
  for (const sign of [-1, 1]) {
    box(p, m.cast, 236, -104, sign * 38, 6, 79, 3, 1).rotation.x = 0.34 * sign;
    box(p, m.cast, 217, -106, sign * 85, 30, 7, 40, 1.3).rotation.x = 0.9 * sign;
  }
}

function sender({ m, part, ring, poly, hole, shelf, cyl, bolt, box, socket }: ModelTools, p: Group) {
  const [x, z] = levelSeat,
    level = part('level');
  const collar = poly(
    Array.from({ length: 48 }, (_, i) => [
      x + 31 * Math.cos((i * Math.PI) / 24),
      z + 31 * Math.sin((i * Math.PI) / 24),
    ]),
  );
  hole(collar, x, z, 18, 18, 48);
  for (const [u, v] of senderMounts) hole(collar, x + u, z + v, 3.3);
  shelf(p, m.milled, collar, -142, 4);
  ring(part('levelSeal'), m.rubber, x, -143, z, 21, 17.8, 2.5);
  const flange = poly(
    [
      [-32, -11],
      [-17, -31],
      [24, -22],
      [34, 7],
      [-6, 34],
      [-32, 22],
    ].map(([u, v]) => [x + u, z + v]),
    7,
  );
  for (const [u, v] of senderMounts) {
    hole(flange, x + u, z + v, 3.3, 3.3, 16);
    cyl(part('senderStuds'), m.steel, x + u, -139, z + v, 3, 30, 'y', 16);
    bolt(part('senderStuds'), x + u, -152, z + v, 'y', 5.3, -1);
    ring(p, m.cast, x + u, -131, z + v, 7, 3.25, 13, 'y', 20);
  }
  shelf(level, m.black, flange, -150, 6);
  cyl(level, m.dark, x, -139, z, 16.9, 11);
  cyl(level, m.black, x, -125, z, 9, 20, 'y', 20, 13);
  cyl(level, m.dark, x, -99, z, 6, 32, 'y', 16, 9);
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * i) / 4;
    const fin = box(level, m.black, x + 9 * Math.sin(angle), -103, z + 9 * Math.cos(angle), 2, 42, 5, 0.65);
    fin.rotation.y = angle;
    fin.rotateX(-0.105);
  }
  cyl(level, m.black, x, -84, z, 8, 9, 'y', 14);
  ring(level, m.dark, x, -149, z, 23, 20, 4);
  box(level, m.black, x - 21, -152, z, 48, 13, 22, 3);
  box(level, m.void, x - 45, -152, z, 1.5, 9, 17, 1);
  socket('level', level, x - 45, -152, z, 0, -Math.PI / 2);
  for (const dz of [-5, 0, 5]) box(level, m.brass, x - 45, -152, z + dz, 3, 2, 1.6);
}
