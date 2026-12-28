import type { Point2 } from '../types.ts';
import type { AccessoryTools } from './index.ts';
export function cooling({
  part,
  unit,
  bore,
  m,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  screw,
  socket,
  s,
  c,
  ac,
  water,
  stat,
  yz,
  shape,
  rib,
  circ,
}: AccessoryTools) {
  // 64_2805. Compressor case with front clutch, ports and four mounting ears.
  for (let [x, r, d, mat] of [
    [-208, 46, 16, m.dark],
    [-190, 53, 21, m.al],
    [-143, 52, 74, m.steel],
    [-93, 56, 28, m.al],
    [-76, 49, 10, m.steel],
  ] as const) {
    cyl(ac, mat, x, -30, 182, r, d, 'x', 44);
    ring(ac, m.light, x - d / 2, -30, 182, r + 1, r - 2, 3, 'x', 40);
  }
  circ(8, (a) => {
    let y = -30 + 50 * c(a),
      z = 182 + 50 * s(a);
    cyl(ac, m.al, -132, y, z, 5, 111, 'x', 12);
    bolt(ac, -75, y, z, 'x', 4.4);
  });
  for (let x of [-176, -99]) {
    for (let y of [-60, 3]) {
      box(ac, m.al, x, y, 127, 21, 27, 48, 5);
      ring(ac, m.steel, x, y, 114, 11.8, 5.3, 27, 'x', 22);
    }
    box(ac, m.al, x, 20, 200, 30, 18, 28, 5);
    ring(ac, m.dark, x, 34, 200, 11, 7, 15);
    ring(ac, m.steel, x, 40, 200, 12, 8, 4);
  }
  for (const y of [-60, 3]) {
    const screws = unit('compressorBolts');
    cyl(screws, m.steel, -142, y, 114, 5, 125, 'x', 16);
    bolt(screws, -77, y, 114, 'x', 8);
  }
  box(ac, m.al, -132, 18, 202, 75, 15, 17, 5);
  ring(ac, m.al, -70, -30, 203, 17, 11, 12, 'x', 24);
  box(ac, m.black, -63, -30, 203, 12, 16, 19, 3);
  box(ac, m.void, -56, -30, 203, 3, 10, 14, 2);
  socket('ac', ac, -55, -30, 203, 0, Math.PI / 2);
  pipe(
    ac,
    m.rubber,
    [
      [-215, 16, 206],
      [-183, 21, 213],
      [-156, 20, 218],
      [-105, 14, 222],
      [-80, 4, 216],
      [-71, -16, 206],
    ],
    2.8,
  );
  cyl(ac, m.dark, -252, -30, 182, 33, 8, 'x');
  circ(3, (a) => bolt(ac, -257, -30 + 23 * c(a), 182 + 23 * s(a), 'x', 4, -1));
  // Water pump bracket is a stepped casting on the pulley end.
  const bracket = part('pumpSupport'),
    hose = part('waterPipe');
  const supportSeats = [
    [64, 101],
    [-28, 102],
    [201, 40],
    [202, -22],
    [147, 62],
    [84, 26],
    [99, -21],
  ];
  const pumpSeats = [
    [111, 15],
    [115, -39],
    [155, -54],
    [186, -31],
    [173, 30],
  ];
  const wp = shape([
    [-40, 122],
    [36, 123],
    [90, 100],
    [146, 72],
    [200, 58],
    [215, 33],
    [210, -33],
    [175, -57],
    [112, -54],
    [87, -17],
    [70, 48],
    [20, 66],
    [-39, 82],
  ]);
  bore(wp, 149, -10, 35);
  for (const [y, z] of supportSeats) bore(wp, y, z, 4.35);
  wp.holes.push(
    shape([
      [0, 99],
      [34, 101],
      [43, 82],
      [0, 88],
    ]),
  );
  yz(bracket, m.al, -208, 15, wp, 1.5);
  // Keep the entire 66 mm impeller opening clear. The reinforcing ribs
  // terminate on the annular bearing surface and follow the outer web.
  for (const ab of [
    [
      [0, 83],
      [84, 65],
    ],
    [
      [76, 83],
      [134, 31],
    ],
    [
      [108, -42],
      [120, -40],
    ],
    [
      [159, 32],
      [190, 49],
    ],
    [
      [205, -6],
      [191, -6],
    ],
  ] satisfies [Point2, Point2][])
    rib(bracket, m.light, -218, ...ab, 5, 5);
  ring(bracket, m.al, -208, 149, -10, 43, 33, 23, 'x');
  ring(part('pumpGasket'), m.rubber, -220, 149, -10, 39, 34, 3, 'x');
  cyl(water, m.al, -224, 149, -10, 41, 6, 'x');
  cyl(water, m.dark, -214, 149, -10, 11, 21, 'x');
  cyl(water, m.al, -211, 149, -10, 30, 3, 'x');
  circ(8, (a) => {
    const vane = box(water, m.steel, -205, 149 + 19 * c(a), -10 + 19 * s(a), 10, 23, 3, 1);
    vane.rotation.x = a + 0.38;
  });
  for (const [y, z] of pumpSeats) {
    ring(water, m.al, -220, y, z, 8, 3.2, 9, 'x', 20);
    ring(bracket, m.al, -210, y, z, 7.5, 3.2, 11, 'x', 20);
    screw(part('pumpBolts'), [-224.5, y, z], [-1, 0, 0], 6, 20);
  }
  for (const [y, z] of supportSeats) {
    ring(bracket, m.al, -209, y, z, 9, 4.2, 22, 'x', 22);
    screw(part('supportBolts'), [-220, y, z], [-1, 0, 0], 8, 35);
  }
  for (const [y, z] of [
    [52, 86],
    [194, 47],
  ])
    ring(part('pumpDowels'), m.steel, -201, y, z, 5.25, 4, 16, 'x', 18);
  // Back face of the support. A second profiled seal runs around the outlet.
  const contour = [
    [184, 1],
    [190, 18],
    [204, 18],
    [207, 5],
    [200, -5],
    [188, -5],
    [184, 1],
  ];
  pipe(
    part('supportSeal'),
    m.rubber,
    contour.map(([y, z]) => [-199, y, z]),
    2.1,
  );
  pipe(
    bracket,
    m.al,
    contour.map(([y, z]) => [-203, y, z]),
    4,
  );
  box(hose, m.al, -210, 112, 44, 37, 35, 5, 4);
  screw(hose, [-224, 112, 47], [0, 0, 1], 6, 20);

  pipe(
    hose,
    m.al,
    [
      [-210, 112, 48],
      [-211, 96, 98],
      [-170, 94, 123],
      [-116, 108, 126],
      [-90, 110, 135],
    ],
    12,
  );
  for (let x of [-113, -100, -91]) ring(hose, m.steel, x, 110, 132, 14, 9, 4, 'x');
  ring(hose, m.rubber, -96, 110, 132, 14, 9, 3, 'x');
  ring(hose, m.steel, -210, 112, 48, 16, 10, 9, 'z');
  // 11_9067. Coolant module including electrical actuator, hose and couplings.
  cyl(stat, m.black, -26, 100, 150, 37, 106, 'x', 40);
  for (let x of [-77, -60, -27, 8, 22]) ring(stat, m.dark, x, 100, 150, 39, 35, 4, 'x');
  cyl(stat, m.dark, -80, 100, 150, 30, 14, 'x', 10);
  box(stat, m.black, -29, 72, 177, 73, 26, 32, 5);
  box(stat, m.dark, -49, 70, 199, 26, 17, 18, 2);
  box(stat, m.void, -49, 70, 209, 21, 11, 3, 1);
  socket('thermostat', stat, -49, 70, 210);
  for (let x of [-51, 1]) {
    cyl(stat, m.black, x, 110, 123, 17, 52, 'z');
    ring(part('heatSeals'), m.rubber, x, 110, 99, x === 1 ? 22 : 19, 15, 4, 'z');
    for (let y of [83, 133]) bolt(stat, x, y, 177, 'z', 4);
  }
  for (let [x, y, z, sign] of [
    [-44, 133, 158, 1],
    [9, 60, 159, -1],
    [-32, 56, 144, -1],
  ]) {
    ring(stat, m.black, x, y, z, 13, 9, 31);
    ring(stat, m.steel, x, y + sign * 13, z, 15, 11, 4);
  }
  const line = part('heatHose');
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(stat, m.black, -67 + 14 * i, 112, 150 + 34 * sign, 3, 35, 6, 1);
    if (sign > 0) ring(line, m.dark, -147, 95, 124, 14, 9, 11, 'y', 18);
    ring(line, m.steel, -147, 95 + 4 * sign, 124, 15, 12, 2, 'y', 18);
  }
  pipe(
    line,
    m.rubber,
    [
      [-20, 112, 165],
      [-18, 131, 193],
      [-70, 149, 202],
      [-127, 136, 188],
      [-147, 106, 141],
      [-147, 93, 124],
    ],
    10,
  );
  for (let x of [-50, -60, -68]) ring(line, m.steel, x, 148, 202, 12, 9, 3, 'x');
}
