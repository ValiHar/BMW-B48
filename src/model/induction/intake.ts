import type { InductionTools } from './index.ts';
import { intakePlenum } from './intakePlenum.ts';
export function intake(api: InductionTools) {
  const { part, m, sub, box, cyl, ring, shaft, bead, bolt, plug, screw, Y, Z } = api;
  intakePlenum(api);
  const a = part('manifold');
  // Pressure sensor and breather connection.
  box(a, m.black, -68, 219, 228, 43, 30, 13, 5);
  const sensor = part('mapSensor');
  cyl(sensor, m.dark, -64, 219, 236, 10, 16, 'z', 20);
  box(sensor, m.black, -73, 219, 242, 32, 14, 7, 3);
  plug('map', sensor, -64, 219, 249, 17);
  box(sensor, m.sensorBlue, -64, 219, 245, 14, 17, 5, 2);
  cyl(sensor, m.dark, -64, 219, 248, 3, 2, 'z', 16);
  screw(sensor, [-82, 219, 246], [0, 0, 1], 6, 20);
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
  ring(part('throttleSeal'), m.copper, 205, Y, Z, 32, 27, 2, 'x', 40);
  const throttle = part('throttle'),
    adapter = part('adapter');
  for (let [x, r, ri, d, mat] of [
    [201, 37, 27, 6, m.black],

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
      ring(a, m.black, 194, y, z, 7, 3.3, 21, 'x', 20);
      ring(throttle, m.al, 220, y, z, 6.7, 3.3, 31, 'x', 20);
      screw(throttle, [236, y, z], [1, 0, 0], 6, 50);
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
  screw(boost, [250, 265, Z - 12], [0, 1, 0], 5, 18);
  plug('boost', boost, 250, 260, Z + 11);
}
