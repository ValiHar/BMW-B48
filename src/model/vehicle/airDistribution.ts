import { centreMouth, consoleMouth, outerMouth, socket } from './airInterfaces.ts';
import { duct, type Section } from './duct.ts';
import type { ClimateTools } from './climate.ts';

// 64_2843:03 has two separate slots on the passenger-compartment side
// and one full-width slot towards the windscreen. The fan-out of the
// dashboard demister is reconstructed from the grille shown in 64_2799.
export function windscreen(api: ClimateTools) {
  const { item, box, m, shelf, frame } = api;
  const g = item('hvacCase');
  duct(
    api,
    g,
    [
      [100, 316, -510, 272, 58],
      [100, 338, -510, 273, 58],
      [100, 371, -503, 342, 53],
      [100, 403, -488, 461, 48],
      [100, 433, -477, 568, 43],
      [100, 451, -477, 577, 40],
    ],
    true,
  );
  const lip = api.local(g, 100, 451, -477);
  shelf(lip, m.dark, frame(599, 59, 12, 15), 1, 4);
  for (let i = -17; i <= 17; i++) box(lip, m.trimEdge, 16 * i, 0, 0, 2, 11, 35).rotation.z = i * 0.016;
  for (const z of [-10, 0, 10]) box(lip, m.black, 0, 1, z, 574, 10, 1.8).rotation.x = 0.32;
  // Stiffening beads along the wide face of the moulded plenum.
  for (const s of [-1, 1])
    for (const d of [45, 114])
      api.pipe(
        g,
        m.trimEdge,
        [
          [100 + s * d, 320, -539],
          [100 + s * d, 339, -539],
          [100 + s * d * 1.12, 375, -529],
          [100 + s * d * 1.64, 428, -500],
        ],
        2.2,
      );
}

// Each Y-piece has an open underside and two different outlet faces.
// Using cut-outs prevents the wall of one loft from closing the other.
function upper(api: ClimateTools, side: number) {
  const { item, local, box, m, face, across, shelf, frame } = api;
  const x = (d: number) => 100 + side * d;
  const cold = item(side > 0 ? 'ductColdLeft' : 'ductColdRight');
  const chamber = local(cold, x(72), 344, -735);
  shelf(chamber, m.trimEdge, frame(136, 67, 6, 9), -31, 6);
  box(chamber, m.black, 0, 29, 0, 130, 6, 66, 2);
  box(chamber, m.black, 0, 0, 31, 130, 59, 4, 1);
  box(chamber, m.black, -63 * side, 0, 0, 4, 59, 65, 1);
  across(chamber, m.black, frame(66, 60, 8), 63 * side, 4);
  face(chamber, m.black, frame(130, 60, 10), -33, 4);
  box(chamber, m.trimEdge, 0, 33, 1, 6, 5, 55, 1);
  for (const t of [-1, 1]) box(chamber, m.trimEdge, t * 49, 34, 0, 6, 6, 60, 1);
  const clearIntake = side < 0 ? 15 : 0;
  duct(api, cold, [
    [x(140), 344, -735, 55, 49],
    [x(159), 344, -735, 55, 49],
    [x(205), 371 + clearIntake, -728, 57, 51],
    [x(267), 391 + clearIntake, -716, 58, 50],
    [x(343), 392 + clearIntake, -706, 56, 47],
    [x(431), 374, -704, 54, 46],
    [x(514), 342, -709, 53, 39],
    [x(550), 326, -727, 59, 36],
    [x(558), 321, -745, 64, 33],
    outerMouth(side),
  ]);
  duct(api, cold, [
    [x(72), 344, -771, 115, 45],
    [x(72), 344, -786, 114, 45],
    [x(78), 322, -810, 103, 43],
    centreMouth(side),
  ]);
  for (const [d, y, z, w, h] of [
    [205, 371 + clearIntake, -728, 57, 51],
    [343, 392 + clearIntake, -706, 56, 47],
    [431, 374, -704, 54, 46],
  ]) {
    const brace = local(cold, x(d), y, z);
    across(brace, m.trimEdge, frame(w + 6, h + 6, 5, 8), 0, 6);
    box(brace, m.black, 0, h / 2 + 5, 0, 18, 6, 14, 1);
  }
}

// 64_2800:03/04 have their own openings outboard of the three rear
// feeds. They terminate in the footwells, without separate registers.
function frontFloor(api: ClimateTools, side: number) {
  const { item, part, stay, box, m, screw } = api;
  const x = (d: number) => 100 + side * d;
  const foot = item(side > 0 ? 'ductFootLeft' : 'ductFootRight');
  duct(api, foot, [
    [x(107), 100, -819, 43, 46],
    [x(107), 100, -845, 43, 46],
    [x(122), 100, -871, 40, 47],
    [x(155), 96, -884, 48, 46],
    [x(209), 81, -885, 60, 51],
    [x(271), 62, -875, 69, 37],
    [x(370), 52, -866, 78, 32],
    [x(452), 34, -860, 85, 31],
    [x(495), 12, -863, 93, 26],
  ]);
  for (const [d, y, z] of [
    [212, 91, -853],
    [415, 55, -826],
  ]) {
    stay(foot, x(d), y, z, 5);
    screw(part('ductFasteners'), [x(d), y + 4, z + 7], [0, 1, 0], 5, 18);
    box(foot, m.black, x(d), y - 2, z - 6, 9, 7, 18, 1);
  }
  for (const n of [-1, 0, 1]) {
    const vane = api.local(foot, x(490), 15, -863 + n * 21);
    box(vane, m.trimEdge, 0, 0, 0, 13, 22, 2).rotation.z = -side * 0.43;
  }
}

// The distributor's three outlets share a flat landing. Keeping the last
// two centres on the same axis as the next two makes the flange normals
// match as well as their positions, even at the angled console transition.
function rear(api: ClimateTools) {
  const { item, local, box, m, nut, face, poly, slot } = api;
  const distributor = item('ductDistributor');
  duct(
    api,
    distributor,
    [
      [100, 69, -819, 155, 62],
      [100, 69, -839, 155, 62],
      [100, 56, -860, 176, 54],
      [100, 47, -879, 210, 46],
      [100, 47, -891, 210, 46],
    ],
    true,
  );
  const flange = poly(
    [
      [-110, -26],
      [110, -26],
      [110, 26],
      [-110, 26],
    ],
    8,
  );
  const consoleFeed: Section = [100, 47, -891, 91, 46];
  slot(flange, 0, 0, 86, 40, 6);
  for (const side of [-1, 1]) {
    const x = (d: number) => 100 + side * d;
    slot(flange, side * 77, 0, 45, 39, 6);
    box(distributor, m.trimEdge, x(50), 47, -881, 4, 44, 21);
    const branch: Section = [x(77), 47, -891, 50, 45];
    const bend: Section = [x(89), 8, -976, 72, 29];
    const splice: Section = [x(241), -13, -1375, 136, 30];
    duct(
      api,
      item('ductSideAdapters'),
      [socket(branch), [x(77), 47, -910, 50, 44], [x(84), 29, -934, 60, 40], [x(89), 8, -958, 71, 32], bend],
      true,
    );
    const floor = item(side > 0 ? 'ductFloorLeft' : 'ductFloorRight');
    duct(
      api,
      floor,
      [
        socket(bend),
        [x(89), 8, -997, 73, 28],
        [x(107), -7, -1087, 82, 27],
        [x(178), -12, -1159, 99, 29],
        [x(236), -14, -1242, 126, 31],
        [x(241), -13, -1348, 136, 30],
        splice,
      ],
      true,
    );
    box(floor, m.trimEdge, x(235), 3, -1282, 5, 4, 126);
    box(floor, m.black, x(295), -9, -1245, 52, 7, 24, 2);
    nut('ductNuts', x(309), -5, -1245, 'y', 15, true);
    const end = item(side > 0 ? 'ductRearLeft' : 'ductRearRight');
    duct(
      api,
      end,
      [
        socket(splice),
        [x(241), -13, -1416, 132, 28],
        [x(246), -22, -1467, 105, 24],
        [x(247), -21, -1503, 114, 24],
        [x(247), -14, -1536, 134, 25],
      ],
      true,
    );
    for (const offset of [-39, 0, 39]) box(end, m.trimEdge, x(247) + offset, -14, -1534, 3, 21, 10);
  }
  face(local(distributor, 100, 47, -891), m.dark, flange, -3, 3);
  const tunnel: Section = [100, 34, -999, 74, 36];
  duct(
    api,
    item('ductAdapter'),
    [socket(consoleFeed), [100, 47, -914, 90, 45], [100, 39, -948, 83, 42], [100, 34, -968, 76, 39], tunnel],
    true,
  );
  const middle = item('ductRearCentre');
  duct(
    api,
    middle,
    [
      socket(tunnel),
      [100, 34, -1053, 73, 34],
      [100, 32, -1163, 73, 30],
      [100, 31, -1276, 71, 31],
      [100, 32, -1415, 75, 35],
      [100, 36, -1521, 83, 36],
      [100, 49, -1570, 97, 46],
      consoleMouth,
    ],
    true,
  );
  box(middle, m.trimEdge, 100, 48, -1091, 4, 4, 139);
}

export function distribution(api: ClimateTools) {
  for (const side of [-1, 1]) {
    upper(api, side);
    frontFloor(api, side);
  }
  rear(api);
}
