import type { Group } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { AccessoryTools } from './index.ts';
import { timingSeats, timingDowels } from '../dimensions.ts';
export function timingCase({
  part,
  m,
  box,
  cyl,
  ring,
  bolt,
  screw,
  socket,
  tau,
  s,
  c,
  cas,
  yz,
  shape,
  poly,
  bore,
  rib,
  circ,
}: AccessoryTools) {
  // The casting widens around the seal and narrows to the chain tunnel.
  // Leave the bottom open at the joint with the oil pan.
  const sides = [-1, 1];
  function mirror(path: Point2[]): Point2[] {
    return [...path.map<Point2>(([y, z]) => [y, -z]), ...path.slice().reverse()];
  }
  function perimeter(
    group: Group,
    material: Finish,
    points: Point2[],
    x: number,
    width: number,
    thickness: number,
  ) {
    for (let i = 1; i < points.length; i++)
      rib(group, material, x, points[i - 1], points[i], width, thickness, 1);
  }
  const outline = mirror([
    [-66, 134],
    [-51, 137],
    [7, 136],
    [32, 129],
    [64, 116],
    [84, 98],
    [102, 81],
    [109, 72],
    [148, 72],
  ]);
  const lower = poly(
    outline.map(([y, z]) => [-z, y]),
    6,
  );
  for (const [y, z] of timingSeats) {
    bore(lower, y, z, 4.2);
    ring(cas, m.cast, 218, y, z, 8, 3.35, 42, 'x', 24);
    ring(cas, m.milled, 239, y, z, 7.4, 3.35, 1, 'x', 24);
    screw(part('caseBolts'), [239.5, y, z], [1, 0, 0], 6, 31);
  }
  for (const [y, z] of timingDowels) {
    ring(cas, m.cast, 214, y, z, 10, 7.3, 36, 'x', 24);
    ring(part('caseDowels'), m.steel, 196, y, z, 7.25, 5.6, 17, 'x', 24);
  }
  for (const sign of sides) {
    for (const [z, len] of [
      [68, 110],
      [116, 30],
    ]) {
      ring(cas, m.cast, 210, -56, z * sign, 10, 4.3, 20, 'y', 24);
      screw(part('caseVertical'), [210, -66, z * sign], [0, -1, 0], 8, len);
    }
  }
  for (const z of [-55, 0, 55]) {
    ring(cas, m.cast, 207, 138, z, 10, 4.4, 20, 'y', 24);
    ring(cas, m.milled, 207, 148, z, 9, 4.4, 1, 'y', 24);
    screw(part('caseVertical'), [207, 148.5, z], [0, 1, 0], 8, 40);
  }
  bore(lower, 0, 0, 52.8);
  yz(cas, m.cast, 234, 5, lower, 0.65);
  ring(cas, m.milled, 235.1, 0, 0, 57.5, 52, 9, 'x', 64);
  ring(part('crankSeal'), m.rubber, 235, 0, 0, 52, 45, 9, 'x', 64);
  ring(part('crankSeal'), m.dark, 239, 0, 0, 50, 48, 1.8, 'x', 64);
  const edgeLength = outline.length / 2;
  for (const edge of [outline.slice(0, edgeLength), outline.slice(edgeLength)])
    perimeter(cas, m.cast, edge, 214.5, 37, 5);
  perimeter(cas, m.cast, outline, 237.8, 4, 6);
  rib(cas, m.cast, 238, [-63, 134], [-63, -134], 4, 5);
  // The fan ends at a raised arc beneath the three upper screws.
  const arch: Point2[] = [];
  for (let i = -9; i <= 9; i++) {
    const z = i * 8;
    arch.push([111 - 0.0035 * z * z, z]);
  }
  perimeter(cas, m.cast, arch, 237, 5.2, 6);
  for (const sign of sides) {
    for (const [y, z] of [
      [-50, 118],
      [-19, 132],
      [15, 132],
      [49, 111],
      [83, 92],
      [99, 52],
      [108, 27],
    ]) {
      const angle = Math.atan2(sign * z, y);
      rib(cas, m.cast, 237.7, [57 * c(angle), 57 * s(angle)], [y, sign * z], 4, 3.8);
    }
    rib(cas, m.cast, 237.7, [114, 54 * sign], [148, 54 * sign], 4, 4);
    rib(cas, m.cast, 237.7, [-60, 64 * sign], [-20, 64 * sign], 4, 5);
  }
  rib(cas, m.cast, 237.7, [57, 0], [84, 0], 4, 5);
  rib(cas, m.cast, 237.7, [102, 0], [148, 0], 4, 5);
  const trigger = shape(
    Array.from({ length: 64 }, (_, i) => [57 * c((i * tau) / 64), 57 * s((i * tau) / 64)]),
  );
  bore(trigger, 0, 0, 24.1);
  bore(trigger, 15, 39, 4.2);
  circ(8, (a) => bore(trigger, 36 * c(a), 36 * s(a), 6.2));
  yz(part('triggerWheel'), m.iron, 251.2, 1.4, trigger);
  ring(part('triggerWheel'), m.dark, 250, 0, 0, 57.5, 55, 4, 'x', 64);
  const crankSensor = part('crankSensor');
  cyl(crankSensor, m.dark, 229, 25, 98, 6, 81, 'z', 16);
  box(crankSensor, m.black, 229, 25, 114, 14, 12, 50, 2);
  box(crankSensor, m.black, 229, 26, 147, 19, 16, 23, 3);
  box(crankSensor, m.void, 229, 26, 159, 14, 10, 2, 1);
  socket('crank', crankSensor, 229, 26, 159);
  box(crankSensor, m.black, 229, 14, 133, 14, 29, 7, 2);
  bolt(crankSensor, 229, 4, 138, 'z', 4);
  const tunnel = part('caseTop');
  // The upper model group includes the cast return on the block and
  // head, then the dark molded end of the valve cover (11_9080).
  const body = mirror([
    [149, 72],
    [213, 72],
    [225, 77],
    [253, 78],
    [304, 87],
    [316, 87],
  ]);
  yz(
    tunnel,
    m.cast,
    235,
    6,
    poly(
      body.map(([y, z]) => [-z, y]),
      5,
    ),
    0.85,
  );
  for (const side of [body.slice(0, 6), body.slice(6)]) perimeter(tunnel, m.cast, side, 215, 37, 5);
  perimeter(tunnel, m.cast, body, 238, 3.2, 5);
  for (const y of [153, 218, 227, 305]) rib(tunnel, m.cast, 238, [y, -72], [y, 72], 4, 5);
  for (const sign of sides) {
    for (const [y, z] of [
      [172, 62],
      [204, 62],
      [247, 68],
      [293, 72],
    ]) {
      ring(tunnel, m.cast, 238, y, sign * z, 9, 4, 9, 'x', 22);
      bolt(tunnel, 244, y, sign * z, 'x', 5.3);
    }
    rib(tunnel, m.cast, 238, [232, sign * 35], [293, sign * 72], 4, 5);
  }
  const cap = mirror([
    [316, 86],
    [328, 91],
    [357, 91],
    [375, 86],
    [392, 65],
    [397, 48],
    [397, 10],
  ]);
  const end = poly(
    cap.map(([y, z]) => [-z, y]),
    9,
  );
  for (const z of [-44, 44]) {
    bore(end, 350, z, 15);
    ring(tunnel, m.black, 239, 350, z, 24, 14, 7, 'x', 40);
    ring(tunnel, m.dark, 242, 350, z, 18, 14, 1.4, 'x', 40);
    // M6 actuator ears sit on opposite sides of each bore.
    for (const s of sides) {
      ring(tunnel, m.black, 239, 350 + s * 23, z - s * 14, 6, 3, 7, 'x', 18);
      bore(end, 350 + s * 23, z - s * 14, 3.8);
    }
    circ(14, (a) => {
      const radius = c(a) < 0 ? 30 : 37;
      rib(
        tunnel,
        m.black,
        239.8,
        [350 + 23 * c(a), z + 23 * s(a)],
        [350 + radius * c(a), z + radius * s(a)],
        4,
        2.4,
        0.55,
      );
    });
    ring(tunnel, m.black, 239, 350, z, 32, 31, 4, 'x', 48);
  }
  yz(tunnel, m.black, 235, 6, end, 0.55);
  perimeter(tunnel, m.black, cap, 215, 37, 5);
  perimeter(tunnel, m.black, cap, 239.5, 4, 4);
  for (const y of [317, 322]) rib(tunnel, m.black, 239, [y, -86], [y, 86], 4, 3);
  for (const z of [-81, -12, 0, 12, 81])
    rib(tunnel, m.black, 239, [319, z], [Math.abs(z) > 40 ? 374 : 396, z], 4, 3);
  for (const y of [349, 367, 384]) rib(tunnel, m.black, 239, [y, -14], [y, 14], 4, 2.6);
}
