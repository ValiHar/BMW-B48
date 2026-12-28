import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';
import type { lowTemp as catalog } from '../../catalog/components/lowTemp.ts';

type CircuitPart = keyof (typeof catalog)['lowTemp'] | keyof (typeof catalog)['batteryLines'];

// Plate 17_1822. Each root represents one supplied item, including all
// fittings on a hose. The route and bend radii are estimated from the
// exploded view. The rear hose endpoints meet the battery and converter in vehicle/energy.ts.
function fittings({ T, m, part, pipe, box, ring, extrude, cyl }: ModelTools) {
  function item(id: CircuitPart, at: Point3 = [0, 0, 0]) {
    const group = new T.Group();
    group.position.set(...at);
    part(id).add(group);
    return group;
  }

  function line(id: CircuitPart, points: Point3[], r = 9.8, rigid = false) {
    const hose = item(id);
    pipe(hose, rigid ? m.steel : m.rubber, points, r);
    for (const i of [0, points.length - 1]) {
      const end = new T.Vector3(...points[i]);
      const dir = new T.Vector3(...points[i === 0 ? 1 : i - 1]).sub(end).normalize();
      const collar = new T.Group();
      collar.position.copy(end);
      collar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
      hose.add(collar);
      ring(collar, m.black, 0, 8, 0, r + 2.6, r - 1.6, 16, 'y', 12);
      ring(collar, m.steel, 0, 13, 0, r + 3.4, r + 1.6, 3, 'y', 12);
      box(collar, m.dark, 0, 5, r + 2, 7, 6, 3);
    }
    return hose;
  }

  // C-shaped snap seats in one moulding. The local Z axis follows the pipe.
  function clip(id: CircuitPart, at: Point3, offsets: number[], radius: number, alongX = false) {
    const body = item(id, at);
    if (alongX) body.rotation.y = Math.PI / 2;
    const start = offsets[0],
      end = offsets[offsets.length - 1];
    box(body, m.black, (start + end) / 2, -radius - 2, 0, end - start + radius * 1.6, 4, 13);
    const arc = new T.Shape();
    arc.absarc(0, 0, radius + 2.3, 2.38, 7.045, false);
    arc.absarc(0, 0, radius, 7.045, 2.38, true);
    arc.closePath();
    for (const x of offsets) extrude(body, m.trimEdge, arc, 11).position.set(x, 0, -5.5);
    return body;
  }

  function nut(id: CircuitPart, at: Point3, plastic = false) {
    const nut = item(id, at);
    const finish = plastic ? m.black : m.light;
    cyl(nut, finish, 0, -1.2, 0, plastic ? 11 : 7, 2.4, 'y', 14);
    if (plastic) cyl(nut, m.trimEdge, 0, -6, 0, 6.7, 8, 'y', 6);
    else ring(nut, m.steel, 0, -5, 0, 5.8, 3, 6, 'y', 6);
  }
  return { item, line, clip, nut };
}

type Fittings = ReturnType<typeof fittings>;

function cooler({ m, box, ring, cyl }: ModelTools, { item }: Fittings) {
  const core = item('ltCore', [0, 65, 620]);
  box(core, m.dark, 0, 0, 0, 536, 88, 18);
  for (let i = -5; i <= 5; i++) box(core, m.al, 0, i * 8, 0, 536, 1.8, 21);
  for (let x = -264; x <= 264; x += 6) box(core, m.steel, x, 0, 0, 1, 82, 19);
  for (const s of [-1, 1]) {
    box(core, m.black, s * 281, 0, 0, 28, 102, 30, 7);
    box(core, m.steel, s * 267, 0, 0, 5, 96, 26);
    for (let i = -4; i <= 4; i++) box(core, m.dark, s * 280, i * 10, 0, 27, 3, 31);
    box(core, m.al, 0, s * 45, 0, 534, 4, 24);
    cyl(core, m.black, s * 280, 56, 0, 6, 20, 'y', 10);
    ring(core, m.black, 306, s * 22, 0, 10, 7, 26, 'x', 14);
    ring(core, m.dark, 316, s * 22, 0, 11, 8, 4, 'x', 14);
  }
  const grid = item('ltGuard', [0, 65, 639]);
  for (const s of [-1, 1]) {
    box(grid, m.black, 0, s * 46, 0, 578, 7, 9);
    box(grid, m.black, s * 285, 0, 0, 13, 108, 10, 2);
    for (const y of [-36, 36]) box(grid, m.black, s * 285, y, -8, 14, 9, 15);
  }
  for (let x = -270; x <= 270; x += 12) box(grid, m.black, x, 0, 0, x % 60 ? 2 : 4, 90, 6);
  for (let i = -3; i <= 3; i++) box(grid, m.trimEdge, 0, i * 11, 0, 562, 1.8, 5);
}

function frontLines({ box, m, cyl, ring }: ModelTools, { line, clip }: Fittings) {
  line('ltDctHose', [
    [318, 43, 620],
    [349, 43, 620],
    [379, 51, 588],
    [382, 75, 488],
    [382, 75, 407],
    [382, 75, 300],
    [372, 84, 219],
    [342, 97, 131],
    [301, 110, 85],
    [278, 110, 85],
  ]);
  const dct = clip('ltDctClip', [382, 75, 447], [0], 10);
  box(dct, m.dark, 0, -17, 0, 12, 10, 9);
  line('ltCoreHose', [
    [318, 87, 620],
    [349, 87, 620],
    [383, 92, 592],
    [410, 75, 494],
    [410, 75, 413],
    [410, 75, 291],
    [410, 75, 227],
  ]);
  for (const z of [339, 381]) clip('ltHoseClips', [396, 75, z], [-14, 14], 10);
  // Upper and lower branches share the expansion tank on 17_1818.
  const tank = line('ltTankHose', [
    [410, 204, 122],
    [410, 179, 122],
    [410, 143, 158],
    [410, 115, 208],
    [410, 75, 227],
    [381, 60, 237],
    [315, 39, 256],
    [149, 27, 285],
    [21, 35, 300],
    [-15, 47, 269],
    [-10, 69, 235],
    [21, 69, 235],
  ]);
  cyl(tank, m.black, 410, 75, 224, 13, 25, 'z', 14);
  line(
    'ltDctTank',
    [
      [278, 155, 85],
      [297, 155, 85],
      [304, 178, 88],
      [304, 223, 88],
      [304, 282, 94],
      [314, 311, 122],
      [345, 311, 122],
    ],
    7.5,
  );
  const hanger = clip('ltTankClip', [304, 201, 88], [0], 7.7);
  hanger.rotation.x = Math.PI / 2;
  box(hanger, m.dark, 0, -14, 0, 12, 8, 13);
  box(hanger, m.black, 0, -19, 0, 17, 3, 12);

  // The two underfloor pipes begin at the same coupling plane.
  const inlet = line(
    'ltPumpIn',
    [
      [47, 69, 206],
      [47, 69, 183],
      [69, 43, 159],
      [137, 31, 158],
      [226, 22, 154],
      [299, 27, 112],
      [346, 22, 64],
      [346, 22, 45],
      [346, 22, 11],
      [346, 22, -64],
      [346, 22, -139],
    ],
    7.5,
  );
  ring(inlet, m.trim, 346, 22, -5, 9.9, 7.5, 91, 'z', 12);
  for (const z of [24, -32]) clip('ltPipeClips', [346, 22, z], [0], 10);
  const outlet = line(
    'ltPumpOut',
    [
      [346, 22, -139],
      [346, 22, -167],
      [362, 11, -186],
      [371, -4, -208],
      [371, -4, -223],
      [371, -4, -263],
      [371, -4, -276],
      [357, -34, -316],
      [357, -68, -341],
      [357, -68, -374],
    ],
    7.5,
  );
  const back = line(
    'ltCowlReturn',
    [
      [291, -68, -374],
      [291, -68, -341],
      [300, -22, -300],
      [343, -4, -276],
      [343, -4, -263],
      [343, -4, -223],
      [319, 34, -189],
      [312, 83, -146],
      [313, 110, -69],
      [278, 110, -69],
    ],
    7.5,
  );
  clip('ltLineClip', [346, 22, -98], [0], 7.7);
  const stem = clip('ltMountClip', [371, -4, -221], [0], 7.7);
  box(stem, m.black, 0, -16, 0, 5, 11, 8);
  box(stem, m.dark, 0, -20, 0, 11, 4, 8);
  ring(outlet, m.trim, 371, -4, -250, 9.9, 7.5, 22, 'z', 12);
  ring(back, m.trim, 343, -4, -250, 9.9, 7.5, 22, 'z', 12);
  clip('ltDoubleClip', [357, -4, -250], [-14, 14], 10);
}

function floorLines({ T, m, box, ring, cyl, shelf, hole }: ModelTools, { item, line, clip, nut }: Fittings) {
  // The rigid pair steps down at the cowl, then rises around the fuel tank.
  for (const s of [-1, 1]) {
    const x = 324 + 33 * s;
    line(
      s > 0 ? 'btFeed' : 'btReturn',
      [
        [x, -68, -374],
        [x, -68, -410],
        [x, -83, -458],
        [x, -134, -533],
        [x, -141, -587],
        [x, -141, -840],
        [x, -141, -1120],
        [x, -141, -1405],
        [x, -126, -1476],
        [x, -126, -1515],
      ],
      7.5,
      true,
    );
    line(
      s > 0 ? 'btFeedHose' : 'btReturnHose',
      [
        [x, -126, -1515],
        [x, -126, -1550],
        [x, -126, -1598],
        [x, -108, -1660],
        [x, -74, -1707],
        [x, -74, -1780],
        [x, -47, -1830],
        [x, 18, -1910],
        [x, 18, -1967],
        [x, 18, -2014],
        [x, 18, -2060],
        [324 + 15 * s, 18, -2120],
        [324 + 15 * s, 20, -2143],
        [324 + 15 * s, 30, -2155],
      ],
      7.5,
    );
  }
  for (let i = 0; i < 7; i++) {
    const z = -644 - i * 119;
    const bar = clip('btSixClips', [324, -141, z], [-55, -33, -11, 11, 33, 55], 7.7);
    box(bar, m.dark, 0, -12, 0, 95, 3, 9);
    cyl(bar, m.black, 0, -11.5, 0, 9, 7, 'y', 12);
    nut('btCapNuts', [324, -156, z], true);
  }
  for (const z of [-1570, -1780, -1967]) {
    const lead = z === -1570;
    const y = lead ? -126 : z === -1967 ? 18 : -74;
    const bar = clip(lead ? 'btTripleClip' : 'btTripleClips', [324, y, z], [-33, 0, 33], 7.7);
    box(bar, m.dark, 16, -11, 0, 15, 7, 15);
    if (lead) box(bar, m.black, -32, -14, 0, 9, 6, 41);
  }
  const seal = item('btGrommet', [324, 30, -2155]);
  const diaphragm = new T.Shape();
  diaphragm.absarc(0, 0, 33, 0, Math.PI * 2, false);
  for (const x of [-15, 15]) hole(diaphragm, x, 0, 11.1, 11.1, 16);
  shelf(seal, m.rubber, diaphragm, -4, 8);
  ring(seal, m.black, 0, 1, 0, 36, 31, 5, 'y', 24);
  for (const x of [-15, 15]) {
    ring(seal, m.dark, x, 0, 0, 13, 11, 22, 'y', 16);
    for (const y of [-10, 10]) ring(seal, m.rubber, x, y, 0, 14, 11, 3, 'y', 16);
  }
  for (const [x, z] of [
    [-32, -19],
    [32, -19],
    [0, 37],
  ]) {
    ring(seal, m.black, x, 0, z, 9, 3.2, 6, 'y', 12);
    cyl(seal, m.steel, x, -6, z, 3, 17, 'y', 10);
    nut('btNuts', [324 + x, 27, -2155 + z]);
  }
  line(
    'btBatteryIn',
    [
      [339, 30, -2155],
      [339, 67, -2155],
      [300, 84, -2137],
      [217, 85, -2134],
      [65, 85, -2134],
      [-107, 85, -2134],
      [-181, 84, -2135],
      [-210, 85, -2170],
      [-208, 86, -2220],
      [-180, 86, -2220],
    ],
    7.5,
  );
  line(
    'btConverterIn',
    [
      [-114, 86, -2220],
      [-114, 86, -2191],
      [-80, 85, -2158],
      [-24, 85, -2158],
      [68, 85, -2158],
      [213, 85, -2158],
      [236, 85, -2181],
      [236, 85, -2217],
    ],
    7.5,
  );
  line(
    'btConverterOut',
    [
      [293, 85, -2217],
      [293, 85, -2193],
      [309, 74, -2176],
      [309, 54, -2155],
      [309, 30, -2155],
    ],
    7.5,
  );
  for (const x of [0, 84, 168]) clip('btDoubleClips', [x, 85, -2146], [-12, 12], 7.7, true);
}

export function lowTemp(api: ModelTools) {
  const connectors = fittings(api);
  cooler(api, connectors);
  frontLines(api, connectors);
  floorLines(api, connectors);
}
