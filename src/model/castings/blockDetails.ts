import type { Group } from 'three';
import type { Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { panSeats } from './sump.ts';
import { extraSeats } from './sumpHardware.ts';

// Features visible on the bare B48A20P and the 11_9500 short block.
// Profile coordinates are reconstructed from the cast surfaces, in mm.
export function intakeGalleries(api: ModelTools, body: Group) {
  const { m, ring, box, poly, face, across, hole, slot, cyl } = api;
  // Broad curved bridge between the oil-module pad and the tunnel. Bore
  // through the wraparound web along the same axis as the balance shaft.
  const returnGallery = poly(
    [
      [66, -27],
      [111, -24],
      [126, -7],
      [135, 19],
      [134, 44],
      [128, 57],
      [113, 67],
      [111, 80],
      [88, 80],
      [78, 57],
      [72, 23],
    ],
    9,
  );
  hole(returnGallery, 93, 31, 18, 18, 40);
  across(body, m.cast, returnGallery, 53, 12, 2.4);
  const shoulder = poly(
    [
      [66, 33],
      [73, 76],
      [84, 77],
      [94, 70],
      [101, 57],
      [121, 53],
      [127, 39],
      [124, 19],
      [112, 5],
      [89, 2],
      [77, 13],
    ],
    5,
  );
  hole(shoulder, 93, 31, 18, 18, 40);
  across(body, m.cast, shoulder, 134, 14, 2);
  // A pair of slender drafted webs frame the large pocket opposite the oil pad.
  // They are deep at the foot and taper into the rectangular upper port.
  for (const [x, lean] of [
    [-156, 0.42],
    [-80, -0.43],
  ]) {
    const support = poly(
      [
        [64, 0],
        [103, 0],
        [95, 25],
        [84, 60],
        [84, 85],
        [65, 85],
      ],
      4,
    );
    const web = new api.T.Group();
    body.add(web);
    across(web, m.cast, support, 0, 4, 1);
    web.position.set(x, 68, 0);
    web.rotation.z = -lean;
  }
  const pad = poly(
    [
      [-178, 186],
      [-138, 186],
      [-132, 143],
      [-164, 143],
      [-178, 153],
    ],
    5,
  );
  slot(pad, -154, 162, 20, 19, 4);
  face(body, m.cast, pad, 80, 11, 1.5);
  face(body, m.milled, pad, 92.4, 1, 0.25);

  // The face of the Y is convex in section. A radiused cheek extends
  // each arm over the recessed upper wall, leaving the central notch open.
  const arms: Point2[][] = [
    [
      [-86, 190],
      [-81, 202],
      [-35, 186],
      [-3, 179],
      [7, 156],
      [3, 139],
      [-20, 144],
      [-39, 161],
    ],
    [
      [-14, 138],
      [-7, 167],
      [13, 180],
      [42, 181],
      [64, 194],
      [52, 170],
      [21, 147],
      [12, 137],
    ],
  ];
  for (const outline of arms) face(body, m.cast, poly(outline, 6), 79, 9, 4.7);
  // Keep the shaft bore entirely inside the outline, even at the tip.
  const sidewall = poly(
    [
      [66, 13],
      [71, 151],
      [85, 156],
      [89, 112],
      [98, 83],
      [119, 53],
      [126, 32],
      [114, 5],
      [93, -4],
      [74, 2],
    ],
    6,
  );
  hole(sidewall, 93, 31, 17.8, 17.8, 40);
  across(body, m.cast, sidewall, -4, 28, 4);

  // Two machined bosses are carried on a common tab beneath the deck.
  const tab = poly(
    [
      [7, 217],
      [48, 217],
      [47, 206],
      [43, 202],
      [14, 202],
      [7, 207],
    ],
    3,
  );
  hole(tab, 20, 210, 5.3);
  hole(tab, 37, 210, 2.1);
  face(body, m.cast, tab, 73, 11, 0.75);
  face(body, m.milled, tab, 84.8, 1, 0.16);
  for (const [x, r] of [
    [20, 5.3],
    [37, 2.1],
  ])
    cyl(body, m.void, x, 210, 82, r, 0.6, 'z', 20);
  // Machined lips, tapped mouths and the short dowelled union.
  for (const [x, y, z] of [
    [-91, 164, 93],
    [39, 164, 93],
    [-100, 197, 92],
  ]) {
    const large = y === 164;
    ring(body, m.milled, x, y, z, large ? 14.6 : 7.7, large ? 4.1 : 3.6, 0.65, 'z', 28);
    if (!large) ring(body, m.steel, x, y, z + 2, 5.7, 3.8, 5.5, 'z', 20);
  }
  // Seam of the sand cores along the visible upper edge of each gallery.
  for (const [x, w] of [
    [-135, 25],
    [-52, 49],
    [81, 24],
    [115, 17],
  ]) {
    box(body, m.cast, x, 50, 110, w, 1.4, 1.8, 0.5);
  }
}

export function exhaustWebs({ T, m, poly, face, across, box, ring }: ModelTools, body: Group) {
  // Toe webs below the barrel and tapered returns behind the broad rib.
  for (const [x, angle] of [
    [-126, 0.48],
    [-84, -0.48],
    [30, 0.52],
    [85, -0.54],
  ]) {
    const triangle = poly(
      [
        [-71, 0],
        [-100, 2],
        [-107, 15],
        [-94, 31],
        [-76, 58],
        [-67, 58],
      ],
      3,
    );
    const support = new T.Group();
    body.add(support);
    across(support, m.cast, triangle, 0, 4, 1);
    support.position.set(x, -55, 0);
    support.rotation.z = angle;
  }
  for (const [x, y, end] of [
    [-82, 79, 132],
    [-13, 71, 128],
    [17, 71, 127],
    [84, 73, 136],
  ]) {
    const fin = poly(
      [
        [-70, y - 8],
        [-109, y - 8],
        [-103, y + 6],
        [-81, end],
        [-70, end],
      ],
      4,
    );
    across(body, m.cast, fin, x, 4, 1);
  }
  const castPad = poly(
    [
      [-98, 140],
      [-74, 152],
      [49, 153],
      [65, 142],
      [62, 131],
      [-87, 129],
    ],
    3,
  );
  face(body, m.cast, castPad, -90, 8, 1);
  for (const x of [-48, -28]) {
    box(body, m.milled, x, 143, -91, 15, 12, 1.4, 0.6);
    box(body, m.cast, x, 143, -92, 12, 9, 1, 0.4);
  }
  // Short raised foundry marks on the two pads, without a fabricated serial number.
  for (const [x, diameter] of [
    [-137, 8],
    [-119, 11],
    [87, 9],
  ]) {
    ring(body, m.cast, x, 150, -88.3, diameter / 2, diameter / 2 - 1.6, 1.8, 'z', 16);
  }
}

// Pads on the accessory side pick up the seven carrier screw axes.
// The inner ribs taper towards the crank seal. Keep both shaft bores open.
export function beltFace({ m, poly, hole, across, ring, box, cyl }: ModelTools, body: Group) {
  const seats = [
    [64, 101],
    [-28, 102],
    [201, 40],
    [202, -22],
    [147, 62],
    [84, 26],
    [99, -21],
  ];
  for (const [y, z] of seats) {
    ring(body, m.cast, -192, y, z, 10.5, 4.25, 15, 'x', 22);
    ring(body, m.milled, -199.6, y, z, 9, 4.3, 1, 'x', 22);
    cyl(body, m.iron, -193, y, z, 4.15, 1, 'x', 18);
  }
  for (const z of [-88, 93]) {
    ring(body, m.milled, -193.5, 31, z, 23, 17.5, 2, 'x', 36);
    ring(body, m.cast, -192, 31, z, 27, 24, 3, 'x', 36);
  }
  // Cast channels between the two round coolant inlets.
  const gallery = poly(
    [
      [-44, 208],
      [-35, 214],
      [-10, 213],
      [16, 185],
      [37, 126],
      [33, 93],
      [10, 70],
      [-28, 90],
      [-48, 164],
    ],
    8,
  );
  hole(gallery, 7, 109, 17.5, 17.5, 32);
  hole(gallery, -19, 176, 17.5, 17.5, 32);
  across(body, m.cast, gallery, -193, 5, 1.2);
  for (const s of [-1, 1]) {
    for (const [y, z, h, a] of [
      [-39, 46, 46, -0.57],
      [5, 62, 32, 1.2],
      [51, 46, 40, 0.44],
      [72, 55, 43, -0.28],
    ]) {
      const rib = box(body, m.cast, -194, y, z * s, 6, h, 4, 0.9);
      rib.rotation.x = a * s;
    }
  }
}

export function lowerRail({ m, ring, poly, across, box, cyl }: ModelTools, body: Group) {
  // The cast sockets are blind above the sealing rail. An angled fillet
  // bridges each one into the skirt rather than leaving a floating tube.
  for (const [x, z] of [...panSeats, ...extraSeats]) {
    if (x > 196) continue;
    const edge = Math.sign(z);
    const top = x < -190 ? -40 : -44;
    ring(body, m.cast, x, (-62 + top) / 2, z, 8.5, 4.3, top + 62, 'y', 22);
    cyl(body, m.cast, x, top, z, 8.5, 2, 'y', 22);
    if (Math.abs(z) < 89) continue;
    const fin = poly(
      [
        [74 * edge, -61],
        [Math.abs(z) * edge, -61],
        [Math.abs(z) * edge, -42],
        [79 * edge, -20],
        [72 * edge, -23],
      ],
      3,
    );
    across(body, m.cast, fin, x, 5, 0.9);
    box(body, m.cast, x, -53, z * 0.91, 14, 14, 9, 3);
  }
}
