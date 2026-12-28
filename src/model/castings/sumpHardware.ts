import type { Group } from 'three';
import type { Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';

// 11_9079 positions 11 and 12. Dimensions of the screws follow the
// catalog. Their axes on the cast lugs are reconstructed from the plate.
export const longSeat: Point2 = [-178, 90];
export const rearSeats: Point2[] = [
  [204, 96],
  [217, 101.5],
  [203, -101],
  [218, -101],
];
export const extraSeats = [longSeat, ...rearSeats];
export const accessBore: Point2 = [85.5, -95];

export function sumpHardware(api: ModelTools, pan: Group) {
  const { m, part, ring, screw, cyl, box, T } = api;
  for (const seat of extraSeats) {
    const [x, z] = seat;
    const long = seat === longSeat;
    const h = long ? 26 : 21;
    ring(pan, m.cast, x, -75 - h / 2, z, 8.5, 4.3, h, 'y', 24);
    ring(pan, m.milled, x, -75 - h, z, 8, 4.3, 1, 'y', 24);
    screw(part(long ? 'sumpLongBolt' : 'sumpRearBolts'), [x, -75.5 - h, z], [0, -1, 0], 8, long ? 45 : 40);
  }

  // Ribbed blanking plug on the transmission side of the sump.
  const plug = new T.Group();
  part('sumpPlug').add(plug);
  const [z, y] = accessBore;
  ring(pan, m.cast, 225, y, z, 10.5, 6.6, 20, 'x', 30);
  ring(pan, m.milled, 235, y, z, 9.5, 6.6, 1, 'x', 30);
  plug.position.set(235.5, y, z);
  cyl(plug, m.black, -9.75, 0, 0, 5.6, 19.5, 'x', 20, 4.3);
  for (let i = 0; i < 5; i++) cyl(plug, m.rubber, -3.3 - i * 3.4, 0, 0, 6.6, 2, 'x', 20, 5.4);
  cyl(plug, m.black, 1.3, 0, 0, 8.2, 2.6, 'x');
  ring(plug, m.rubber, 2.8, 0, 0, 7.8, 6.8, 1.4, 'x', 22);
  box(plug, m.black, 4, 0, 0, 3, 3, 12, 1);

  harnessBracket(api, pan);
  cableClips(api);
}

// 12 52 7 645 649. Ribbed carrier, curved open cradle and split hook at the
// end of the flange. The metal bush seats against the boss on the outer wall.
function harnessBracket({ T, part, m, poly, hole, across, ring, box, screw }: ModelTools, pan: Group) {
  // The cradle follows the straight run of the starter cable at Z=-108.
  ring(pan, m.cast, 130, -135, -103, 10, 4.2, 24, 'x', 22);
  ring(pan, m.milled, 118, -135, -103, 8.5, 4.2, 1, 'x', 22);
  box(pan, m.cast, 130, -135, -89, 25, 22, 18, 4);
  const carrier = new T.Group();
  part('sumpBracket').add(carrier);
  carrier.position.set(115, -135, -103);
  carrier.rotation.x = Math.PI / 2;
  const profile = poly(
    [
      [-35, 14],
      [18, 14],
      [18, 10],
      [14, 9],
      [13, 7],
      [9, 7],
      [5, 4],
      [5, -4],
      [9, -7],
      [13, -7],
      [14, -9],
      [18, -9],
      [18, -14],
      [-35, -14],
    ],
    1.7,
  );
  hole(profile, 0, 0, 5.8);
  across(carrier, m.black, profile, 0, 3, 0.5);
  ring(carrier, m.steel, 0, 0, 0, 6, 4.2, 4.5, 'x', 24);
  screw(part('sumpBracketBolt'), [112.75, -135, -103], [-1, 0, 0], 8, 28);
  // Gussets form an X on the back of each moulded pad.
  for (const z of [-27, -13]) {
    for (const dir of [-1, 1]) box(carrier, m.trimEdge, -3, 0, z, 3, 27, 1.8, 0.4).rotation.x = 0.47 * dir;
  }
  for (const y of [-12, 12]) box(carrier, m.black, -3, y, -20, 4, 2, 30, 0.6);
  // U-channel and the raised lips at its ends share the same curved profile.
  const arc = (outer: number) => {
    const points: Point2[] = [];
    for (const [radius, sign] of [
      [outer, 1],
      [9, -1],
    ]) {
      for (let i = -12; i <= 12; i++) {
        const a = (sign * i * Math.PI) / 22;
        points.push([-21 + radius * Math.sin(a), -5 - radius * Math.cos(a)]);
      }
    }
    return poly(points);
  };
  across(carrier, m.black, arc(11.5), -25, 46, 0.3);
  for (const x of [-47, -5]) across(carrier, m.trimEdge, arc(13), x, 2, 0.35);
  box(carrier, m.black, -18, -9, -9, 32, 12, 2, 0.8);
}

// Position 16 lists a cable clamp and a second 15–19 mm clip. Form each
// as an open sprung section so the two cable bores remain distinct.
function cableClips({ T, part, m, poly, hole, shelf, across, box, ring, screw }: ModelTools) {
  const clamps = part('sumpClip');
  const foot = poly(
    [
      [-114, -9],
      [-97, -9],
      [-97, 16],
      [-100, 40],
      [-112, 40],
      [-114, 13],
    ],
    3,
  );
  hole(foot, -106, 3, 3.55);
  const base = new T.Group();
  clamps.add(base);
  shelf(base, m.black, foot, -145, 3, 0.4);
  ring(base, m.steel, -106, -144, 3, 4.8, 3.15, 3.8, 'y', 20);
  screw(part('sumpClipBolt'), [-106, -146, 3], [0, -1, 0], 6, 16);
  for (const [i, r] of [5, 9.5].entries()) {
    const clip = i === 0 ? base : new T.Group();
    if (i === 1) clamps.add(clip);
    const z = i === 0 ? 16 : 38;
    const points: Point2[] = [];
    for (const [radius, sign] of [
      [r + 2, 1],
      [r, -1],
    ]) {
      for (let j = -13; j <= 13; j++) {
        const a = j * sign * 0.19;
        points.push([z + Math.sin(a) * radius, -156 + Math.cos(a) * radius]);
      }
    }
    across(clip, i === 0 ? m.black : m.dark, poly(points), -106, 13, 0.25);
    box(clip, m.black, -106, -147, z, 12, 7, 3, 0.8);
  }
}
