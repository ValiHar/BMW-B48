import type { Point3 } from '../types.ts';
import type { AccessoryTools } from './index.ts';
import { oilFlange, oilSeals, filterHoles } from '../castings/oilPorts.ts';
export function oilFilter(api: AccessoryTools) {
  const { part, m, box, cyl, ring, pipe, bolt, s, c, filter, circ, face } = api;
  const fx = 110;
  const pad = oilFlange(api);
  face(filter, m.milled, pad, 115, 3, 0.6);
  face(filter, m.cast, pad, 118, 20, 1.3);
  oilSeals(api);
  for (const [x, y] of filterHoles) {
    ring(filter, m.cast, x, y, 129, 7.3, 3.2, 27, 'z', 24);
    bolt(filter, x, y, 144, 'z', 5.4);
  }
  for (let sgn of [-1, 1]) {
    const offset = sgn > 0 ? 10 : -35;
    pipe(
      filter,
      m.steel,
      [
        [fx + offset, 109, 150],
        [fx + offset, 68, 156],
        [fx + sgn * 22, 51, 162],
        [fx + sgn * 20, 24, 166],
      ],
      12,
    );
  }
  box(filter, m.steel, fx, 99, 166, 76, 88, 37, 8);
  for (let i = 0; i < 11; i++) box(filter, m.al, fx, 99, 147 + 3.68 * i, 80, 92, 2.8, 1.32);
  box(filter, m.light, fx, 99, 188, 77, 89, 6, 3);
  box(filter, m.steel, fx, 99, 191, 70, 82, 2, 1.1);
  pipe(
    filter,
    m.al,
    [
      [83, 131, 193],
      [105, 108, 194],
      [138, 67, 193],
    ],
    3,
  );
  for (let x of [94, 121]) {
    cyl(filter, m.al, x, 103, 196, 11, 9, 'z');
    bolt(filter, x, 103, 203, 'z', 6);
  }
  ring(filter, m.dark, fx, 20, 164, 37, 30, 68, 'y', 48);
  ring(filter, m.al, fx, -10, 164, 39, 30, 10);
  for (let y of [41, 25, -2, -13]) ring(filter, m.steel, fx, y, 164, 38, 32, 3);
  const clip = part('oilClip');
  box(clip, m.dark, 65, 57, 148, 19, 4, 24, 1);
  bolt(clip, 70, 61, 143, 'y', 4);
  const loop: Point3[] = [];
  for (let i = 0; i <= 16; i++) loop.push([56 + 9 * c(i * 0.32), 49 + 9 * s(i * 0.32), 156]);
  pipe(clip, m.black, loop, 2.1);
  const elem = part('element'),
    cap = part('oilCap'),
    plug = part('capPlug');
  ring(elem, m.dark, fx, 9, 164, 15, 13, 73, 'y');
  circ(52, (a) => (box(elem, m.paper, fx + 20 * c(a), 9, 164 + 20 * s(a), 11.5, 70, 1.35).rotation.y = -a));
  for (let y of [46, -28]) ring(elem, m.dark, fx, y, 164, 27, 13, 4);
  ring(part('capSeal'), m.rubber, fx, -20, 164, 33, 29.5, 3.5);
  ring(cap, m.black, fx, -29, 164, 36, 33, 27, 'y', 36);
  for (let y of [-18, -22, -26]) ring(cap, m.dark, fx, y, 164, 37, 34, 2);
  ring(cap, m.black, fx, -44, 164, 35, 6.2, 8, 'y', 32);
  ring(cap, m.dark, fx, -50, 164, 16, 6.2, 7, 'y', 6);
  cyl(plug, m.steel, fx, -48, 164, 6, 14);
  ring(part('capWasher'), m.copper, fx, -54, 164, 8.5, 6, 1.4);
  bolt(plug, fx, -57, 164, 'y', 8, -1);
}
