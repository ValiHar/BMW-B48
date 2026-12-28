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
  // Two independent spline lands carry the concentric clutch hubs.
  ring(drum, m.steel, 325, 0, 0, 18, 13, 28, 'x', 32);
  ring(drum, m.milled, 352, 0, 0, 18, 17, 23, 'x', 32);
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
    teeth: number,
    phase: number,
    hand: number,
  ) {
    const profile: Point2[] = [];
    for (let i = 0; i < teeth; i++) {
      for (const [offset, d] of [
        [-0.32, -2.35],
        [-0.115, 1.8],
        [0.115, 1.8],
        [0.32, -2.35],
      ]) {
        const a = ((i + offset) * 2 * PI) / teeth + phase;
        profile.push([(r + d) * cos(a), (r + d) * sin(a)]);
      }
    }
    const contour = poly(profile);
    hole(contour, 0, 0, bore, bore, 16);
    const member = sub(parent, x, y, z);
    const gear = across(member, m.steel, contour, 0, width);
    const pos = gear.geometry.attributes.position;
    const twist = (hand * 0.33) / r;
    for (let i = 0; i < pos.count; i++) {
      const a = twist * (pos.getZ(i) - width / 2);
      const u = pos.getX(i),
        v = pos.getY(i);
      pos.setXY(i, u * cos(a) - v * sin(a), u * sin(a) + v * cos(a));
    }
    gear.geometry.computeVertexNormals();
    ring(member, m.light, 0, 0, 0, bore + 4, bore, width + 1.6, 'x', 16);
  }
  // Derive both pitch circles from a common module and the actual
  // centre distance. A tooth faces the opposing space at mid-width.
  type Seat = [Group, number, number, number];
  function pair(x: number, first: Seat, second: Seat, nominal: number, width: number, hand = 1) {
    const y = second[1] - first[1],
      z = second[2] - first[2];
    const distance = Math.hypot(y, z),
      phase = Math.atan2(y, z);
    const total = Math.round(distance * 0.62),
      teeth = Math.round((nominal * total) / distance);
    const radius = (distance * teeth) / total;
    wheel(first[0], x, first[1], first[2], radius, first[3], width, teeth, phase, hand);
    wheel(
      second[0],
      x,
      second[1],
      second[2],
      distance - radius,
      second[3],
      width,
      total - teeth,
      phase + PI + PI / (total - teeth),
      -hand,
    );
  }
  const gears = part('gearboxShafts');
  cyl(gears, m.milled, 397, 0, 0, 12.9, 258, 'x', 22);
  ring(gears, m.steel, 397.5, 0, 0, 17, 13, 115, 'x', 32);
  for (const x of [386, 454]) {
    ring(gears, m.dark, x, 0, 0, 19, 17, 3, 'x', 24);
    ring(gears, m.steel, x, -74, -38, 18, 14, 3, 'x', 20);
  }
  cyl(gears, m.steel, 453, -74, -38, 14, 146, 'x', 22);
  for (const [i, r] of [24, 28, 33, 38, 43, 47, 50].entries()) {
    const x = 397 + i * 16;
    pair(x, [gears, 0, 0, i < 4 ? 17 : 13], [gears, -74, -38, 14], r, 12, i % 2 ? -1 : 1);
  }
  // The final reduction sits on a parallel axis next to the differential.
  cyl(gears, m.steel, 446, -87, -112, 13, 144, 'x', 18);
  const idler: Seat = [gears, -87, -112, 13];
  pair(508, [gears, -74, -38, 14], idler, 35, 12);
  const diff = part('gearboxDiff');
  pair(384, idler, [diff, dy, dz, 45], 34, 11);
  // A 53 mm land surrounds the take-off sleeve. Keep the 34 mm through
  // shaft and the retaining clip on the opposite output unobstructed.
  ring(diff, m.milled, 265.5, dy, dz, 26.5, 25, 11, 'x', 36);
  ring(diff, m.steel, 295.75, dy, dz, 26.5, 19, 30.5, 'x', 32);
  ring(diff, m.steel, 317, dy, dz, 26.5, 19, 12, 'x', 32);
  // The axle circlip seats in a wider internal groove between the two shoulders.
  ring(diff, m.steel, 366, dy, dz, 34, 19, 86, 'x', 32);
  ring(diff, m.light, 411, dy, dz, 34, 20.2, 4, 'x', 32);
  ring(diff, m.steel, 424, dy, dz, 34, 19, 22, 'x', 32);
  ring(diff, m.steel, 445, dy, dz, 31, 17.2, 20, 'x', 36);
  for (const x of [347, 405]) {
    ring(diff, m.dark, x, dy, dz, 51, 42, 12, 'x', 32);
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
  pair(511, [motor, 78, -58, 13], [gears, 0, 0, 13], 51, 11);
}

export function gearboxInternals(api: GearboxTools) {
  clutch(api);
  gears(api);
}
