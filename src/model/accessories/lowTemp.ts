import { tankPorts } from './reservoir.ts';
import { rearPorts, gearboxPorts } from '../vehicle/interfaces.ts';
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
  const supply = line('ltDctHose', [
    [318, 43, 620],
    [349, 43, 620],
    [379, 51, 588],
    [382, 75, 488],
    [382, 75, 407],
    [382, 75, 343],
    [382, 75, 325],
    [367, 113, 296],
    [353, 184, 257],
    [345, 202, 210],
    [334, 205, 172],
    [294, 191, 157],
    [268, 180, 134],
    [268, 180, 111],
    gearboxPorts.cold,
  ]);
  cyl(supply, m.black, 268, 188, 111, 10, 22, 'y', 16);
  ring(supply, m.steel, 268, 198, 111, 11, 8, 4, 'y', 16);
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
    tankPorts.bottom,
    [532, 309, 115],
    [519, 294, 143],
    [500, 247, 164],
    [450, 203, 185],
    [435, 165, 208],
    [420, 115, 221],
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
      [268, 199, 111],
      [268, 222, 111],
      [268, 270, 111],
      [271, 302, 132],
      [310, 308, 164],
      [408, 308, 167],
      [489, 320, 165],
      [529, 352, 144],
      [529, 366, 116],
      tankPorts.bleed,
    ],
    7.5,
  );
  const hanger = clip('ltTankClip', [268, 239, 111], [0], 7.7);
  hanger.rotation.x = Math.PI / 2;
  box(hanger, m.dark, 0, -14, 0, 12, 8, 13);
  box(hanger, m.black, 0, -19, 0, 17, 3, 12);

  // The two underfloor pipes begin at the same coupling plane.
  const inlet = line(
    'ltPumpIn',
    [
      [47, 69, 206],
      [47, 69, 190],
      [49, 85, 188],
      [53, 106, 223],
      [63, 122, 247],
      [113, 146, 265],
      [188, 162, 291],
      [264, 158, 310],
      [348, 156, 338],
      [416, 154, 325],
      [436, 136, 278],
      [488, 102, 246],
      [566, 98, 214],
      [624, 99, 168],
      [656, 113, 119],
      [656, 113, 61],
      [656, 113, -79],
      [656, 113, -139],
    ],
    7.5,
  );
  ring(inlet, m.trim, 656, 113, -5, 9.9, 7.5, 91, 'z', 12);
  for (const z of [24, -32]) clip('ltPipeClips', [656, 113, z], [0], 10);
  const outlet = line(
    'ltPumpOut',
    [
      [656, 113, -139],
      [656, 113, -181],
      [604, 124, -230],
      [547, 93, -219],
      [519, 68, -203],
      [519, 68, -224],
      [519, 68, -263],
      [519, 68, -280],
      [484, 22, -309],
      [391, 12, -293],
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
      [310, 2, -291],
      [399, 52, -290],
      [473, 68, -281],
      [491, 68, -263],
      [491, 68, -224],
      [490, 54, -197],
      [552, 32, -170],
      [605, 23, -134],
      [642, 20, -28],
      [637, 32, 55],
      [604, 78, 101],
      [570, 98, 138],
      [569, 116, 138],
      gearboxPorts.coolant,
    ],
    7.5,
  );
  clip('ltLineClip', [656, 113, -98], [0], 7.7);
  const stem = clip('ltMountClip', [519, 68, -227], [0], 7.7);
  box(stem, m.black, 0, -16, 0, 5, 11, 8);
  box(stem, m.dark, 0, -20, 0, 11, 4, 8);
  ring(outlet, m.trim, 519, 68, -247, 9.9, 7.5, 22, 'z', 12);
  ring(back, m.trim, 491, 68, -247, 9.9, 7.5, 22, 'z', 12);
  clip('ltDoubleClip', [505, 68, -247], [-14, 14], 10);
}

function floorLines({ T, m, box, ring, cyl, shelf, hole }: ModelTools, { item, line, clip, nut }: Fittings) {
  // Dive under the steering rack and stay outside the exhaust heat shield.
  // The first two saddles on each six-way clip hold the rigid pair.
  const rail = 400;
  for (const s of [-1, 1]) {
    const inlet = 324 + 33 * s;
    const run = rail - 44 + 11 * s;
    const x = 341 + 11 * s;
    line(
      s > 0 ? 'btFeed' : 'btReturn',
      [
        [inlet, -68, -374],
        [inlet, -68, -406],
        [inlet, -96, -434],
        [inlet, -138, -461],
        [inlet, -149, -483],
        [inlet, -149, -504],
        [inlet, -149, -529],
        [run, -151, -593],
        [run, -151, -621],
        [run, -151, -705],
        [run, -151, -1120],
        [run, -151, -1358],
        [run, -151, -1405],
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
        [x, -126, -1546],
        [x, -126, -1589],
        [x, -126, -1598],
        [x, -82, -1660],
        [x, -64, -1707],
        [x, -64, -1730],
        [x, -64, -1771],
        [x, -64, -1785],
        [x, -29, -1840],
        [x, -2, -1908],
        [x, 56, -1950],
        [x, 56, -1967],
        [x, 56, -2014],
        [x, 56, -2060],
        [x, 63, -2320],
        [x, 68, -2450],
        [367 + 21 * s, 147, -2590],
        [401 + 15 * s, 179, -2705],
        [401 + 15 * s, 180, -2860],
        [401 + 15 * s, 189, -2925],
        s > 0 ? rearPorts.floorIn : rearPorts.floorOut,
      ],
      7.5,
    );
  }
  for (let i = 0; i < 7; i++) {
    const z = -644 - i * 119;
    const bar = clip('btSixClips', [rail, -151, z], [-55, -33, -11, 11, 33, 55], 7.7);
    box(bar, m.dark, 0, -12, 0, 95, 3, 9);
    cyl(bar, m.black, 0, -11.5, 0, 9, 7, 'y', 12);
    nut('btCapNuts', [rail, -166, z], true);
  }
  for (const z of [-1570, -1751, -1976]) {
    const lead = z === -1570;
    const y = lead ? -126 : z === -1976 ? 56 : -64;
    const bar = clip(lead ? 'btTripleClip' : 'btTripleClips', [352, y, z], [-22, 0, 22], 7.7);
    box(bar, m.dark, 16, -11, 0, 15, 7, 15);
    if (lead) box(bar, m.black, -22, -14, 0, 9, 6, 41);
  }
  const seal = item('btGrommet', [401, 222, -2925]);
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
    nut('btNuts', [401 + x, 219, -2925 + z]);
  }
  line(
    'btBatteryIn',
    [
      rearPorts.floorIn,
      [416, 254, -2925],
      [416, 281, -2960],
      [416, 285, -2974],
      [416, 285, -2981],
      [416, 285, -3020],
      [416, 285, -3068],
      [416, 285, -3100],
      [433, 304, -3170],
      [428, 320, -3248],
      [416, 320, -3267],
      rearPorts.batteryIn,
    ],
    7.5,
  );
  line(
    'btConverterIn',
    [
      rearPorts.batteryOut,
      [410, 320, -3333],
      [421, 293, -3312],
      [435, 250, -3280],
      [470, 250, -3170],
      [521, 265, -3128],
      [574, 288, -3116],
      [592, 320, -3135],
      rearPorts.converterIn,
    ],
    7.5,
  );
  line(
    'btConverterOut',
    [
      rearPorts.converterOut,
      [649, 320, -3129],
      [621, 321, -3084],
      [528, 321, -3074],
      [431, 314, -3088],
      [386, 285, -3078],
      [386, 285, -3066],
      [386, 285, -3018],
      [386, 285, -2981],
      [386, 285, -2972],
      [386, 281, -2960],
      [386, 254, -2925],
      rearPorts.floorOut,
    ],
    7.5,
  );
  for (const z of [-3050, -3018, -2986]) clip('btDoubleClips', [401, 285, z], [-15, 15], 7.7);
}

export function lowTemp(api: ModelTools) {
  const connectors = fittings(api);
  cooler(api, connectors);
  frontLines(api, connectors);
  floorLines(api, connectors);
}
