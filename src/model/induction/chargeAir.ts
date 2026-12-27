import type { InductionTools } from './index.ts';
export function chargeAir({ part, screw, m, box, cyl, ring, pipe, bolt, Y, Z, K, shaft }: InductionTools) {
  const c = part('chargeCore'),
    trim = part('chargeTrim');
  box(trim, m.black, 0, -18, 404, 492, 6, 56, 2);
  box(trim, m.dark, 0, -15, 433, 467, 11, 4, 1);
  for (const x of [-190, -64, 64, 190]) {
    box(trim, m.black, x, -18, 431, 21, 6, 24, 2);
    bolt(trim, x, -13, 437, 'y', 4);
  }
  box(part('chargeSeal'), m.rubber, 0, 105, 391, 415, 10, 18, 2);
  // Air-to-air heat exchanger. Ducts deliberately abbreviated to nearby
  // installation points rather than attempting to model the vehicle body.
  box(c, m.dark, 0, 45, 405, 416, 107, 48, 2);
  for (let y = -10; y <= 100; y += 11) box(c, m.al, 0, y, 405, 423, 3.8, 53, 1.4);
  for (let s of [-1, 1]) {
    let z = 405 + s * 24.6;
    for (let i = 0; i < 130; i++) box(c, m.steel, (i - 64.5) * 3.2, 45, z, 0.9, 107, 1.7);
    let x = 231 * s;
    box(c, m.black, x, 45, 405, 48, 110, 56, 11);
    box(c, m.dark, 210 * s, 45, 405, 6, 117, 60, 2);
    for (let j = 0; j < 7; j++) box(c, m.dark, x, j * 14 + 3, 405, 50, 3.1, 59, 1.5);
    for (let k of [-1, 1]) {
      box(c, m.black, x + k * 10, 45, 405, 2.7, 99, 60, 1);
      box(c, m.dark, x + k * 8, 102, 405, 9, 16, 19, 2);
    }
    ring(c, m.black, x, 48, 361, 24.5, 21, 50, 'z', 28);
    for (let j = 0; j < 3; j++)
      ring(c, j === 1 ? m.steel : m.dark, x, 48, 337 + j * 6, 27 - (j % 2), 21, 5, 'z', 28);
  }
  const hot = part('hotPipeBody'),
    cold = part('coldPipeBody');
  pipe(
    hot,
    m.steel,
    [
      [-160, 157, K],
      [-212, 157, K],
      [-269, 144, -162],
      [-299, 103, -101],
      [-299, 82, -23],
      [-299, 73, 125],
      [-291, 57, 197],
      [-240, 48, 256],
      [-231, 48, 290],
      [-231, 48, 337],
    ],
    21.5,
  );
  for (let x of [-167, -176, -201]) shaft(hot, x === -176 ? m.steel : m.rubber, x, 157, K, 8, 24);
  pipe(
    cold,
    m.rubber,
    [
      [265, Y, Z],
      [287, Y, Z],
      [307, 195, 206],
      [300, 143, 237],
      [269, 109, 263],
      [236, 72, 296],
      [231, 48, 337],
    ],
    23.7,
  );
  for (let i = 0; i < 6; i++) cyl(hot, m.black, -231, 48, 284 + i * 9, 24, 5, 'z', 22);
  ring(cold, m.steel, 231, 48, 329, 26, 21, 9, 'z');
  ring(cold, m.black, 231, 48, 320, 25, 21, 7, 'z');
  box(hot, m.al, -254, 47, 253, 27, 9, 23, 3);
  box(hot, m.al, -285, 82, 125, 23, 11, 15, 3);
  for (const [x, y, z] of [
    [-262, 51.5, 253],
    [-278, 87.5, 125],
  ])
    screw(part('hotPipeBolts'), [x, y, z], [0, 1, 0], 8, 28);
  ring(part('hotInSeal'), m.rubber, -161, 157, K, 24, 21, 3.8, 'x');
  ring(part('hotOutSeal'), m.rubber, -231, 48, 334, 25.5, 21.5, 3.4, 'z');
  ring(part('coldSeals'), m.dark, 231, 48, 334, 26, 23.5, 3, 'z');
  ring(part('coldSeals'), m.dark, 274, Y, Z, 27.8, 23, 3, 'x');
  for (let x of [269, 278]) shaft(cold, x === 269 ? m.steel : m.black, x, Y, Z, 7, 28);
}
