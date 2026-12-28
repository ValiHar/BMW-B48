import { tankPorts } from '../accessories/reservoir.ts';
import type { ClimateTools } from './climate.ts';
import type { Point3 } from '../types.ts';

// 64_2841. The two refrigerant passages are different diameters. Their
// split faces are at z=-563 (evaporator) and z=-534 (engine bay).
function expansion({ m, item, poly, hole, face, cyl, ring, bolt, box }: ClimateTools) {
  const block = item('expansionValve');
  const body = poly(
    [
      [19, 181],
      [59, 181],
      [89, 147],
      [89, 114],
      [57, 114],
      [19, 146],
    ],
    6,
  );
  const plate = poly(
    [
      [16, 180],
      [56, 180],
      [89, 147],
      [89, 113],
      [59, 113],
      [16, 144],
    ],
    5,
  );
  const kit = item('expansionKit');
  for (const [x, y, r] of [
    [39, 159, 10],
    [71, 133, 6],
  ]) {
    hole(body, x, y, r);
    hole(plate, x, y, r + 1);
    ring(block, m.light, x, y, -535, r + 3, r, 3, 'z');
    ring(kit, m.rubber, x, y, -563, r + 2, r, 3, 'z');
  }
  for (const [x, y] of [
    [36, 139],
    [68, 157],
  ]) {
    hole(body, x, y, 3.2);
    hole(plate, x, y, 3.2);
    cyl(kit, m.steel, x, y, -552, 2.7, 40, 'z', 12);
    bolt(kit, x, y, -534, 'z', 4);
  }
  face(block, m.al, body, -562, 27, 0.7);
  face(kit, m.steel, plate, -570, 5);
  for (const [y, r, d] of [
    [182, 11, 4],
    [185, 16, 4],
    [188, 14, 3],
    [190, 5, 4],
  ])
    cyl(block, m.milled, 39, y, -549, r, d);
  ring(block, m.steel, 39, 186, -549, 16.5, 13, 2);
  cyl(block, m.steel, 54, 149, -520, 3, 38, 'z', 14);
  box(kit, m.dark, 25, 148, -575, 6, 9, 16, 1);
}

// 64_2842. Route under the evaporator before turning up towards the
// bulkhead. Port coordinates here are shared with the engine-side hoses.
const feed: Point3 = [151, 133, -531];
const outlet: Point3 = [200, 163, -531];

function heatExchanger({ m, item, matrix, box, cyl, ring, pipe, face, poly, hole }: ClimateTools) {
  const core = item('waterMatrix', 100, 138, -695);
  core.rotation.x = 0.16;
  matrix(core, 212, 105, 24, 3.6);
  const set = item('heaterTubes');
  for (const side of [-1, 1]) {
    const x = 106 * side;
    box(core, m.al, x + side * 11, 0, 0, 5, 107, 24, 2);
    for (let i = -4; i <= 4; i++) box(core, m.light, x + side * 14, i * 10.5, 0, 2, 6, 18, 1);
    ring(core, m.al, x, -60, 0, 11.8, 8, 16);
    const pin = 100 + x;
    ring(set, m.rubber, pin, 73, -705, 12, 8, 3);
    ring(set, m.steel, pin, 70, -705, 14, 9, 6, 'y', 18);
    for (const dir of [-1, 1]) box(set, m.steel, pin + dir * 11, 70, -694, 4, 10, 9, 1);
    cyl(set, m.light, pin, 70, -690, 2, 30, 'x', 10);
    const end = side < 0 ? feed : outlet;
    const [ex, ey] = end;
    const bend: Point3[] =
      side < 0
        ? [
            [28, 44, -697],
            [106, 43, -672],
            [147, 43, -650],
          ]
        : [
            [210, 45, -687],
            [204, 43, -647],
          ];
    pipe(
      set,
      m.al,
      [
        [pin, 73, -705],
        [pin, 54, -708],
        ...bend,
        [ex, 49, -618],
        [ex, 58, -610],
        [ex, 76, -609],
        [ex, ey - 23, -609],
        [ex, ey - 7, -608],
        [ex, ey, -597],
        [ex, ey, -574],
        end,
      ],
      9.5,
    );
    for (const z of [-559, -540]) ring(set, m.light, ex, ey, z, 11, 9.5, 4, 'z', 22);
  }
  const cover = poly(
    [
      [121, 118],
      [139, 102],
      [199, 102],
      [229, 122],
      [229, 178],
      [206, 194],
      [162, 194],
      [121, 159],
    ],
    15,
  );
  for (const [x, y] of [feed, outlet]) {
    hole(cover, x, y, 13);
    ring(set, m.rubber, x, y, -572, 16, 10, 9, 'z');
  }
  face(set, m.dark, cover, -575, 4);
  for (const x of [136, 219]) box(set, m.black, x, 144, -579, 8, 26, 10, 1);
}

// 64_2797 describes the branch topology. The bend radii and fixing
// positions are estimates, as the drawing shows the hoses separated.
function waterHoses({ m, item, box, ring, cyl, pipe, bolt }: ClimateTools) {
  const splice: Point3 = [-367, 130, 287];
  const front = item('heatSupplyFront');
  const rear = item('heatSupplyRear');
  const back = item('heatReturn');
  pipe(
    front,
    m.rubber,
    [
      [-72, 100, 180],
      [-72, 100, 214],
      [-80, 97, 244],
      [-82, 97, 310],
      [-89, 115, 346],
      [-153, 143, 343],
      [-237, 143, 343],
      [-289, 130, 288],
      [-324, 130, 287],
      splice,
    ],
    11.5,
  );
  for (const x of [-360, -376]) ring(x > -367 ? front : rear, m.light, x, 130, 287, 14, 10, 12, 'x', 16);
  ring(front, m.trim, -72, 100, 188, 15, 10, 17, 'z', 16);
  pipe(
    rear,
    m.rubber,
    [
      splice,
      [-406, 130, 287],
      [-459, 131, 246],
      [-465, 131, 113],
      [-427, 92, -137],
      [-414, 92, -279],
      [-362, 118, -401],
      [-258, 101, -427],
      [-109, 82, -451],
      [47, 86, -455],
      [135, 103, -461],
      [151, 133, -490],
      feed,
    ],
    11.5,
  );
  const branch: Point3 = [293, 183, 289];
  pipe(
    back,
    m.rubber,
    [
      outlet,
      [200, 163, -489],
      [206, 186, -448],
      [190, 246, -394],
      [183, 316, -297],
      [195, 340, -210],
      [204, 362, -157],
      [214, 425, -109],
      [214, 430, -71],
      [214, 430, 122],
      [214, 422, 198],
      [214, 395, 234],
      [214, 343, 257],
      [235, 308, 274],
      [280, 290, 289],
      [293, 267, 289],
      [293, 218, 289],
      branch,
      [267, 169, 261],
      [246, 158, 248],
      [227, 145, 247],
    ],
    11.5,
  );
  pipe(
    back,
    m.rubber,
    [
      branch,
      [322, 183, 289],
      [341, 187, 309],
      [376, 187, 309],
      [397, 216, 303],
      [425, 277, 292],
      [496, 294, 276],
      [578, 307, 264],
      [615, 342, 250],
      [616, 364, 237],
      tankPorts.main,
    ],
    10,
  );
  for (const [x, y, z] of [feed, outlet]) {
    const g = x === feed[0] ? rear : back;
    for (const [d, r, h] of [
      [10, 16, 21],
      [14, 17, 3],
      [24, 14, 7],
    ])
      ring(g, m.dark, x, y, z + d, r, 11.5, h, 'z', 20);
    ring(g, m.steel, x, y, z + 6, 17, 14, 4, 'z', 16);
    box(g, m.black, x, y + 15, z + 12, 12, 7, 10, 1);
  }
  cyl(back, m.black, 227, 145, 247, 14, 29, 'x', 16);
  const [tx, ty, tz] = tankPorts.main;
  ring(back, m.steel, tx, ty, tz + 7, 14, 9, 9, 'z');
  ring(back, m.dark, 293, 183, 289, 15, 10, 9, 'y', 16);
  const bracket = item('heatStay', 354, 187, 312);
  ring(bracket, m.dark, 0, 0, 0, 14, 10, 17, 'x');
  box(bracket, m.dark, 1, -17, 0, 68, 6, 16, 2);
  for (const x of [-29, 30]) box(bracket, m.dark, x, -24, 0, 8, 17, 14, 2);
  bolt(bracket, 30, -32, 0, 'y', 5, -1);
  const retainer = item('heatMount', 293, 246, 289);
  ring(retainer, m.black, 0, 0, 0, 15, 11.5, 23);
  box(retainer, m.dark, 16, 0, 0, 11, 62, 18, 2);
  box(retainer, m.black, 26, -27, 0, 21, 10, 18, 3);
  bolt(retainer, 34, -27, 0, 'x', 4);
  const end = item('heatEnd', 214, 430, -54);
  box(end, m.trim, 0, -15, 0, 24, 7, 62, 3);
  for (const z of [-19, 19]) {
    ring(end, m.black, 0, 0, z, 13.5, 11.5, 7, 'z');
    ring(end, m.steel, 0, -23, z, 8, 4, 24, 'x');
  }
  const plug = item('heatPlug', -465, 131, 113);
  cyl(plug, m.black, 0, 12, 0, 3.175, 9);
  cyl(plug, m.dark, 0, 17, 0, 8, 4);
  const clip = item('heatClip', -325, 130, 287);
  ring(clip, m.black, 0, 0, 0, 15, 11.5, 15, 'x', 18);
  box(clip, m.black, 0, -18, 0, 15, 13, 17, 2);
  bolt(clip, 8, -20, 0, 'x', 4);
}

export function heaterCircuit(api: ClimateTools) {
  expansion(api);
  heatExchanger(api);
  waterHoses(api);
}
