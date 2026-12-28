import type { Point3 } from '../types.ts';
import type { GearboxTools } from './transmission.ts';
import type { Point2 } from '../types.ts';

// 28_0097. The DC studs meet the external 48 V harness. Four bosses
// carry the inverter through a separate moulded acoustic insert.
function inverter({ part, sub, m, box, cyl, ring, poly, face, screw, hole, rib }: GearboxTools) {
  const inv = part('inverter48'),
    damper = part('inverterDamper');
  const outline: Point2[] = [
    [382, 20],
    [510, 20],
    [526, 36],
    [526, 108],
    [499, 133],
    [391, 133],
    [372, 114],
    [372, 47],
  ];
  const pads = [
    [388, 35],
    [509, 35],
    [389, 116],
    [502, 114],
  ];
  const housing = poly(outline, 11);
  for (const [x, y] of pads) hole(housing, x, y, 4.2, 4.2, 12);
  face(inv, m.al, housing, 137, 35, 1.3);
  face(inv, m.dark, housing, 171, 2);
  face(inv, m.light, housing, 173, 5, 0.65);
  const relief = poly(
    [
      [389, 51],
      [408, 35],
      [489, 35],
      [510, 51],
      [510, 96],
      [486, 117],
      [413, 117],
      [389, 97],
    ],
    7,
  );
  face(inv, m.al, relief, 178, 4, 0.8);
  for (const y of [59, 84]) rib(inv, [399, y, 182], [493, y + 17, 182], 3, 4);
  for (let i = 0; i < 5; i++) box(inv, m.light, 449, 25, 142 + i * 6, 110, 14, 2);
  const insert = poly(outline, 12);
  insert.holes.push(
    poly(
      [
        [409, 48],
        [487, 48],
        [496, 87],
        [470, 107],
        [407, 101],
      ],
      7,
      true,
    ),
  );
  for (const [x, y] of pads) {
    hole(insert, x, y, 8, 8, 14);
    ring(inv, m.steel, x, y, 151, 9, 4.2, 55, 'z', 16);
    ring(damper, m.dark, x, y, 121, 12, 8.5, 31, 'z', 16);
    screw(part('inverterBolts'), [x, y, 179], [0, 0, 1], 8, 76);
  }
  face(damper, m.black, insert, 126, 11);
  box(damper, m.rubber, 456, 122, 118, 67, 13, 24, 3);
  for (const [i, x] of [426, 480].entries()) {
    const plug = sub(inv, x, 136, 78);
    box(plug, m.black, 0, 0, 34, 37, 29, 79, 6);
    cyl(plug, m.dark, 0, 16, 0, 15, 32, 'y', 18);
    ring(plug, i ? m.black : m.servoRed, 0, 31, 0, 15, 8, 12, 'y', 18);
    cyl(plug, m.brass, 0, 36, 0, 6, 9, 'y', 12);
    ring(plug, m.steel, 0, 37, 0, 9, 5, 4, 'y', 6);
    box(plug, m.rubber, 0, 11, 45, 19, 15, 57, 3);
  }
  for (const y of [58, 78, 98]) {
    box(inv, m.black, 369, y, 151, 14, 15, 23);
    cyl(inv, m.copper, 361, y, 151, 5, 7, 'x', 12);
  }
  const lid = part('inverterLid');
  box(lid, m.dark, 358, 78, 151, 7, 84, 29, 3);
  box(lid, m.black, 354, 78, 151, 4, 64, 22, 1);
  for (const y of [42, 114]) {
    ring(lid, m.al, 359, y, 151, 7, 3, 13, 'x', 12);
    screw(lid, [352, y, 151], [-1, 0, 0], 5, 22);
  }
}

// 28_0099. Cooling fins step around the connectors. The two-piece
// protection kit encloses the connector bank on the right.
function controller({ part, m, box, poly, face, hole, ring, screw }: GearboxTools) {
  const tcu = part('dctTcu'),
    cap = part('dctTcuGuard');
  const q = poly(
    [
      [414, -113],
      [421, -119],
      [538, -119],
      [552, -106],
      [552, -6],
      [539, 10],
      [423, 10],
      [414, -3],
    ],
    8,
  );
  for (const [x, y] of [
    [425, -4],
    [425, -106],
    [540, -5],
    [540, -106],
  ]) {
    hole(q, x, y, 3.4, 3.4, 12);
    ring(tcu, m.steel, x, y, 136, 8, 3.4, 58, 'z', 14);
    screw(part('dctTcuBolts'), [x, y, 166], [0, 0, 1], 6, 64);
  }
  face(tcu, m.black, q, 127, 19, 0.7);
  face(tcu, m.al, q, 146, 11, 0.75);
  for (let i = 0; i < 12; i++) {
    const y = -101 + i * 8.6;
    const inset = i === 0 || i === 11 ? 11 : 0;
    box(tcu, m.light, 483, y, 163, 126 - 2 * inset, 2.4, 14);
    box(tcu, m.al, 480, y, 169, 65, 3, 10).rotation.z = 0.055;
  }
  for (const x of [417, 449, 506, 549]) box(tcu, m.al, x, -55, 160, 4, 92, 10);
  box(tcu, m.black, 560, -48, 137, 25, 107, 34, 3);
  for (const y of [-8, -47, -86]) {
    box(tcu, m.dark, 559, y, 154, 21, 30, 18, 3);
    box(tcu, m.void, 559, y, 163, 15, 23, 2, 1);
    for (const x of [555, 562])
      for (const offset of [-7, 0, 7]) box(tcu, m.brass, x, y + offset, 164, 1.3, 1.2, 4);
  }
  box(cap, m.dark, 566, -52, 121, 29, 125, 5, 1.5);
  box(cap, m.black, 577, -51, 148, 5, 127, 53, 1.6);
  for (const y of [-110, 9]) box(cap, m.black, 564, y, 148, 31, 6, 53, 2);
  box(cap, m.black, 564, -51, 173, 31, 120, 7, 2);
  for (const y of [-81, -38]) box(cap, m.trimEdge, 565, y, 176, 28, 5, 4);
  for (const y of [-103, 1]) screw(cap, [580, y, 142], [1, 0, 0], 5, 23);
}

// Five electric actuators in 28_0102. Local +Z points away from the
// casting, with an O-ring and a pair of opposed mounting ears per kit.
function actuators({ part, m, sub, ring, cyl, box, poly, face, hole, screw }: GearboxTools) {
  for (const [id, x, y, z, angle] of [
    ['drumMotors', 415, 112, -78, -2.175],
    ['drumMotors', 455, -119, 55, 1.12],
    ['clutchMotors', 303, -88, 126, 0.64],
    ['clutchMotors', 359, -94, 103, 0.74],
    ['dctCoolPump', 510, -104, 73, 0.92],
  ] as const) {
    const theta = angle;
    const motor = sub(part(id), x, y, z, theta);
    const kit = sub(part('actuatorKits'), x, y, z, theta);
    const boss = sub(part(id === 'clutchMotors' ? 'clutchBell' : 'gearboxBody'), x, y, z, theta);
    ring(boss, m.al, 0, 0, -8, 27, 19, 22, 'z', 20);
    const ears = poly(
      [
        [-26, 0],
        [-13, -30],
        [-5, -32],
        [22, -14],
        [26, 1],
        [14, 29],
        [4, 32],
        [-22, 14],
      ],
      6,
    );
    for (const s of [-1, 1]) {
      hole(ears, s * 9, s * 24, 3.1, 3.1, 12);
      cyl(boss, m.al, s * 9, s * 24, -6, 7, 17, 'z', 12);
      screw(kit, [s * 9, s * 24, 8], [0, 0, 1], 5, 19);
    }
    face(motor, m.dark, ears, 3, 5);
    ring(kit, m.rubber, 0, 0, 1, 22, 19, 4, 'z', 20);
    cyl(motor, m.steel, 0, 0, -4, 18, 29, 'z', 22);
    cyl(motor, m.dark, 0, 0, 16, 22, 20, 'z', 12);
    cyl(motor, m.steel, 0, 0, 27, 20, 6, 'z', 10);
    cyl(motor, m.dark, 0, 0, 30, 17, 3, 'z', 10);
    box(motor, m.black, -22, 7, 13, 13, 18, 25, 2);
    box(motor, m.void, -22, 7, 26, 10, 14, 2);
    for (const x of [-24, -20]) box(motor, m.brass, x, 7, 27, 1.3, 5, 2);
  }
}

// 28_0104. Service fittings and the return pipes stay with the control
// assembly so the two variants of each cooling port occupy one seat.
function services({ part, m, box, cyl, ring, pipe, bolt }: GearboxTools) {
  const inlet = part('inverterInlet'),
    outlet = part('inverterOutlet');
  pipe(
    inlet,
    m.rubber,
    [
      [390, 138, 150],
      [390, 155, 150],
      [364, 167, 140],
      [337, 163, 102],
      [324, 149, 88],
      [298, 138, 85],
      [278, 138, 85],
    ],
    9,
  );
  pipe(
    outlet,
    m.black,
    [
      [510, 126, 148],
      [510, 154, 148],
      [532, 167, 126],
      [548, 163, 98],
      [548, 141, 98],
    ],
    10,
  );
  for (const [g, x, y, z] of [
    [inlet, 390, 138, 150],
    [outlet, 510, 133, 148],
    [outlet, 548, 146, 98],
  ] as const) {
    ring(g, m.dark, x, y, z, 14, 9, 16, 'y', 16);
    ring(g, m.steel, x, y + 6, z, 15, 12, 4, 'y', 16);
  }
  ring(inlet, m.dark, 287, 138, 85, 12, 8, 19, 'x', 14);
  ring(inlet, m.steel, 293, 138, 85, 13, 10, 4, 'x', 14);
  const port = part('dctCoolPort');
  pipe(
    port,
    m.dark,
    [
      [299, 145, -9],
      [299, 178, -9],
      [320, 182, -9],
      [390, 183, -15],
      [414, 183, -15],
    ],
    10,
  );
  ring(port, m.steel, 299, 158, -9, 14, 9, 19, 'y', 16);
  for (const x of [386, 395, 406]) ring(port, m.dark, x, 183, -15, 12, 9, 4, 'x', 14);
  const vent = part('dctBreather');
  cyl(vent, m.black, 380, 145, -45, 6, 43, 'y', 14);
  cyl(vent, m.dark, 380, 167, -45, 10, 11, 'y', 14);
  ring(vent, m.black, 380, 169, -45, 11, 8, 3, 'y', 14);
  const clip = part('dctSignalClip');
  box(clip, m.black, 342, 153, 110, 20, 15, 24, 2);
  for (const x of [334, 350]) box(clip, m.black, x, 165, 110, 4, 15, 22, 1);
  bolt(clip, 342, 143, 110, 'y', 4, -1);
  const drain = part('dctDrain');
  cyl(drain, m.steel, 399, -165, -212, 9, 22, 'y', 14);
  ring(drain, m.copper, 399, -168, -212, 13, 9, 2, 'y', 16);
  cyl(drain, m.dark, 399, -174, -212, 12, 9, 'y', 6);
  const filler = part('dctFiller');
  cyl(filler, m.steel, 477, -63, -139, 11, 26, 'z', 18);
  ring(filler, m.rubber, 477, -63, -143, 14, 9, 3, 'z', 16);
  cyl(filler, m.dark, 477, -63, -150, 13, 10, 'z', 6);
}

export function gearboxControl(api: GearboxTools) {
  inverter(api);
  controller(api);
  actuators(api);
  services(api);
  gearboxSensors(api);
  gearboxLoom(api);
}

// 28_0083 and 28_0084. Each probe is installed from the outside so its
// electrical connector remains accessible with the gearbox assembled.
function gearboxSensors({ part, m, sub, box, cyl, ring, screw, poly, face, pipe }: GearboxTools) {
  for (const [id, x, y, z, depth] of [
    ['dctSpeed1', 510, 13, -136, 38],
    ['dctSpeed2', 457, 76, -126, 67],
  ] as const) {
    const g = sub(part(id), x, y, z, Math.PI);
    cyl(g, m.dark, 0, 0, -depth / 2, 8, depth, 'z', 14);
    for (const offset of [-depth + 3, -17, -8]) ring(g, m.black, 0, 0, offset, 9.3, 7, 3, 'z', 14);
    face(
      g,
      m.black,
      poly(
        [
          [-12, -5],
          [-10, -18],
          [8, -18],
          [13, -7],
          [10, 10],
          [-9, 11],
        ],
        5,
      ),
      -2,
      7,
    );
    screw(g, [0, -11, 5], [0, 0, 1], 6, 24);
    box(g, m.dark, 0, 3, 13, 16, 11, 19, 2);
    box(g, m.void, 0, 3, 22, 12, 8, 2);
    for (const u of [-3, 3]) box(g, m.brass, u, 3, 23, 1.4, 3, 2);
    cyl(part('gearboxBody'), m.al, x, y, z + 6, 14, 16, 'z', 16);
  }
  for (const [x, y, z] of [
    [334, -127, 90],
    [399, -117, 74],
  ]) {
    const p = sub(part('dctOilPressure'), x, y, z, 0.9);
    cyl(p, m.steel, 0, 0, -12, 7, 24, 'z', 12);
    cyl(p, m.light, 0, 0, 5, 12, 10, 'z', 6);
    cyl(p, m.dark, 0, 0, 13, 11, 9, 'z', 14);
    box(p, m.black, 0, 0, 24, 16, 12, 18, 3);
    box(p, m.void, 0, 0, 33, 12, 8, 1);
  }
  const probe = sub(part('dctOilTemp'), 474, -132, -40);
  cyl(probe, m.steel, 0, 8, 0, 6, 26, 'y', 14);
  cyl(probe, m.dark, 0, -5, 0, 10, 9, 'y', 6);
  box(probe, m.black, 0, -15, 0, 15, 19, 12, 2);
  // 28_0103 shows the valve cartridge, end plug and an open retaining ring.
  const valve = sub(part('dctFlowValve'), 463, -123, 91);
  ring(part('gearboxBody'), m.al, 463, -105, 91, 16, 12, 44, 'y', 16);
  cyl(valve, m.steel, 0, 25, 0, 10, 18, 'y', 16);
  cyl(valve, m.dark, 0, 10, 0, 5, 21, 'y', 12);
  for (const y of [2, 16, 24, 31]) ring(valve, m.dark, 0, y, 0, 11.3, 9, 3, 'y', 16);
  const coil: Point3[] = [];
  for (let i = 0; i < 33; i++) coil.push([7 * Math.cos(i * 0.79), 3 + i * 0.35, 7 * Math.sin(i * 0.79)]);
  pipe(valve, m.steel, coil, 1.2);
  cyl(valve, m.light, 0, -3, 0, 11, 7, 'y', 18);
  const clip: Point3[] = [];
  for (let i = 0; i <= 16; i++) clip.push([10 * Math.cos(i * 0.34), -7, 10 * Math.sin(i * 0.34)]);
  pipe(valve, m.dark, clip, 1.2);
}

// 28_0085. Each cable tie and spring clip shares its anchor and tangent
// with the wiring. The three sockets mate to gearboxLead on the engine.
function gearboxLoom({ T, part, m, sub, box, cyl, ring, pipe }: GearboxTools) {
  const harness = sub(part('dctWiring'));
  const lower: Point3[] = [
    [559, -8, 161],
    [578, -10, 167],
    [584, -54, 168],
    [575, -116, 158],
    [529, -136, 145],
    [459, -139, 144],
    [407, -137, 151],
    [386, -102, 148],
    [354, -96, 142],
    [327, -88, 160],
    [291, -94, 147],
    [281, -99, 150],
  ];
  const upper: Point3[] = [
    [558, -56, 160],
    [585, -55, 154],
    [591, 38, 119],
    [558, 114, 105],
    [536, 127, 72],
    [493, 128, 56],
    [397, 136, 39],
    [379, 142, -6],
    [389, 121, -50],
    [393, 130, -99],
  ];
  const back: Point3[] = [
    [584, -54, 168],
    [586, -97, 87],
    [574, -118, 20],
    [565, -112, -47],
    [545, -74, -118],
    [538, -22, -161],
    [510, 10, -159],
    [482, 27, -158],
    [457, 73, -149],
    [427, 98, -129],
    [393, 130, -99],
  ];
  for (const route of [lower, upper, back]) pipe(harness, m.rubber, route, 5);
  for (const [x, y, z] of [
    [397, 21, -113],
    [421, 30, 131],
    [429, 191, -47],
  ]) {
    box(harness, m.black, x + 24, y, z, 15, 27, 19, 2);
    box(harness, m.dark, x + 30, y, z, 6, 18, 15, 1);
  }
  for (const path of [
    [
      [430, 21, -113],
      [446, 21, -148],
      [482, 27, -158],
    ],
    [
      [454, 30, 131],
      [464, 17, 120],
      [516, 9, 115],
      [558, -18, 154],
    ],
    [
      [462, 191, -47],
      [478, 190, -47],
      [484, 178, -81],
      [448, 162, -111],
      [393, 130, -99],
    ],
    [
      [474, -156, -40],
      [484, -161, -39],
      [533, -138, -39],
      [565, -112, -47],
    ],
    [
      [334, -153, 110],
      [337, -161, 130],
      [391, -148, 151],
      [407, -137, 151],
    ],
    [
      [399, -143, 94],
      [403, -158, 111],
      [407, -137, 151],
    ],
    [
      [433, -140, 73],
      [431, -151, 94],
      [459, -139, 144],
    ],
    [
      [488, -121, 96],
      [487, -138, 113],
      [529, -136, 145],
    ],
    [
      [337, -106, 128],
      [344, -109, 143],
      [354, -96, 142],
    ],
  ] as Point3[][]) {
    pipe(harness, m.black, path, 3.8);
    box(harness, m.dark, ...path[0], 11, 12, 10, 1.5);
  }
  const anchor = sub(part('dctWiringBracket'), 418, 21, -113);
  box(anchor, m.steel, 0, -15, 0, 41, 3, 29, 1);
  box(anchor, m.dark, -4, 0, 11, 7, 27, 4);
  box(anchor, m.black, -4, 10, 6, 9, 6, 12);
  ring(anchor, m.steel, 17, -16, 11, 7, 3, 4, 'y', 14);

  function clamp(id: 'dctTies' | 'dctWiringBases' | 'dctWiringStraps', points: Point3[], i: number) {
    const direction = new T.Vector3(...points[i + 1]).sub(new T.Vector3(...points[i - 1])).normalize();
    const g = sub(part(id), ...points[i]);
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), direction);
    ring(g, m.trimEdge, 0, 0, 0, 6.6, 5, 4.6, 'z', 12);
    box(g, m.black, 0, -7, 0, 6, 5, 6);
    if (id === 'dctTies') {
      box(g, m.rubber, 5, -8, 0, 13, 1.6, 4.6);
      return;
    }
    box(g, m.dark, 0, -11, 0, 12, 4, 9);
    cyl(g, m.black, 0, -15, 0, 3.9, 8, 'y', 10);
    if (id === 'dctWiringBases') return;
    const plate = sub(part('dctWiringClips'), ...points[i]);
    plate.quaternion.copy(g.quaternion);
    box(plate, m.steel, 0, -14, 0, 17, 2, 14);
    for (const x of [-7, 7]) {
      box(plate, m.steel, x, -18, 0, 2, 9, 14);
      box(plate, m.light, x * 0.86, -22, 0, 4, 1.7, 14);
    }
  }
  for (const path of [lower, upper, back]) for (const i of [2, 4, 7]) clamp('dctWiringStraps', path, i);
  for (const i of [5, 8]) clamp('dctWiringBases', upper, i);
  for (const i of [6, 9]) clamp('dctTies', lower, i);
}
