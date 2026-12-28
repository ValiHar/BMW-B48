import type { Group } from 'three';
import { duct } from './duct.ts';
import type { ClimateTools } from './climate.ts';

import { centreMouth, consoleMouth, outerMouth, rearTurn, sideTurn, socket } from './airInterfaces.ts';

// 64_2799. Each socket continues the last section of its 64_2800 duct.
// Widths, mounting tabs and trim offsets are estimates from the plate.
export function airOutlets(api: ClimateTools) {
  const { item, local, box, m, face, frame } = api;
  const driver = item('driverGrille');
  const passenger = item('passengerGrille');
  const centre = item('centreGrille');
  for (const s of [-1, 1]) {
    const outer = s > 0 ? driver : passenger;
    const inner = s > 0 ? centre : passenger;
    const x = 100 + 566 * s,
      mid = 100 + 78 * s;
    duct(api, outer, [
      socket(outerMouth(s), sideTurn(s)),
      [x + s * 4, 319.5, -803.5, 91, 36],
      [x, 320, -822, 116, 38],
      [x, 320, -836, 124, 39],
    ]);
    duct(api, inner, [
      socket(centreMouth(s)),
      [mid, 322, -841, 109, 42],
      [mid, 322, -862, 126, 40],
      [mid, 322, -876, 129, 39],
    ]);
    const side = local(outer, x, 320, -836);
    dashboard(api, side, 124, s);
    dashboard(api, local(inner, mid, 322, -876), 129, s);
    // Outer return, landing pads and the rectangular snap-in tabs.
    box(side, m.trimEdge, s * 77, 0, 2, 26, 38, 10, 3);
    box(side, m.black, s * 88, 0, 4, 9, 47, 14, 2);
    for (const d of [-1, 1]) face(local(side, d * 47, -27, -2), m.black, frame(14, 15, 2, 2), 0, 3);
    fixing(api, outer, x - 46, 352, -821, 1);
    fixing(api, outer, x + 46, 352, -821, 1);
    fixing(api, outer, x + s * 29, 287, -827, -1);
  }
  fixing(api, centre, 136, 354, -862, 1, true);
  fixing(api, centre, 220, 354, -862, 1, true);

  // The trim between the passenger-side and inboard apertures is part
  // of 02. Only the single central aperture on the driver's side is 03.
  const rail = local(passenger, -222, 321, -856);
  rail.rotation.y = Math.atan2(40, 366);
  box(rail, m.trim, 0, 0, 2, 375, 43, 9, 3);
  box(rail, m.rubber, 0, 0, -4, 372, 31, 5, 2);
  for (const s of [-1, 1]) box(rail, m.trimEdge, 0, s * 21, 8, 376, 4, 15);
  box(rail, m.steel, 0, 0, -7, 371, 2, 2);
  for (let i = -5; i <= 5; i++) box(rail, m.black, i * 32, 0, 11, 3, 39, 12);
  for (const x of [-260, -107]) fixing(api, passenger, x, 288, -856 - ((x + 222) * 40) / 366 + 4, -1);
  rearConsole(api);
  for (const s of [-1, 1]) extractor(api, s);
}

// A single horizontal blade directs height. The smaller vanes behind it
// steer laterally and a ribbed thumb tab projects into the cabin.
function dashboard({ m, poly, box, cyl, face, frame }: ClimateTools, g: Group, width: number, s: number) {
  const w = width / 2;
  const rim = poly(
    [
      [-w - 10, -24],
      [w + 10, -24],
      [w + 10, 24],
      [-w - 10, 24],
    ],
    6,
  );
  rim.holes.push(
    poly(
      [
        [-w + 3 - s * 4, -16],
        [w - 3 - s * 4, -16],
        [w - 3 + s * 4, 16],
        [-w + 3 + s * 4, 16],
      ],
      5,
      true,
    ),
  );
  face(g, m.trimEdge, rim, -8, 9);
  face(g, m.black, frame(width + 19, 47, 3, 6), -10, 2);
  for (let i = -4; i <= 4; i++) box(g, m.black, (i * width) / 10, 0, 14, 2, 36, 16).rotation.y = 0.14 * s;
  box(g, m.trim, 0, 0, -2, width - 5, 3.8, 15, 1.5);
  box(g, m.light, 0, 0, -10, width - 12, 1.4, 1.5);
  for (const d of [-1, 1]) cyl(g, m.dark, d * (w - 1), 0, -2, 3.5, 6, 'x', 10);
  box(g, m.steel, -4 * s, -3, -12, 32, 5, 13, 2);
  box(g, m.void, -4 * s, -2, -13, 28, 4, 11, 1);
  for (let i = -6; i <= 6; i++) box(g, m.dark, i * 1.9 - 4 * s, 0, -14, 0.7, 0.9, 9);
}

// In the plate the two centre fasteners have a plain pan head. The
// eight sheet-metal screws have a captive washer and a tapered point.
function fixing(
  { m, item, local, poly, hole, face, cyl, box, ring }: ClimateTools,
  parent: Group,
  x: number,
  y: number,
  z: number,
  sign: number,
  centre = false,
) {
  const tab = local(parent, x, y, z);
  const plate = poly(
    [
      [-10, -sign * 18],
      [10, -sign * 18],
      [9, sign * 4],
      [4, sign * 9],
      [-4, sign * 9],
      [-9, sign * 4],
    ],
    3,
  );
  hole(plate, 0, 0, centre ? 2.25 : 2.6);
  face(tab, m.black, plate, 0, 4);
  ring(tab, m.trim, 0, 0, 6, 6, centre ? 2.25 : 2.6, 6, 'z', 12);
  for (const d of [-1, 1]) box(tab, m.trimEdge, d * 8, -sign * 9, 8, 2, 19, 14);
  const fastener = item(centre ? 'centreScrews' : 'grilleScrews', x, y, z);
  const r = centre ? 2 : 2.3;
  cyl(fastener, m.steel, 0, 0, 7, r, 14, 'z', 12);
  cyl(fastener, m.steel, 0, 0, 15, centre ? 1.4 : 0.4, 2, 'z', 12, r);
  if (!centre) cyl(fastener, m.light, 0, 0, -0.55, 7, 1.1, 'z', 16);
  cyl(fastener, m.steel, 0, 0, -1.7, 4.4, 3.4, 'z', 16, 3.2);
  cyl(fastener, m.void, 0, 0, -3.5, 1.9, 0.25, 'z', 6);
}

function rearConsole(api: ClimateTools) {
  const { m, item, local, box, face, frame, poly, slot, cyl } = api;
  const g = item('rearGrille');
  duct(
    api,
    g,
    [
      socket(consoleMouth, rearTurn),
      [100, 110.5, -1634.5, 124, 64],
      [100, 132, -1661, 124, 85],
      [100, 142, -1691, 124, 106],
      [100, 142, -1710, 124, 106],
    ],
    true,
  );
  // 04 has two tall mouths with an adjusting wheel below the divider.
  const bezel = local(g, 100, 142, -1710);
  const rim = poly(
    [
      [-70, -67],
      [70, -67],
      [66, 51],
      [56, 59],
      [-56, 59],
      [-66, 51],
    ],
    7,
  );
  for (const s of [-1, 1]) {
    slot(rim, s * 31, 7, 49, 85, 6);
    const vent = local(bezel, s * 31, 7, 0);
    face(vent, m.black, frame(53, 89, 4), -12, 12);
    for (const k of [-3, -2, -1, 0, 1, 2, 3])
      box(vent, m.trimEdge, 0, k * 11, 15, 49, 2, 17).rotation.x = 0.1;
    for (const k of [-1, 0, 1]) box(vent, m.black, k * 13, 0, -1, 3, 82, 13).rotation.y = 0.11 * s;
    box(vent, m.light, 0, 0, -8, 1.4, 71, 2);
    box(vent, m.dark, 0, 0, -10, 8, 22, 6, 2);
    box(vent, m.chrome, 0, 0, -13, 4, 20, 2);
    box(bezel, m.black, s * 23, 62, 7, 9, 16, 15, 1);
    box(bezel, m.steel, s * 23, 67, 6, 10, 5, 18);
    box(bezel, m.trim, s * 58, -61, 6, 13, 13, 21, 2);
  }
  slot(rim, 0, -51, 38, 14, 4);
  face(bezel, m.dark, rim, -8, 9);
  cyl(bezel, m.trim, 0, -51, -4, 8, 36, 'x', 18);
  for (let i = -7; i <= 7; i++) box(bezel, m.steel, i * 2.1, -51, -11, 0.9, 8, 2);
}

function extractor({ item, m, frame, face, box, local }: ClimateTools, s: number) {
  // 05 without acoustic absorber. The four flexible flaps hinge outwards
  // on the back of a rigid grid, behind the perimeter sealing bead.
  const g = item('extractorVents', 100 + s * 706, 190, -3250);
  g.rotation.y = (-s * Math.PI) / 2;
  // These are pressure relief valves to the exterior, not supply
  // registers. Show the opening in the quarter panel and its pressed
  // return so the free cabin side of the flaps is legible in isolation.
  face(g, m.steel, frame(174, 217, 27, 19), 0, 2);
  face(g, m.dark, frame(147, 196, 14, 16), 2, 7);
  face(g, m.steel, frame(139, 188, 10, 12), 9, 2);
  for (const d of [-1, 1]) {
    box(g, m.steel, 85 * d, 0, 9, 3, 179, 17);
    box(g, m.steel, 0, 107 * d, 9, 136, 3, 17);
  }
  face(g, m.black, frame(114, 164, 9, 10), -12, 25);
  face(g, m.rubber, frame(125, 175, 8, 12), -13, 5);
  face(g, m.trimEdge, frame(119, 168, 9, 10), -15, 4);
  for (const x of [-36, -18, 0, 18, 36]) box(g, m.black, x, 0, 7, 3, 148, 12);
  for (const y of [-36, 0, 36]) box(g, m.trimEdge, 0, y, 3, 99, 4, 20);
  for (const y of [-36, 0, 36, 72]) {
    const hinge = local(g, 0, y, -7);
    box(hinge, m.black, 0, 0, 0, 98, 4, 6);
    box(hinge, m.rubber, 0, -18, -3, 96, 36, 2).rotation.x = 0.17;
  }
  for (const d of [-1, 1]) {
    for (const y of [-59, 0, 59]) {
      box(g, m.trim, d * 58, y, 3, 5, 19, 18).rotation.y = -d * 0.24;
      box(g, m.black, d * 59, y, -4, 9, 20, 3);
    }
    box(g, m.dark, 0, d * 81, 9, 87, 5, 12);
  }
}
