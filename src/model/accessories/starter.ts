import type { AccessoryTools } from './index.ts';
export function starter({
  part,
  screw,
  m,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  s,
  c,
  yz,
  shape,
  rib,
  circ,
}: AccessoryTools) {
  // 12_2897. Separate starter and pinion beside the flywheel.
  const st = part('starterMotor'),
    sy = -15,
    sz = -164;
  for (let [x, r, h, mat] of [
    [66, 30, 18, m.steel],
    [79, 33, 8, m.al],
    [123, 32.4, 81, m.steel],
    [168, 34, 11, m.al],
    [184, 33, 22, m.al],
    [202, 25, 16, m.al],
    [224, 21, 32, m.steel],
  ] as const) {
    cyl(st, mat, x, sy, sz, r, h, 'x', 36);
    ring(st, m.light, x - h / 2, sy, sz, r + 1.3, r - 2, 2.4, 'x', 36);
  }
  for (let d of [-1, 1]) {
    cyl(st, m.dark, 130, sy + d * 32, sz, 3.8, 111, 'x', 14);
    bolt(st, 75, sy + d * 32, sz, 'x', 4.4, -1);
  }
  cyl(st, m.chrome, 248, sy, sz, 7, 38, 'x', 24);
  ring(st, m.dark, 247, sy, sz, 13.3, 7, 10, 'x');
  circ(14, (a) => {
    box(st, m.steel, 247, sy + 14 * c(a), sz + 14 * s(a), 9.2, 3.5, 3.2, 0.35).rotation.x = a;
  });
  cyl(st, m.steel, 135, sy + 22, sz - 35, 15, 68, 'x');
  cyl(st, m.dark, 98, sy + 22, sz - 35, 14, 9, 'x');
  box(st, m.black, 82, sy + 11, sz - 43, 29, 31, 16, 3);
  box(st, m.rubber, 82, sy - 13, sz - 44, 29, 23, 14, 3);
  for (let [y, z] of [
    [sy + 37, sz - 6],
    [sy - 36, sz + 4],
    [sy, sz - 39],
  ]) {
    rib(st, m.al, 192, [sy, sz], [y, z], 11, 21, 3);
    ring(st, m.steel, 191, y, z, 8, 4.2, 15, 'x', 16);
    screw(part('starterScrews'), [183.5, y, z], [-1, 0, 0], 8, 45);
  }
  pipe(
    st,
    m.al,
    [
      [197, sy - 8, sz - 22],
      [224, sy - 13, sz - 23],
      [253, sy - 11, sz - 21],
      [266, sy, sz - 13],
      [266, sy, sz],
    ],
    6,
  );
  cyl(st, m.al, 268, sy, sz, 10, 7, 'x');
  // Curved terminal cover and positive stud.
  const hood = shape([
    [16, -14],
    [17, -43],
    [8, -56],
    [-45, -56],
    [-45, -49],
    [5, -49],
    [11, -40],
    [11, -14],
  ]);
  const terminalCover = yz(part('starterCover'), m.black, 88, 40, hood, 1);
  terminalCover.position.z = sz;
  for (let y = -36; y < 0; y += 12) box(part('starterCover'), m.dark, 88, y, sz - 49, 34, 3, 5, 1);
  cyl(st, m.copper, 63, 5, -199, 4, 18, 'x', 14);
  cyl(st, m.dark, 70, 5, -199, 9, 7, 'x');
}
