import type { Finish, Point2 } from '../types.ts';
import type { AccessoryTools } from './index.ts';
export function beltDrive({
  part,
  screw,
  m,
  cyl,
  ring,
  bolt,
  tau,
  s,
  c,
  belt,
  ac,
  water,
  yz,
  shape,
  rib,
  circ,
}: AccessoryTools) {
  // 11_9082. Tangent construction for both sides of the poly-V belt.
  // Signed pitch radii. The water pump runs on the smooth back of the belt.
  let xB = -238,
    ps = [
      [0, 0, 81],
      [182, -30, 55],
      [90, 267.501, 37],
      [-10, 149, -42],
    ];
  let angles = ps.map(([z, y, r], i) => {
    let [Z, Y, R] = ps[(i + 1) % 4];
    return Math.atan2(Y - y, Z - z) - Math.acos((r - R) / Math.hypot(Z - z, Y - y));
  });
  function drivePath(off: number) {
    const a: Point2[] = [];
    ps.forEach(([z, y, r], i) => {
      let start = angles[(i + 3) % 4],
        sign = Math.sign(r),
        span = (((angles[i] - start) * sign + tau * 4) % tau) * sign;
      for (let j = 0; j <= 32; j++) {
        let t = start + (span * j) / 32;
        a.push([y + (r + off) * s(t), z + (r + off) * c(t)]);
      }
    });
    return a;
  }
  function beltring(x: number, w: number, a: number, b: number, material: Finish) {
    let q = shape(drivePath(a));
    q.holes.push(shape(drivePath(b).reverse()));
    yz(belt, material, x, w, q);
  }
  beltring(xB, 21.4, 2.1, -0.7, m.rubber);
  for (let i = 0; i < 6; i++) beltring(xB + (i - 2.5) * 3.56, 1.8, -0.6, -2.36, m.black);
  for (let [i, [z, y, r]] of ps.entries()) {
    let g = [part('damper'), ac, part('tensioner'), water][i],
      rad = Math.abs(r) - 2.5;
    ring(g, m.dark, xB, y, z, rad, rad - 6, 24, 'x', 56);
    if (r > 0)
      for (let k = -3; k <= 3; k++) ring(g, m.black, xB + 3.56 * k, y, z, rad + 1.6, rad - 1, 1.68, 'x', 52);
    else ring(g, m.steel, xB, y, z, rad + 0.32, rad - 1, 23, 'x', 56);
    for (let j of [-1, 1]) ring(g, m.dark, xB + 12 * j, y, z, rad + 2, rad - 4, 2, 'x', 56);
    if (i === 0) {
      // Recessed front cheek and the raised shoulder of the inertia ring.
      ring(g, m.dark, xB - 13, 0, 0, rad - 2, rad - 7, 4, 'x', 64);
      ring(g, m.light, xB - 15.3, 0, 0, rad - 4, rad - 5, 1, 'x', 64);
      ring(g, m.steel, xB - 8, 0, 0, rad - 20, rad - 23, 5, 'x', 56);
      circ(4, (a) => {
        const angle = a + Math.PI / 4;
        ring(g, m.iron, xB - 6, 43 * c(a), 43 * s(a), 10, 5.3, 10, 'x', 20);
        cyl(g, m.void, xB - 5.3, 46 * c(angle), 46 * s(angle), 3, 1, 'x', 16);
      });
      ring(g, m.black, xB - 2, 0, 0, rad - 5, rad - 13, 30, 'x', 60);
      ring(g, m.steel, xB - 3, 0, 0, rad - 12, rad - 16, 32, 'x', 60);
      ring(g, m.iron, xB, 0, 0, rad - 16, 27, 10, 'x', 56);
      ring(g, m.dark, xB - 9, 0, 0, rad - 16, rad - 19, 9, 'x', 48);
      ring(g, m.dark, -221, 0, 0, 27.5, 15.2, 48, 'x');
      ring(part('frontSeal'), m.rubber, -201, 0, 0, 34, 27.5, 8, 'x');
      cyl(g, m.steel, -245, 0, 0, 24, 16, 'x');
      bolt(g, -255, 0, 0, 'x', 14, -1);
      circ(4, (a) => {
        rib(g, m.iron, -247, [25 * c(a), 25 * s(a)], [46 * c(a), 46 * s(a)], 6, 13, 2);
        screw(part('damperBolts'), [-250, 42 * c(a), 42 * s(a)], [-1, 0, 0], 10, 65);
      });
    } else {
      cyl(g, m.al, xB + 12, y, z, rad - 5, 15, 'x', 42);
      cyl(g, m.steel, xB - 2, y, z, rad - 11, 14, 'x');
      ring(g, m.dark, xB - 10, y, z, rad - 12, rad - 15, 3, 'x');
      if (g !== water) cyl(g, m.dark, xB + 30, y, z, rad - 11, 17, 'x');
      bolt(g, xB - 12, y, z, 'x', 6, -1);
    }
  }
  const pivot = part('tensioner');
  // Tensioner pivot and bracket.
  yz(
    pivot,
    m.al,
    -212,
    15,
    shape([
      [194, 98],
      [263, 59],
      [289, 72],
      [301, 127],
      [279, 134],
      [243, 108],
      [198, 113],
    ]),
    2,
  );
  cyl(pivot, m.dark, -207, 246, 93, 26, 17, 'x');
  for (const [y, z, id, length] of [
    [292, 122, 'longTensionBolt', 75],
    [206, 105, 'shortTensionBolt', 35],
  ] as const) {
    ring(pivot, m.al, -212, y, z, 10, 5.25, 22, 'x', 22);
    screw(part(id), [-223, y, z], [-1, 0, 0], 10, length, 1.5);
  }
  for (const [a, b] of [
    [
      [292, 122],
      [260, 67],
    ],
    [
      [278, 101],
      [282, 73],
    ],
    [
      [270, 84],
      [252, 110],
    ],
    [
      [206, 105],
      [246, 82],
    ],
    [
      [211, 111],
      [240, 102],
    ],
    [
      [245, 87],
      [270, 64],
    ],
  ] as const)
    rib(pivot, m.cast, -220, [...a], [...b], 4, 3);
  ring(pivot, m.dark, -220, 246, 93, 26, 22, 6, 'x', 36);
  ring(pivot, m.steel, -223, 246, 93, 19, 12, 4, 'x', 36);
  ring(pivot, m.al, -207, 246, 93, 30, 26, 21, 'x');
  bolt(pivot, -219, 246, 93, 'x', 8, -1);
  rib(pivot, m.light, -222, [206, 105], [246, 93], 4, 6);
}
