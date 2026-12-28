import type { Point3 } from '../types.ts';
import type { FrontTools } from './suspension.ts';

export function frontSteering(api: FrontTools) {
  steeringGear(api);
  trackRods(api);
  column(api);
}

// 32_2826. Three mounting feet on the rear member. The input rises
// towards the driver's side of the bulkhead on this left-hand-drive car.
function steeringGear({
  m,
  item,
  local,
  part,
  poly,
  shelf,
  face,
  hole,
  ring,
  cyl,
  box,
  screw,
  rod,
  socket,
}: FrontTools) {
  const rack = item('electricRack');
  cyl(rack, m.dark, 100, -116, -493, 23, 608, 'x', 22);
  for (const d of [-1, 1]) {
    const x = 100 + d * 292;
    cyl(rack, m.al, x, -116, -493, 33, 45, 'x', 22);
    for (const delta of [-15, 8]) ring(rack, m.steel, x + delta * d, -116, -493, 35, 32, 5, 'x', 18);
    cyl(rack, m.chrome, x + d * 45, -116, -493, 13, 51, 'x', 16);
  }
  const bolts = part('rackFix');
  for (const x of [-120, 100, 320]) {
    ring(rack, m.al, x, -146, -493, 18, 6.3, 25, 'y', 18);
    ring(rack, m.dark, x, -137, -493, 20, 6.5, 12, 'y', 16);
    screw(bolts, [x, -189, -493], [0, -1, 0], 12, 45);
  }
  const housing = local(rack, [292, -116, -493], [90, 155, -111]);
  cyl(housing, m.al, 0, 66, 0, 32, 146, 'y', 20);
  cyl(housing, m.dark, 0, 125, 0, 66, 35, 'y', 24);
  for (const y of [111, 136, 146]) cyl(housing, m.al, 0, y, 0, 68, 5, 'y', 24);
  cyl(housing, m.steel, 0, 166, 0, 23, 42, 'y', 18, 47);
  cyl(housing, m.chrome, 0, 198, 0, 10, 36, 'y', 16);
  for (let n = 0; n < 6; n++) {
    const a = (n * Math.PI) / 3;
    cyl(housing, m.light, 54 * Math.cos(a), 151, 54 * Math.sin(a), 6, 7, 'y', 6);
  }
  const seal = item('rackSeal', [292, -116, -493], [90, 155, -111]);
  ring(seal, m.rubber, 0, 187, 0, 44, 12, 10, 'y', 22);
  ring(seal, m.trim, 0, 193, 0, 23, 12, 5, 'y', 20);
  // Coaxial motor can and finned controller.
  cyl(housing, m.al, 98, 126, 0, 39, 106, 'x', 22);
  for (const x of [70, 86, 144]) cyl(housing, m.dark, x, 126, 0, 41, 6, 'x', 20);
  box(housing, m.al, 158, 121, 0, 32, 102, 93, 9);
  for (let z = -36; z <= 36; z += 6) box(housing, m.steel, 177, 121, z, 9, 83, 3);
  // Place the two sockets on the forward face. The underside is inside
  // the swept volume of the bellows with the controller in this position.
  for (const [id, y, width] of [
    ['eps-power', 119, 24],
    ['eps-signal', 151, 20],
  ] as const) {
    box(housing, m.trim, 158, y, 52, width + 4, 22, 15, 3);
    box(housing, m.black, 158, y, 58, width + 6, 23, 4, 1);
    box(housing, m.void, 158, y, 60, width, 15, 1);
    socket(id, housing, 158, y, 60.5);
  }
  const shield = item('rackShield');
  // The centre of the pressed shield arches over the propeller shaft.
  for (const [x, edge, outer] of [
    [-135, 49, -202],
    [185, 151, 257],
  ]) {
    const cover = poly(
      [
        [edge, -554],
        [x, -559],
        [outer, -522],
        [outer, -466],
        [x, -452],
        [edge, -444],
      ],
      9,
    );
    for (const z of [-516, -475]) {
      hole(cover, x, z, 3.3, 3.3, 12);
      screw(bolts, [x, -46, z], [0, 1, 0], 6, 12);
      rod(rack, [x, -114, -493], [x, -50, z], 7, m.al);
    }
    shelf(shield, m.al, cover, -50, 4);
    for (const z of [-538, -494, -468])
      box(shield, m.light, (x + edge) / 2, -45, z, Math.abs(x - edge), 9, 7, 3);
  }
  const bridge = poly(
    [
      [41, -46],
      [57, -46],
      [66, -18],
      [82, -9],
      [118, -9],
      [134, -18],
      [143, -46],
      [159, -46],
      [159, -50],
      [140, -50],
      [130, -21],
      [116, -13],
      [84, -13],
      [70, -21],
      [60, -50],
      [41, -50],
    ],
    3,
  );
  face(shield, m.al, bridge, -550, 100);
  box(item('rackFix'), m.dark, 185, -52, -516, 17, 5, 15, 1);
  const clamp = item('rackSupport');
  ring(clamp, m.dark, 212, -116, -493, 28, 23, 31, 'x', 18);
  box(clamp, m.dark, 212, -133, -463, 30, 7, 48, 3);
  screw(part('rackSupport'), [212, -129, -448], [0, 1, 0], 10, 25);
  ring(part('rackSupport'), m.steel, 212, -145, -448, 7, 5, 15, 'y', 12);
}

// 32_2827. Separate the two band diameters, the tie rod and the outer
// joint so selection of the bellows can expose the axial ball joint.
function trackRods({ item, part, box, m, rod, cyl, ring, screw, nut }: FrontTools) {
  for (const sign of [-1, 1]) {
    const x = (d: number) => 100 + d * sign;
    const bellows = item('rackBoots'),
      tie = item('tieRods'),
      joint = item('tieEnds');
    cyl(bellows, m.rubber, x(381), -116, -493, sign > 0 ? 16 : 31, 150, 'x', 18, sign > 0 ? 31 : 16);
    for (let i = 0; i < 14; i++) {
      const r = 35 - Math.max(0, i - 5) * 1.8;
      cyl(bellows, m.trim, x(324 + i * 9), -116, -493, r, 5, 'x', 16);
    }
    for (const [d, r] of [
      [315, 32],
      [452, 17],
    ]) {
      const band = item('rackBands');
      ring(band, m.steel, x(d), -116, -493, r + 2, r - 2, 7, 'x', 16);
      box(band, m.al, x(d), -116 + r, -493, 8, 7, 12, 1);
    }
    cyl(tie, m.dark, x(355), -116, -493, 20, 36, 'x', 14);
    cyl(tie, m.steel, x(481), -116, -493, 9, 245, 'x', 16);
    cyl(tie, m.dark, x(556), -116, -493, 11, 28, 'x', 6);
    cyl(joint, m.dark, x(600), -116, -493, 16, 60, 'x', 14);
    rod(joint, [x(625), -116, -493], [x(704), -98, -321], 12, m.dark);
    cyl(joint, m.dark, x(704), -101, -321, 22, 26, 'y', 18);
    cyl(joint, m.rubber, x(704), -87, -321, 16, 14, 'y', 16, 20);
    cyl(joint, m.steel, x(704), -66, -321, 7, 58, 'y', 14);
    box(joint, m.dark, x(581), -117, -508, 20, 16, 15, 3);
    screw(part('tieFix'), [x(581), -109, -510], [0, 1, 0], 10, 22);
    nut(part('tieFix'), [x(704), -53, -321], 'y', 14);
  }
}

function column({ T, item, local, m, box, cyl, rod, screw, ring, nut, poly, slot, face, hole }: FrontTools) {
  // 32_2828. Two universal joints bridge the inclination change
  // between the rack input, the sliding spindle and the column.
  const input: Point3 = [382, 39, -604],
    base: Point3 = [420, 236, -757];
  const vector = new T.Vector3(...base).sub(new T.Vector3(...input));
  const spindle = item('steeringSpindle', input, vector.toArray());
  const length = vector.length();
  cyl(spindle, m.steel, 0, length / 2, 0, 12, length - 32, 'y', 16);
  cyl(spindle, m.dark, 0, length * 0.32, 0, 16, length * 0.48, 'y', 16);
  for (let i = 0; i < 12; i++) cyl(spindle, m.trim, 0, 92 + 6 * i, 0, 20, 3, 'y', 16);
  const pins = item('columnFix', input, vector.toArray());
  for (const y of [0, length]) {
    const yoke = local(spindle, [0, y, 0]);
    cyl(yoke, m.steel, 0, 0, 0, 8, 41, 'x', 14);
    cyl(yoke, m.steel, 0, 0, 0, 8, 41, 'z', 14);
    for (const sign of [-1, 1]) {
      box(yoke, m.dark, sign * 16, 9, 0, 9, 39, 22, 4);
      box(yoke, m.al, 0, -9, sign * 16, 22, 39, 9, 4);
    }
    for (const dy of [-28, 28]) ring(yoke, m.steel, 0, dy, 0, 19, 10, 14, 'y', 16);
    screw(pins, [18, y, 0], [1, 0, 0], y === 0 ? 10 : 8, y === 0 ? 35 : 33);
  }
  const axis: Point3 = [0, 224, -259];
  const column = item('steeringColumn', base, axis),
    fasteners = item('columnFix', base, axis);
  const carrier = poly(
    [
      [-43, 9],
      [-52, -42],
      [-41, -54],
      [41, -54],
      [52, -35],
      [64, 202],
      [77, 222],
      [70, 258],
      [-70, 258],
      [-77, 223],
      [-63, 195],
    ],
    9,
  );
  // The stamped carrier follows the local shaft axis.
  slot(carrier, 0, 95, 54, 190, 17);
  for (const side of [-1, 1])
    for (const y of [-20, 232]) {
      const x = side * (y < 0 ? 35 : 53);
      hole(carrier, x, y, 5, 5, 12);
      cyl(column, m.steel, x, y, -35, 4, 43, 'z', 12);
      nut(fasteners, [x, y, -43], 'z', 8, -1);
    }
  face(column, m.al, carrier, -43, 9);
  cyl(column, m.dark, 0, 160, 0, 23, 303, 'y', 20);
  cyl(column, m.steel, 0, 316, 0, 17, 57, 'y', 18);
  box(column, m.dark, 0, 111, 0, 61, 153, 49, 9);
  box(column, m.steel, 0, 164, 1, 68, 12, 55, 4);
  for (const y of [229, 244, 298]) ring(column, m.al, 0, y, 0, 32, 22, 11, 'y', 18);
  for (const sign of [-1, 1]) box(column, m.steel, sign * 36, 221, 0, 12, 88, 89, 6);
  box(column, m.trim, 0, 273, -20, 107, 34, 55, 6);
  rod(column, [0, 208, 0], [95, 208, 14], 8, m.dark);
  rod(column, [95, 208, 14], [97, 309, 14], 9, m.dark);
  box(column, m.black, 97, 304, 14, 24, 76, 19, 7);
  screw(fasteners, [0, 345, 0], [0, 1, 0], 14, 25);
  for (let n = 0; n < 4; n++) box(fasteners, m.trim, 0, 261 + n * 4, -47, 15, 2, 23);
}
