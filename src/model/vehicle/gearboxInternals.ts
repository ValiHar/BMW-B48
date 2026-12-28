import type { Group } from 'three';
import type { Point2 } from '../types.ts';
import type { GearboxTools } from './transmission.ts';

const { cos, sin, PI } = Math;

// 28_0098. The kit is drawn nested inside the bell housing. The two
// concentric friction packs run on different hubs on the input side.
function clutch({ part, m, sub, ring, box, cyl, screw, circle, poly, across, hole }: GearboxTools) {
  const drum = part('dctClutch');
  ring(drum, m.steel, 345, 0, 0, 112, 107, 38, 'x', 44);
  ring(drum, m.dark, 364, 0, 0, 111, 24, 5, 'x', 44);
  ring(drum, m.milled, 337, 0, 0, 29, 18, 53, 'x', 32);
  ring(drum, m.steel, 362, 0, 0, 41, 26, 31, 'x', 32);
  ring(drum, m.al, 331, 0, 0, 108, 27, 5, 'x', 40);
  ring(drum, m.dark, 330, 0, 0, 82, 75, 7, 'x', 32);
  for (const [outer, inner] of [
    [106, 82],
    [78, 52],
  ]) {
    ring(drum, m.steel, 347, 0, 0, inner, inner - 4, 34, 'x', 32);
    for (let i = 0; i < 9; i++) {
      ring(drum, i % 2 ? m.iron : m.steel, 335 + i * 3.1, 0, 0, outer, inner, 2.4, 'x', 32);
    }
    circle(16, (a) => {
      const g = sub(drum, 0, 0, 0, a);
      box(g, m.light, 348, inner - 5, 0, 33, 3, 4);
    });
  }
  circle(36, (a, i) => {
    const g = sub(drum, 0, 0, 0, a);
    box(g, m.light, 345, 113, 0, 35, 3.8, 11);
    for (const x of [335, 352]) box(g, m.dark, x, 115, 0, 9, 1, 7);
    if (i % 3 === 0) cyl(g, m.dark, 328, 93, 0, 3.4, 2, 'x', 10);
  });
  // Central carrier and retainers supplied with the pack.
  const hub = sub(drum, 369, 0, 0);
  ring(hub, m.light, 4, 0, 0, 42, 19, 7, 'x', 26);
  ring(hub, m.dark, 12, 0, 0, 32, 20, 12, 'x', 24);
  for (const x of [8, 12, 16]) ring(hub, m.steel, x, 0, 0, 33, 31, 2, 'x', 24);
  circle(4, (a) => screw(hub, [8, 36 * cos(a), 36 * sin(a)], [1, 0, 0], 5, 13));
  const cover = part('dctCover');
  ring(cover, m.al, 325, 0, 0, 119, 76, 6, 'x', 44);
  ring(cover, m.milled, 321, 0, 0, 82, 54, 9, 'x', 40);
  ring(cover, m.al, 317, 0, 0, 56, 30, 10, 'x', 32);
  for (const [x, r] of [
    [322, 107],
    [321, 93],
    [317, 73],
    [312, 48],
    [312, 35],
  ])
    ring(cover, m.light, x, 0, 0, r, r - 2, 2, 'x', 32);
  const kit = part('dctMountKit');
  circle(
    5,
    (a) => {
      const g = sub(cover, 0, 0, 0, a);
      const lug = poly(
        [
          [-18, 112],
          [-9, 137],
          [9, 137],
          [18, 112],
        ],
        5,
      );
      hole(lug, 0, 128, 3.3, 3.3, 12);
      across(g, m.al, lug, 325, 5);
      screw(kit, [322, 128 * cos(a), 128 * sin(a)], [-1, 0, 0], 6, 16);
    },
    0.25,
  );
  ring(kit, m.dark, 310, 0, 0, 36, 28, 2, 'x', 28);
  ring(kit, m.steel, 325, 0, 0, 122, 119, 2, 'x', 44);
  ring(part('dctSeal'), m.rubber, 326, 0, 0, 127, 122, 6, 'x', 44);
}

// Gear tooth counts and helix angles are illustrative. Each ring is a
// single extruded outline with a small twist across the face width.
function gears({ part, m, sub, ring, cyl, box, circle, poly, across, hole, dy, dz }: GearboxTools) {
  function wheel(
    parent: Group,
    x: number,
    y: number,
    z: number,
    r: number,
    bore: number,
    width: number,
    hand = 1,
  ) {
    const teeth = Math.round(r * 0.62),
      profile: Point2[] = [];
    for (let i = 0; i < teeth; i++) {
      for (const [offset, d] of [
        [0, -2],
        [0.24, 2],
        [0.58, 2],
        [0.84, -2],
      ]) {
        const a = ((i + offset) * 2 * PI) / teeth;
        profile.push([(r + d) * cos(a), (r + d) * sin(a)]);
      }
    }
    const contour = poly(profile);
    hole(contour, 0, 0, bore, bore, 16);
    const member = sub(parent, x, y, z);
    const gear = across(member, m.steel, contour, 0, width);
    const pos = gear.geometry.attributes.position;
    const a = (hand * 0.33 * width) / r;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) < width * 0.5) continue;
      const u = pos.getX(i),
        v = pos.getY(i);
      pos.setXY(i, u * cos(a) - v * sin(a), u * sin(a) + v * cos(a));
    }
    gear.geometry.computeVertexNormals();
    ring(member, m.light, 0, 0, 0, bore + 4, bore, width + 1.6, 'x', 16);
  }
  const gears = part('gearboxShafts');
  cyl(gears, m.milled, 397, 0, 0, 12.9, 258, 'x', 22);
  ring(gears, m.steel, 411, 0, 0, 17, 13, 142, 'x', 22);
  cyl(gears, m.steel, 453, -74, -38, 14, 146, 'x', 22);
  for (const [i, r] of [24, 28, 33, 38, 43, 47, 50].entries()) {
    const x = 397 + i * 16;
    wheel(gears, x, 0, 0, r, 17, 12, i % 2 ? -1 : 1);
    wheel(gears, x, -74, -38, 83 - r, 14, 12, i % 2 ? 1 : -1);
  }
  // The final reduction sits on a parallel axis next to the differential.
  cyl(gears, m.steel, 446, -87, -112, 13, 144, 'x', 18);
  wheel(gears, 508, -74, -38, 35, 14, 12);
  wheel(gears, 508, -87, -112, 40, 13, 12, -1);
  wheel(gears, 384, -87, -112, 34, 13, 11);
  const diff = part('gearboxDiff');
  wheel(diff, 384, dy, dz, 66, 45, 11, -1);
  ring(diff, m.steel, 365, dy, dz, 34, 19, 179, 'x', 32);
  for (const x of [347, 405]) {
    ring(diff, m.dark, x, dy, dz, 51, 31, 12, 'x', 32);
    ring(diff, m.light, x, dy, dz, 42, 34, 16, 'x', 28);
    circle(8, (a) => cyl(diff, m.steel, x, dy + 47 * cos(a), dz + 47 * sin(a), 3.7, 18, 'x', 8));
  }
  circle(6, (a) => {
    const g = sub(diff, 0, dy, dz, a);
    box(g, m.al, 376, 43, 0, 51, 12, 15, 2);
  });
  for (const x of [322, 426]) ring(diff, m.steel, x, dy, dz, 41, 34, 14, 'x', 24);

  // The 48 V machine sits above the two input shafts. The reduction
  // meshes at the outer end rather than occupying the flywheel plane.
  const motor = part('integratedMotor');
  const rotor = sub(motor, 0, 78, -58);
  cyl(rotor, m.steel, 453, 0, 0, 13, 146, 'x', 22);
  ring(rotor, m.al, 441, 0, 0, 42, 40, 103, 'x', 32);
  ring(rotor, m.steel, 441, 0, 0, 40, 33, 82, 'x', 32);
  ring(rotor, m.dark, 441, 0, 0, 31, 13, 94, 'x', 28);
  circle(18, (a) => {
    const g = sub(rotor, 0, 0, 0, a);
    box(g, m.dark, 441, 34, 0, 82, 4, 9);
    for (const x of [394, 488]) box(g, m.copper, x, 37, 0, 13, 7, 9, 2);
  });
  for (const x of [385, 496]) ring(rotor, m.milled, x, 0, 0, 31, 13, 5, 'x', 24);
  wheel(rotor, 511, 0, 0, 51, 13, 12);
  wheel(gears, 511, 0, 0, 46, 13, 11, -1);
}

export function gearboxInternals(api: GearboxTools) {
  clutch(api);
  gears(api);
}
