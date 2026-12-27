import type { Group } from 'three';
import type { Finish } from '../types.ts';
import type { MeshId } from '../../catalog/index.ts';
import type { InductionTools } from './index.ts';
export function injection({
  part,
  screw,
  m,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  X,
  sub,
  shaft,
  hex,
  plug,
}: InductionTools) {
  const h = part('rail'),
    l = part('portRail');
  // Separate direct injectors and port injectors. The injector axes are
  // local y, with the direct nozzles set deeper into the cylinder head.
  const RY = 323,
    RZ = 105;
  shaft(h, m.steel, 0, RY, RZ, 344, 10.4);
  for (let s of [-1, 1]) {
    shaft(h, m.light, s * 171, RY, RZ, 7, 11);
    shaft(h, m.dark, s * 175, RY, RZ, 2, 7);
  }
  const sender = part('railSender');
  hex(sender, 181, RY, RZ, 'x', 9);
  shaft(sender, m.black, 196, RY, RZ, 22, 10);
  plug('rail', sender, 200, RY, RZ + 11, 16);
  box(l, m.al, 0, 337, 157, 335, 14, 16, 2.1);
  box(l, m.steel, 0, 341, 165, 329, 2.5, 1.6);
  for (let s of [-1, 1]) {
    box(l, m.al, 171 * s, 337, 151, 23, 7, 26, 3);
    bolt(l, 175 * s, 342, 145, 'y', 4.3);
  }
  for (let x of X) {
    const len = Math.hypot(87, 88),
      rise = len - 63.5;
    const nozzle = (owner: MeshId) =>
      sub(part(owner), x, 236 + (rise * 87) / len, 17 + (rise * 88) / len, Math.atan2(88, 87));
    const d = nozzle('direct'),
      clamp = nozzle('retainers');
    const port = (owner: MeshId) => sub(part(owner), x, 288, 138, Math.atan2(19, 49));
    const p = port('portInjectors'),
      clip = port('clips');
    // The rail has four cast bosses and four long mounting screws (13_2532).
    const boss = nozzle('rail');
    cyl(boss, m.steel, 0, 57, 0, 12, 12);
    box(h, m.steel, x + 31, 319, 105, 19, 16, 22, 4);
    cyl(h, m.steel, x + 31, 306, 105, 8, 35);
    screw(part('railBolts'), [x + 31, 327, 105], [0, 1, 0], 6, 70);
    cyl(port('portRail'), m.al, 0, 45, 0, 10.4, 11);

    function stack(
      g: Group,
      profile: [base: number, top: number, radius: number, finish: Finish, tipRadius?: number][],
    ) {
      for (let [y0, y1, r, mat, r2 = r] of profile) cyl(g, mat, 0, (y0 + y1) / 2, 0, r2, y1 - y0, 'y', 18, r);
    }
    stack(d, [
      [-rise, 2 - rise, 1.55, m.dark, 2.6],
      [2 - rise, -2, 2.6, m.chrome],
      [4 - rise, 6 - rise, 2.85, m.white],
      [-2, 5, 3.8, m.light, 6.6],
      [5, 10, 6.6, m.steel],
      [5, 7, 7.1, m.copper],
      [10, 14, 8, m.steel],
      [14, 34, 8.6, m.dark],
      [34, 39, 9.7, m.light],
      [39, 43, 8, m.rubber],
      [43, 51, 10.7, m.steel],
      [51, 58, 11, m.light],
    ]);
    box(d, m.black, 0, 25, -8, 11, 20, 10, 2);
    const dp = sub(d, 0, 36, -13, -1.2);
    plug('di' + x, dp, 0, 0, 0);
    box(clamp, m.steel, 0, 51, 0, 51, 6, 18, 3);
    for (let s of [-1, 1]) {
      cyl(clamp, m.al, s * 20, 42, 0, 5.8, 27, 'y', 14);
      bolt(clamp, s * 20, 57, 0, 'y', 3.9);
    }
    stack(p, [
      [-6, 8, 3.8, m.steel],
      [4, 7, 5.3, m.rubber],
      [8, 12, 6.7, m.al],
      [12, 31, 8.6, m.dark],
      [30, 35, 7, m.light],
      [35, 38, 5.6, m.rubber],
      [38, 48, 9.7, m.al],
    ]);
    plug('port' + x, p, 0, 21, 11);
    const seals = port('portSeals');
    ring(seals, m.rubber, 0, -1, 0, 7.2, 4.15, 3.05);
    ring(seals, m.rubber, 0, 37, 0, 7.27, 3.76, 3.51);
    box(clip, m.steel, 0, 36, -7.2, 19, 10, 2, 1);
    for (let s of [-1, 1]) box(clip, m.steel, 8.3 * s, 36, 0, 1.5, 11, 13, 1);
  }
  // Pump flange, tappet and its two dedicated lines (13_2528).
  const pump = sub(part('fuelPump'), -140, 380, 96, 0.44);
  const follower = sub(part('fuelPumpTappet'), -140, 380, 96, 0.44);
  ring(follower, m.steel, 0, -25, 0, 10, 7, 19, 'y', 22);
  cyl(follower, m.light, 0, -32, 0, 7, 4, 'y', 20);
  const hood = sub(part('fuelPumpCap'), -140, 380, 96, 0.44);
  cyl(hood, m.black, 0, 38, 0, 24, 5, 'y', 24);
  ring(hood, m.dark, 0, 32, 0, 24, 20.5, 10, 'y', 24);
  for (let x = -15; x <= 15; x += 6) box(hood, m.black, x, 41, 0, 2, 2, 34, 1);
  for (let [y, r, d, mat] of [
    [-16, 11, 7, m.steel],
    [-7, 12, 16, m.al],
    [0, 20, 7, m.al],
    [6, 17, 5, m.dark],
    [17, 19, 21, m.steel],
    [29, 20, 4, m.light],
    [33, 18, 4, m.al],
  ] as const)
    cyl(pump, mat, 0, y, 0, r, d, 'y', 28);
  for (let i = 0; i < 4; i++) cyl(pump, m.chrome, 0, -10 + i * 2.7, 0, 13, 1.3, 'y', 24);
  box(pump, m.rubber, 0, -4, 0, 66, 2.4, 22, 1);
  box(pump, m.al, 0, 0, 0, 66, 6.6, 22, 3);
  for (let s of [-1, 1]) {
    screw(pump, [s * 27, 3.3, 0], [0, 1, 0], 6, 25);
    hex(pump, 22 * s, 17, 0, 'x');
  }
  cyl(pump, m.dark, 0, 17, 20, 8, 13, 'z', 18);
  plug('pump', pump, 0, 17, 31, 16);
  const lines = part('fuelLines');
  pipe(
    lines,
    m.light,
    [
      [-113, 395, 103],
      [-98, 395, 103],
      [-85, 387, 109],
      [-72, 386, 122],
      [-58, 383, 112],
      [-53, 349, 105],
      [-53, 330, 105],
    ],
    3.1,
  );
  hex(lines, -53, 337, 105, 'y');
  pipe(
    lines,
    m.steel,
    [
      [-166, 395, 103],
      [-187, 395, 103],
      [-198, 382, 122],
      [-198, 366, 147],
      [-177, 361, 157],
      [-131, 362, 157],
      [-97, 359, 157],
      [-97, 342, 157],
    ],
    4,
  );
  hex(lines, -97, 348, 157, 'y');
  pipe(
    l,
    m.al,
    [
      [28, 341, 157],
      [28, 355, 157],
      [14, 365, 157],
      [-14, 365, 157],
    ],
    4.7,
  );
  const feed = part('fuelFeed');
  cyl(feed, m.dark, -89, 375, 185, 9, 24, 'x', 16);
  pipe(
    feed,
    m.rubber,
    [
      [-14, 365, 157],
      [-33, 365, 157],
      [-45, 370, 172],
      [-65, 375, 183],
      [-146, 375, 185],
      [-161, 376, 185],
    ],
    6.5,
  );
  for (let x of [-159, -150]) shaft(feed, m.steel, x, 376, 185, 5, 8, 8, 16);
  hex(feed, -16, 365, 157, 'x', 8);
}
