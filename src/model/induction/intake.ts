import type { Point3 } from '../types.ts';
import type { InductionTools } from './index.ts';
export function intake({
  part,
  m,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  X,
  Y,
  Z,
  sub,
  shaft,
  bead,
  plug,
}: InductionTools) {
  const a = part('manifold');
  // Four flanged runners and the stiffening webs of the moulded plenum.
  for (const x of X) {
    const g = sub(a, x, 269, 92);
    for (let [mat, z, d, r, i] of [
      [m.rubber, 1, 2, 21, 17],
      [m.black, 6.6, 9, 24, 17],
      [m.dark, 12, 2, 24, 17],
    ] as const) {
      ring(g, mat, 0, 0, z, r, i, d, 'z', 32).scale.x = 1.28;
    }
    for (let s of [-1, 1]) {
      box(g, m.black, s * 29, 10 * s, 7, 17, 17, 10, 3);
      cyl(g, m.black, s * 35, 12 * s, 9, 9, 14, 'z', 20);
      bolt(g, s * 35, 12 * s, 17, 'z', 4.4);
    }
    const bend: Point3[] = [
      [0, 0, 12],
      [0, 0, 34],
      [0, -3, 58],
      [0, -12, 78],
      [0, -31, 92],
      [0, -54, 94],
    ];
    pipe(g, m.black, bend, 20.7).scale.x = 1.37;
    for (let dx of [-20, -10, 0, 10, 20]) {
      const lift = 23.8 * Math.sqrt(1 - (dx / 31) ** 2);
      pipe(
        g,
        m.black,
        [
          [dx, lift - 2, 12],
          [dx, lift, 38],
          [dx, lift - 4, 69],
          [dx, lift - 11, 89],
          [dx, lift - 28, 109],
          [dx, lift - 54, 118],
        ],
        1.8,
      );
      box(g, m.black, dx, lift - 8, 43, 2.4, 15, 62);
    }
    cyl(g, m.black, 0, 21, 46, 12, 14, 'y', 18);
    ring(g, m.dark, 0, 28, 46, 10, 5, 2, 'y', 18);
  }
  // Main volume, radial ribs and seams.
  shaft(a, m.black, 0, Y, Z, 330, 35.6, 38, 56);
  shaft(a, m.black, -170, Y, Z, 10, 30, 35.6);
  shaft(a, m.black, -176, Y, Z, 3, 28, 30);
  ring(a, m.black, 182, Y, Z, 32, 27, 34, 'x', 36);
  for (let i = 0; i < 5; i++) ring(a, m.black, 167 + i * 6, Y, Z, 38 - i * 1.35, 31, 6, 'x', 36);
  ring(a, m.dark, 198, Y, Z, 35, 27, 2, 'x', 36);
  for (let i = 0; i < 34; i++) {
    let x = -165 + i * 10.6,
      r = 35.6 + Math.min(i * 0.077, 2.4) - Math.max(0, i - 31) * 2.1;
    ring(a, m.black, x, Y, Z, r + 4.4, r - 1, 2.6, 'x', 28);
  }
  box(a, m.dark, 0, Y, Z + 37, 338, 3, 4, 1.4);
  box(a, m.black, 0, 256, 164, 335, 5, 8, 2);
  for (let x of [-96, 0, 96]) {
    box(a, m.black, x, 268, 131, 12, 10, 58, 2);
    cyl(a, m.dark, x, 275, 116, 7, 19, 'y', 20);
    bolt(a, x, 286, 116, 'y', 4);
  }
  // Pressure sensor and breather connection.
  box(a, m.black, -68, 219, 228, 43, 30, 13, 5);
  const sensor = part('mapSensor');
  cyl(sensor, m.dark, -64, 219, 236, 10, 16, 'z', 20);
  box(sensor, m.black, -73, 219, 242, 32, 14, 7, 3);
  plug('map', sensor, -64, 219, 249, 17);
  bolt(sensor, -82, 219, 246, 'z', 4);
  const valve = part('shutoff');
  cyl(valve, m.dark, 37, 217, 235, 12, 30, 'z', 20);
  box(valve, m.black, 37, 217, 248, 37, 29, 25, 4);
  bolt(valve, 23, 217, 262, 'z', 4);
  for (const sign of [-1, 1]) {
    shaft(valve, m.steel, 37 + sign * 25, 217, 247, 18, 8);
    bead(valve, m.dark, 37 + sign * 31, 217, 247, 8);
  }
  plug('shutoff', valve, 39, 217, 265, 14);
  shaft(a, m.black, 102, 189, 220, 43, 11);
  for (let i = 0; i < 3; i++) shaft(a, m.dark, 80 - 5 * i, 189, 220, 5, 7 + (i % 2) * 2);
  shaft(a, m.rubber, 132, 189, 220, 18, 8);
  bead(a, m.steel, 126, 189, 220, 8);
  // Throttle body, drive, sealing ring and hose adaptor.
  const throttle = part('throttle'),
    adapter = part('adapter');
  for (let [x, r, ri, d, mat] of [
    [201, 37, 27, 6, m.black],
    [205, 32, 27, 2, m.rubber],
    [220, 33, 27, 28, m.al],
    [236, 34, 27, 4, m.light],
    [250, 31, 27, 24, m.al],
    [263, 33, 27, 4, m.light],
  ] as const) {
    ring(x === 201 ? a : x > 237 ? adapter : throttle, mat, x, Y, Z, r, ri, d, 'x', 36);
  }
  for (let s of [-1, 1])
    for (let q of [-1, 1]) {
      if (s === 1 && q === 1) continue;
      let y = Y + s * 24,
        z = Z + 24 * q;
      shaft(a, m.black, 201, y, z, 7, 7);
      shaft(throttle, m.al, 220, y, z, 31, 6.7);
      bolt(throttle, 237, y, z, 'x', 4.2);
    }
  const flap = sub(throttle, 221, Y, Z);
  flap.rotation.y = 0.51;
  shaft(flap, m.brass, 0, 0, 0, 1.6, 26.8);
  for (const y of [-12, 12]) bolt(flap, 2, y, 0, 'x', 2.5);
  cyl(throttle, m.chrome, 221, Y, Z, 2.7, 64, 'y', 16);
  box(throttle, m.al, 218, 220, 148, 34, 61, 23, 7);
  box(throttle, m.black, 214, 220, 132, 29, 60, 15, 6);
  cyl(throttle, m.dark, 214, 230, 124, 11, 3, 'z', 24);
  const drive = sub(throttle, 214, 194, 122);
  drive.rotation.y = Math.PI;
  plug('throttle', drive, 0, 0, 0);
  ring(adapter, m.rubber, 239, Y, Z, 32, 27, 3, 'x');
  const boost = part('boostSensor');
  cyl(boost, m.black, 250, 251, Z, 7, 12, 'y', 16);
  box(boost, m.black, 250, 258, Z, 15, 12, 34, 2);
  bolt(boost, 250, 265, Z - 12, 'y', 3.3);
  plug('boost', boost, 250, 260, Z + 11);
}
