import type { Group } from 'three';
import type { Finish } from '../types.ts';
import type { CrankTools } from './index.ts';
export function flywheel({ T, part, m, box, cyl, ring, screw, pi, group, cheek, gear, shaft }: CrankTools) {
  const wheel = part('dualMass');
  const bolts = part('flywheelScrews'),
    pin = part('locatingPin');
  // 11_9053 and 11_9083 show the same dowel. Both mating faces share
  // a drilling pattern. Only the fastener dimensions are catalog sizes.
  const seats = Array.from({ length: 8 }, (_, i) => [
    36 * Math.cos((i * pi) / 4),
    36 * Math.sin((i * pi) / 4),
  ]);
  function flange(
    parent: Group,
    material: Finish,
    x: number,
    depth: number,
    r: number,
    bore: number,
    holeRadius: number,
    withPin: boolean,
  ) {
    const plate = new T.Shape();
    plate.absarc(0, 0, r, 0, 2 * pi, false);
    function drill(y: number, z: number, radius: number) {
      const cut = new T.Path();
      cut.absarc(-z, y, radius, 0, 2 * pi, true);
      plate.holes.push(cut);
    }
    drill(0, 0, bore);
    for (const [y, z] of seats) drill(y, z, holeRadius);
    if (withPin) drill(15, 39, 4.12);
    cheek(parent, material, plate, x, depth, 0);
  }
  flange(shaft, m.al, 245.2, 10.4, 48, 24, 6.1, true);
  flange(wheel, m.steel, 260, 16, 135, 18, 6.3, true);
  flange(wheel, m.dark, 278, 20, 73, 16, 11.3, false);
  flange(wheel, m.al, 294, 12, 69, 16, 11.3, false);
  cyl(pin, m.chrome, 252, 15, 39, 4, 14, 'x', 24);
  for (const [y, z] of seats) {
    screw(bolts, [268, y, z], [1, 0, 0], 12, 26, 1.5);
    ring(wheel, m.steel, 300.5, y, z, 12.5, 11.3, 1, 'x', 28);
  }
  gear(group(wheel, 258, 0, 0), 145, 132, 11, 130);
  for (const [x, r, ri, d, mat] of [
    [274, 135, 70, 12, m.steel],
    [281, 141, 125, 32, m.iron],
    [301, 139, 133, 29, m.steel],
    [287, 128, 73, 14, m.dark],
    [293, 86, 75, 18, m.steel],
    [297, 72, 67, 8, m.steel],
    [302, 23, 15, 7, m.dark],
    [301, 65, 60, 2, m.light],
    [305, 83, 80, 5, m.chrome],
    [310, 138, 133, 19, m.al],
  ] as const) {
    ring(wheel, mat, x, 0, 0, r, ri, d, 'x', 72);
  }
  for (let i = 0; i < 32; i++) {
    const tooth = group(wheel, 281, 0, 0, (i * pi) / 16);
    box(tooth, m.al, 0, 15, 0, 48, 3, 1.5);
  }
  for (let i = 0; i < 8; i++) {
    const w = group(wheel, 0, 0, 0, (i * pi) / 4);
    cyl(w, m.dark, 300.4, 51, 18, 3.8, 1, 'x', 12);
    ring(w, m.steel, 301, 51, 18, 4.8, 3.8, 1, 'x', 12);
  }
  for (let i = 0; i < 6; i++) {
    const w = group(wheel, 0, 0, 0, (i * pi) / 3);
    const sector = new T.Shape();
    sector.absarc(0, 0, 127, -0.45, 0.45, false);
    sector.absarc(0, 0, 90, 0.45, -0.45, true);
    sector.closePath();
    cheek(w, m.iron, sector, 305, 21, 1);
    for (const s of [-1, 1]) {
      const tab = group(w, 314, 0, 0, s * 0.24);
      box(tab, m.steel, 0, 0, -109, 6, 29, 12, 2);
      for (const d of [-1, 1]) cyl(tab, m.dark, 4, 8 * d, -109, 3.6, 2, 'x', 10);
      cyl(w, m.light, 316, s * 13, -117, 2.4, 1.4, 'x', 10);
    }
  }
}
