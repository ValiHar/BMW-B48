import type { Point2 } from '../types.ts';
import type { HeadTools } from './index.ts';

// 11_9081 drawing 530312. Counts and nominal fastener sizes are from the
// listing. Hole coordinates are reconstructed from the existing cam axes,
// gasket and timing aperture. The drawing does not dimension the casting.
export function headHardware(tools: HeadTools) {
  camCarrier(tools);
  chainReturn(tools);
  closurePlugs(tools);
  const { m, part, cyl, ring, local, head, sides } = tools;
  for (const [x, z] of [
    [-158, 67],
    [137, -65],
  ]) {
    cyl(part('headPins'), m.steel, x, 226, z, 2, 16, 'y', 14);
  }
  // M7 studs in the pump support, two different bosses either side of the drive.
  // Leave the separate M6 pump-to-flange screws on the pump itself.
  for (const s of sides) {
    const x = -140 + s * 27;
    const stud = local(part('headStuds'), x, 319, 76);
    cyl(stud, m.steel, 0, 0, 0, 3.15, 58, 'y', 20);
    for (const dir of sides)
      for (let i = 0; i < 11; i++) {
        cyl(stud, m.light, 0, dir * (28 - i), 0, 3.5, 0.57, 'y', 16, 3.08);
      }
    cyl(stud, m.steel, 0, 28.95, 0, 2.7, 0.1, 'y', 6);
    ring(head, m.cast, x, 316, 76, 8, 3.65, 46, 'y', 18);
    ring(head, m.milled, x, 339, 76, 8.5, 3.65, 1, 'y', 20);
  }
}

function camCarrier({
  m,
  part,
  head,
  webs,
  box,
  ring,
  sides,
  local,
  cyl,
  poly,
  hole,
  shelf,
  tau,
}: HeadTools) {
  function countersunk(x: number, y: number, z: number, length: 35 | 65) {
    const bolt = local(part(length === 35 ? 'camShortBolts' : 'camLongBolts'), x, y, z);
    cyl(bolt, m.steel, 0, -length / 2 - 0.65, 0, 2.85, length - 2.7, 'y', 16);
    cyl(bolt, m.light, 0, -1.15, 0, 5.25, 2.9, 'y', 18, 2.8);
    cyl(bolt, m.dark, 0, 0.4, 0, 2.3, 0.22, 'y', 6);
    const headFace = poly(
      Array.from({ length: 20 }, (_, i) => [
        5.28 * Math.cos((tau * i) / 20),
        5.28 * Math.sin((tau * i) / 20),
      ]),
    );
    headFace.holes.push(
      poly(
        Array.from({ length: 6 }, (_, i) => [2.2 * Math.cos((tau * i) / 6), 2.2 * Math.sin((tau * i) / 6)]),
        0,
        true,
      ),
    );
    shelf(bolt, m.al, headFace, 0.31, 0.39);
    for (let i = 0; i < 8; i++) cyl(bolt, m.light, 0, -length + 1 + i, 0, 3, 0.54, 'y', 12, 2.7);
  }
  // The head and the removable cam bridges share the fastener axes. Retain
  // sleeves on the separate dowelled seats, with one undowelled end seat.
  let dowels = 0;
  for (const x of webs) {
    for (const z of [-66, -22, 22, 66]) {
      if (x === -182 && Math.abs(z) === 66) continue;
      countersunk(x, 352, z, 35);
      if (dowels++ < 17) ring(part('camSleeves'), m.steel, x, 330, z, 3.75, 3.09, 12, 'y', 18);
    }
    // A cross web between the bearings leads into the two machined pads.
    const rib = poly(
      [
        [-7, -23],
        [-7, -12],
        [-10, -7],
        [-10, 7],
        [-7, 12],
        [-7, 23],
        [7, 23],
        [7, 10],
        [9, 6],
        [9, -7],
        [7, -12],
        [7, -23],
      ].map(([u, z]) => [x + u, z]),
      3,
    );
    hole(rib, x, 0, 3.35);
    shelf(head, m.cast, rib, 310, 15, 0.5);
    for (const s of sides) {
      ring(head, m.cast, x, 319, 22 * s, 8.7, 3.92, 23, 'y', 18);
      ring(head, m.milled, x, 330, 22 * s, 8.1, 3.92, 1.5, 'y', 18);
      box(head, m.al, x + 5.9, 321, 11 * s, 2.8, 12, 15, 0.4);
    }
  }
  // Nine deep fasteners on the central spine. The offset bosses sit
  // between plug towers and bearing blocks, away from the ignition bores.
  const posts = [...webs, -114, -23, 68, 159];
  for (const x of posts) {
    ring(head, m.cast, x, 310, 0, 8.8, 3.4, 39, 'y', 18);
    ring(head, m.milled, x, 330, 0, 8, 3.4, 2, 'y', 20);
    countersunk(x, 331, 0, 65);
    if (webs.includes(x)) continue;
    for (const s of sides) box(head, m.cast, x + 11, 310, 4.7 * s, 16, 34, 2.6, 0.6);
  }
  // Retaining ledges and oil drillings on both sides of each spring pocket.
  for (const x of webs)
    for (const s of sides) {
      const z = 66 * s;
      ring(head, m.cast, x, 321, z, 7, 3.9, 17, 'y', 18);
      ring(head, m.milled, x, 330, z, 7.4, 3.9, 2, 'y', 20);
      if (Math.abs(x) > 170) continue;
      for (const d of sides) {
        const offset = x + d * 12;
        cyl(head, m.cast, offset, 301, 71 * s, 5.1, 23, 'y', 14);
        ring(head, m.milled, offset, 313, 71 * s, 5.4, 2.8, 2, 'y', 16);
        cyl(head, m.dark, offset, 312.6, 71 * s, 2.8, 0.4, 'y', 12);
      }
    }
}

// The five M8s register with the five holes at the timing end of the
// gasket. The center stays open around the chain and the guide shoes.
function chainReturn({ head, part, m, ring, screw, poly, hole, shelf, box, face, sides }: HeadTools) {
  const seats: Point2[] = [
    [205, -83],
    [241, -44],
    [241, 0],
    [241, 44],
    [205, 85],
  ];
  const q = poly(
    [
      [189, -71],
      [201, -92],
      [214, -92],
      [219, -87],
      [244, -87],
      [249, -80],
      [249, 84],
      [243, 92],
      [211, 92],
      [202, 94],
      [188, 77],
      [196, 63],
      [230, 72],
      [232, -69],
      [196, -64],
    ],
    4,
  );
  for (const [x, z] of seats) hole(q, x, z, 4.25);
  shelf(head, m.cast, q, 227, 8, 0.35);
  for (const [x, z] of seats) {
    ring(head, m.cast, x, 239, z, 8, 4.2, 9, 'y', 20);
    ring(head, m.milled, x, 244, z, 8.4, 4.2, 1.3, 'y', 20);
    screw(part('headFlangeBolts'), [x, 244.65, z], [0, 1, 0], 8, 40);
  }
  // Buttresses on both sides of the open timing window. The inlet
  // side is relieved around the lateral tensioner at y=245.
  for (const s of sides) {
    const cheek = poly(
      [
        [189, 231],
        [211, 231],
        [211, 255],
        [234, 260],
        [235, 277],
        [218, 295],
        [201, 312],
        [190, 312],
      ],
      3,
    );
    hole(cheek, 205, 272, 7.3, 9.3, 18);
    face(head, m.cast, cheek, s > 0 ? 85 : -91, 6, 0.45);
    ring(head, m.milled, 205, 272, 91 * s, 9.3, 6.6, 1.3, 'z', 20).scale.y = 1.2;
    const rib = poly(
      [
        [196, 309],
        [230, 263],
        [235, 264],
        [202, 312],
      ],
      1.2,
    );
    face(head, m.cast, rib, s > 0 ? 90 : -94, 4, 0.4);
    box(head, m.cast, 192, 273, 81 * s, 9, 76, 15, 2);
  }
  for (const z of [-64, -22, 22, 64]) {
    box(head, m.cast, 244, 240, z, 8, 13, 3, 1).rotation.z = 0.34;
  }
}

function closurePlugs({ m, part, head, sides, local, ring, cyl, poly, across, tau }: HeadTools) {
  for (const z of [-44, 0, 44]) {
    const plug = local(part('headPlugs'), 197, 265, z);
    ring(head, m.cast, 196, 265, z, 17.4, 14.4, 6, 'x', 30);
    ring(head, m.milled, 199.3, 265, z, 17, 14.4, 0.8, 'x', 32);
    cyl(plug, m.steel, -4, 0, 0, 13.3, 13, 'x', 32);
    for (let i = 0; i < 8; i++) cyl(plug, m.al, 1 - i * 1.5, 0, 0, 14, 0.78, 'x', 28, 13.2);
    ring(plug, m.dark, 2.65, 0, 0, 14.65, 12.9, 0.8, 'x', 32);
    const hex = poly(
      Array.from({ length: 32 }, (_, i) => [
        14.45 * Math.cos((tau * i) / 32),
        14.45 * Math.sin((tau * i) / 32),
      ]),
    );
    hex.holes.push(
      poly(
        Array.from({ length: 6 }, (_, i) => [5 * Math.cos((tau * i) / 6), 5 * Math.sin((tau * i) / 6)]),
        0,
        true,
      ),
    );
    across(plug, m.al, hex, 4.4, 3, 0.25);
    cyl(plug, m.dark, 3, 0, 0, 5.3, 0.25, 'x', 12);
    for (const dir of sides) ring(plug, m.milled, 4.4 + dir * 1.3, 0, 0, 14.8, 13.7, 0.5, 'x', 30);
  }
}
