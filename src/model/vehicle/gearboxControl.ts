import { gearboxPorts } from './interfaces.ts';
import type { Point3 } from '../types.ts';
import type { GearboxTools } from './transmission.ts';
import type { Point2 } from '../types.ts';
import { actuatorSeats, actuatorConnector, gearboxSockets } from './gearboxInterfaces.ts';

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
  for (const [i, [x, y, z]] of [gearboxPorts.dcLeft, gearboxPorts.dcRight].entries()) {
    const plug = sub(inv, x, y - 38, z);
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
  const visor = poly(
    [
      [548, -111],
      [580, -111],
      [580, 9],
      [548, 9],
    ],
    2,
  );
  for (const y of [-8, -47, -86]) hole(visor, 559, y, 8, 8, 16);
  face(cap, m.black, visor, 171, 6, 0.5);
  for (const y of [-67, -28]) box(cap, m.trimEdge, 565, y, 176, 28, 5, 4);
  for (const y of [-103, 1]) screw(cap, [580, y, 142], [1, 0, 0], 5, 23);
}

// Five electric actuators in 28_0102. Local +Z points away from the
// casting, with an O-ring and a pair of opposed mounting ears per kit.
function actuators({ part, m, sub, ring, cyl, box, poly, face, hole, screw }: GearboxTools) {
  for (const [i, [id, x, y, z, theta]] of actuatorSeats.entries()) {
    const motor = sub(part(id), x, y, z, theta);
    sub(motor, -22, 7, 28).name = 'socket:dct-actuator-' + i;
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
      [378, 166, 151],
      [346, 165, 150],
      [320, 173, 141],
      [311, 180, 119],
      [307, 180, 111],
      gearboxPorts.cold,
    ],
    9,
  );
  pipe(
    outlet,
    m.black,
    [
      [510, 126, 148],
      [510, 154, 148],
      [537, 153, 148],
      [560, 153, 138],
      [569, 149, 138],
      gearboxPorts.coolant,
    ],
    10,
  );
  for (const [g, x, y, z] of [
    [inlet, 390, 138, 150],
    [outlet, 510, 133, 148],
    [outlet, gearboxPorts.coolant[0], gearboxPorts.coolant[1] + 8, gearboxPorts.coolant[2]],
  ] as const) {
    ring(g, m.dark, x, y, z, 14, 9, 16, 'y', 16);
    ring(g, m.steel, x, y + 6, z, 15, 12, 4, 'y', 16);
  }
  ring(inlet, m.dark, 310, 180, 111, 12, 8, 19, 'x', 14);
  ring(inlet, m.steel, 316, 180, 111, 13, 10, 4, 'x', 14);
  const port = part('dctCoolPort');
  pipe(port, m.dark, [[299, 155, -9], [299, 173, -9], [301, 188, -23], gearboxPorts.back], 10);
  ring(port, m.steel, 299, 158, -9, 14, 9, 19, 'y', 16);
  for (const d of [4, 11, 18])
    ring(
      port,
      m.dark,
      gearboxPorts.back[0],
      gearboxPorts.back[1],
      gearboxPorts.back[2] + d,
      12,
      9,
      4,
      'z',
      16,
    );
  ring(port, m.al, 299, 168, -9, 14, 10, 5, 'y', 18);
  box(port, m.dark, 314, 162, -9, 17, 11, 15, 2);
  bolt(port, 318, 168, -9, 'y', 4);
  // Raised beads and clasp ears at the two coolant quick couplings.
  for (const [g, x, y, z] of [
    [inlet, 390, 138, 150],
    [outlet, 510, 133, 148],
  ] as const) {
    for (const sign of [-1, 1]) box(g, m.steel, x + sign * 13, y + 1, z, 3, 12, 9);
    ring(g, m.trimEdge, x, y - 7, z, 15.5, 9, 3, 'y', 18);
  }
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
    [559, -8, 167],
    [559, -8, 188],
    [582, -16, 191],
    [595, -54, 186],
    [591, -116, 169],
    [529, -136, 145],
    [459, -139, 144],
    [407, -137, 151],
    [386, -102, 160],
    [354, -96, 158],
    [327, -88, 172],
    actuatorConnector(2, 42),
    actuatorConnector(2),
  ];
  const upper: Point3[] = [
    [559, -47, 167],
    [559, -47, 194],
    [599, -45, 196],
    [591, 38, 119],
    [558, 114, 105],
    [543, 140, 70],
    [497, 159, 47],
    [455, 159, 40],
    [392, 158, 39],
    [368, 155, -57],
    actuatorConnector(0, 42),
    actuatorConnector(0),
  ];
  const back: Point3[] = [
    lower[4],
    [557, -126, 114],
    [558, -117, 18],
    [554, -112, -48],
    [556, -74, -118],
    [550, -22, -161],
    [510, 10, -159],
    [482, 27, -158],
    [457, 73, -149],
    [427, 98, -129],
    actuatorConnector(0, 42),
  ];
  for (const route of [lower, upper, back]) pipe(harness, m.rubber, route, 5);
  // The keyed sockets share their mating planes with the engine lead.
  // Leave the first three millimetres hollow for its six blade contacts.
  const plugs = Object.values(gearboxSockets);
  const exits: Point3[] = [];
  for (const [i, [x, y, z]] of plugs.entries()) {
    const jack = sub(harness, x, y, z);
    jack.name = 'socket:dct-harness-' + i;
    box(jack, m.black, 13, 0, 0, 18, 26, 19, 2);
    for (const side of [-1, 1]) {
      box(jack, m.dark, 3, side * 13, 0, 6, 3, 21, 1);
      box(jack, m.dark, 3, 0, side * 9.5, 6, 25, 3, 1);
    }
    for (const dy of [-7, 0, 7])
      for (const dz of [-4, 4]) {
        box(jack, m.void, 3.8, dy, dz, 1, 4, 4);
        box(jack, m.brass, 3.3, dy, dz, 0.7, 2, 2);
      }
    box(jack, m.dark, 7, 14, 0, 13, 4, 8, 1);
    for (const dx of [22, 26, 30]) cyl(jack, m.rubber, dx, 0, 0, dx === 26 ? 6 : 7, 4, 'x', 14);
    exits.push([x + 32, y, z]);
  }
  const [rearSocket, frontSocket, topSocket] = exits;
  for (const path of [
    [rearSocket, [404, 84, -155], [441, 82, -157], back[8]],
    [frontSocket, [359, 54, 187], [361, 13, 187], [410, 13, 187], [519, 13, 184], [546, 5, 184], lower[1]],
    [topSocket, [320, 185, 15], [335, 165, 19], [374, 164, 23], upper[8]],
    [[474, -156, -40], [483, -162, -14], [519, -156, 2], [551, -139, -6], back[3]],
    [[334, -153, 110], [337, -161, 130], [391, -148, 151], lower[7]],
    [[399, -143, 94], [403, -158, 111], lower[7]],
    [actuatorConnector(1), actuatorConnector(1, 43), lower[6]],
    [actuatorConnector(4), actuatorConnector(4, 43), lower[5]],
    [actuatorConnector(3), actuatorConnector(3, 43), lower[9]],
  ] as Point3[][])
    pipe(harness, m.black, path, 3.8);
  for (let i = 0; i < actuatorSeats.length; i++) {
    const plug = sub(harness, ...actuatorConnector(i), actuatorSeats[i][4]);
    plug.name = 'plug:dct-actuator-' + i;
    box(plug, m.black, 0, 0, 4, 14, 17, 8, 1.5);
    ring(plug, m.dark, 0, 0, 8, 6, 3, 5, 'z', 12);
  }
  for (const point of [[474, -156, -40], [334, -153, 110], [399, -143, 94], back[6], back[8]] as Point3[])
    box(harness, m.black, ...point, 14, 13, 13, 2);
  for (const y of [-8, -47, -86]) {
    box(harness, m.black, 559, y, 167, 16, 24, 7, 1);
    box(harness, m.dark, 568, y, 167, 5, 14, 6, 1);
  }
  pipe(
    harness,
    m.rubber,
    [[559, -86, 167], [559, -86, 179], [559, -86, 188], [569, -86, 195], [581, -84, 191], lower[3]],
    4,
  );
  const [bx, by, bz] = gearboxSockets.back;
  const anchor = sub(part('dctWiringBracket'), bx, by, bz);
  box(anchor, m.steel, 0, -15, 0, 41, 3, 29, 1);
  box(anchor, m.dark, -4, 0, 11, 7, 27, 4);
  box(anchor, m.black, -4, 10, 6, 9, 6, 12);
  ring(anchor, m.steel, 17, -16, 11, 7, 3, 4, 'y', 14);
  box(anchor, m.steel, 15, -18, 24, 9, 4, 31, 1);
  box(anchor, m.steel, 15, -24, 36, 9, 16, 4, 1);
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
  for (const path of [lower, upper, back])
    for (const i of path === back ? [2, 4, 7] : path === lower ? [2, 5, 8] : [3, 5, 8])
      clamp('dctWiringStraps', path, i);
  for (const i of [6, 9]) clamp('dctWiringBases', upper, i);
  for (const i of [7, 10]) clamp('dctTies', lower, i);
}
