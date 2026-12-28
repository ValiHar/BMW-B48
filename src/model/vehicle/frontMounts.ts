import type { FrontTools } from './suspension.ts';

// 22_0440. Two of the three upper bosses sit on the machined pads of
// the head carrier. Offset the resilient body behind the air cleaner.
export function frontMounts({
  m,
  item,
  part,
  box,
  cyl,
  ring,
  screw,
  rod,
  poly,
  shelf,
  across,
  hole,
  slot,
}: FrontTools) {
  const bearing = item('motorBearing');
  const foot = poly(
    [
      [-410, -169],
      [-365, -174],
      [-328, -150],
      [-313, -107],
      [-331, -65],
      [-391, -44],
      [-413, -63],
    ],
    9,
  );
  for (const z of [-152, -65]) {
    hole(foot, -389, z, 6.4);
    screw(part('motorBearingFix'), [-389, 228, z], [0, 1, 0], 12, z === -152 ? 53 : 50);
  }
  shelf(bearing, m.al, foot, 217, 11);
  for (const [y, r, d, finish] of [
    [230, 42, 10, m.steel],
    [245, 39, 23, m.rubber],
    [258, 42, 6, m.dark],
    [267, 34, 13, m.al],
  ] as const)
    cyl(bearing, finish, -355, y, -112, r, d, 'y', 22);
  for (const z of [-157, -69]) {
    box(bearing, m.al, -352, 251, z, 53, 53, 7, 3);
    rod(bearing, [-393, 226, z], [-365, 275, z], 6, m.al);
  }
  box(bearing, m.al, -353, 278, -113, 52, 10, 96, 4);
  const bracket = poly(
    [
      [-259, -81],
      [-237, -63],
      [-216, -19],
      [-216, 38],
      [-252, 39],
      [-258, 7],
    ],
    5,
  );
  for (const [x, z] of [
    [-240, -33],
    [-240, 24],
    [-226, -4],
  ]) {
    hole(bracket, x, z, 5.4);
    ring(bearing, m.al, x, 322, z, 11, 5.3, 25, 'y', 16);
    screw(part('motorBearingFix'), [x, 334.5, z], [0, 1, 0], 10, 70);
  }
  shelf(bearing, m.al, bracket, 303, 10);
  const bridge = poly(
    [
      [-368, -133],
      [-339, -144],
      [-288, -123],
      [-240, -73],
      [-231, -33],
      [-251, -17],
      [-278, -73],
      [-319, -84],
      [-360, -83],
    ],
    11,
  );
  slot(bridge, -324, -109, 24, 16);
  shelf(bearing, m.al, bridge, 270, 11);
  for (const z of [-72, -41]) {
    rod(bearing, [-277, 276, z - 14], [-244, 310, z + 10], 9, m.al);
    rod(bearing, [-317, 276, -113], [-245, 314, z], 5, m.steel);
  }

  // The roll restrictor pivots around X at the small end and Y at the
  // large end. Keep it below the transverse drive shaft.
  const link = item('rollLink'),
    adapter = item('rollAdapter');
  ring(link, m.al, 162, -174, -285, 48, 41, 38, 'y', 24);
  ring(link, m.rubber, 162, -174, -285, 41, 14, 34, 'y', 22);
  ring(link, m.steel, 162, -174, -285, 14, 6.4, 48, 'y', 16);
  for (const sign of [-1, 1]) {
    const x = 162 + sign * 29;
    rod(link, [x, -174, -261], [x, -174, -193], 10, m.al);
    ring(link, m.steel, x, -174, -190, 16, 6.3, 15, 'x', 16);
  }
  ring(adapter, m.al, 162, -174, -190, 24, 17, 42, 'x', 22);
  ring(adapter, m.rubber, 162, -174, -190, 17, 6.3, 42, 'x', 16);
  const spine = poly(
    [
      [-194, -174],
      [-186, -194],
      [-115, -175],
      [-73, -146],
      [-71, -115],
      [-106, -106],
      [-136, -137],
    ],
    6,
  );
  slot(spine, -117, -141, 14, 12);
  across(adapter, m.al, spine, 162, 20);
  for (const x of [149, 175]) rod(adapter, [x, -173, -189], [x, -134, -93], 5, m.steel);
  const bolts = part('rollFix');
  for (const [y, z, d] of [
    [-131, -90, 90],
    [-146, -115, 70],
    [-166, -142, 90],
  ]) {
    ring(adapter, m.al, 162, y, z, 13, 6.4, 48, 'x', 16);
    screw(bolts, [186, y, z], [1, 0, 0], 12, d);
  }
  screw(bolts, [199, -174, -190], [1, 0, 0], 12, 90);
  screw(bolts, [162, -198, -285], [0, -1, 0], 12, 90);

  // 22_0439. Four lateral eyes and three vertical seats on the DCT.
  const gear = item('gearBearing'),
    fasteners = part('gearBearingFix');
  const flange = poly(
    [
      [-108, 140],
      [51, 140],
      [58, 232],
      [-109, 232],
    ],
    14,
  );
  for (const y of [159, 213])
    for (const z of [-91, 39]) {
      hole(flange, z, y, 5.4);
      screw(fasteners, [542, y, z], [-1, 0, 0], 10, 25);
    }
  slot(flange, -26, 185, 80, 40, 9);
  across(gear, m.steel, flange, 547, 10);
  const pad = poly(
    [
      [416, -47],
      [508, -85],
      [546, -64],
      [546, 9],
      [509, 25],
      [416, -11],
    ],
    11,
  );
  for (const [x, z] of [
    [433, -30],
    [510, -67],
    [510, 7],
  ]) {
    hole(pad, x, z, 5.4);
    ring(gear, m.al, x, 171, z, 16, 5.3, 38, 'y', 18);
    screw(fasteners, [x, 190, z], [0, 1, 0], 10, 55);
  }
  slot(pad, 491, -30, 42, 28, 8);
  shelf(gear, m.al, pad, 150, 15);
  for (const z of [-56, -10]) rod(gear, [456, 159, -30], [543, 187, z], 9, m.al);
  const casing = poly(
    [
      [-83, 155],
      [29, 155],
      [29, 207],
      [-83, 207],
    ],
    11,
  );
  hole(casing, -27, 171, 4.2, 4.2, 16);
  across(gear, m.al, casing, 587, 80);
  box(gear, m.rubber, 588, 209, -27, 67, 26, 99, 10);
  box(gear, m.steel, 588, 220, -27, 47, 10, 74, 5);
  for (const z of [-49, -5]) cyl(gear, m.dark, 588, 226, z, 10, 6, 'y', 6);
  for (const y of [186, 194, 202]) box(gear, m.steel, 587, y, -27, 84, 4, 117, 2);
  ring(gear, m.al, 624, 171, -27, 11, 4.2, 13, 'x', 14);
  screw(fasteners, [631, 171, -27], [1, 0, 0], 8, 20);
}
