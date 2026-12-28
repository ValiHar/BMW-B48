import type { Group } from 'three';
import { gearboxPorts } from '../vehicle/interfaces.ts';
import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';

// One child per physical item when a catalogue position has quantity > 1.
function item({ T }: ModelTools, parent: Group) {
  const instance = new T.Group();
  parent.add(instance);
  return instance;
}

// 17_1944. The drawing shows one cooler and guard. The parts list specifies
// two of each. Repeat the end tanks and reverse their inboard connections.
function sideCoolers(api: ModelTools) {
  const { part, m, box, cyl, ring, screw, pipe } = api;
  for (const sign of [-1, 1]) {
    const core = item(api, part('remoteRadiators'));
    const guard = item(api, part('remoteGuards'));
    const x = sign * 522,
      inner = sign * 452;
    box(core, m.dark, x, 125, 500, 128, 194, 26);
    for (let y = 32; y <= 218; y += 5) box(core, m.steel, x, y, 500, 130, 1.4, 28);
    for (let dx = -60; dx <= 60; dx += 5) box(core, m.steel, x + dx, 125, 500, 0.75, 193, 27);
    for (const y of [26, 224]) box(core, m.al, x, y, 500, 144, 4, 30);
    for (const end of [inner, sign * 592]) {
      box(core, m.black, end, 125, 500, 18, 206, 34, 7);
      box(core, m.steel, end, 125, 500, 20, 187, 27, 3);
      cyl(core, m.trim, end, 18, 500, 6, 14, 'y', 12);
      for (const y of [31, 214]) box(core, m.dark, end, y, 500, 20, 5, 35);
    }
    for (const y of [39, 206]) {
      ring(core, m.black, inner, y, 480, 10, 7, 23, 'z', 16);
      cyl(core, m.steel, inner, y, 471, 11, 5, 'z', 16);
    }
    box(core, m.black, inner, 225, 500, 17, 15, 37, 3);
    screw(part('remoteScrews'), [inner, 225, 518.5], [0, 0, 1], 6, 45);

    // Open lattice on the air inlet face, with two pairs of retainer tabs.
    for (const d of [-69, -23, 23, 69]) box(guard, m.trim, x + d, 125, 520, 4, 196, 6);
    for (let y = 28; y <= 220; y += 8) box(guard, m.black, x, y, 522, 140, 2, 3);
    for (const dx of [-69, 69]) for (const y of [31, 214]) box(guard, m.trim, x + dx, y, 516, 8, 7, 12);
  }

  const supply = item(api, part('remoteSupply')),
    hose = item(api, part('remoteHose'));
  // Keep the cross pipes at different heights from the two low-temperature
  // hoses which enter through the gap between the right core and the fan.
  for (const [upper, y] of [
    [true, 206],
    [false, 39],
  ] as const) {
    const line = upper ? supply : item(api, part('remoteReturn'));
    const grips = part(upper ? 'remoteSupports' : 'remoteClips');
    const z = upper ? 410 : 396;
    cyl(line, m.dark, 0, y, z, 8, 554, 'x', 16);
    for (const sign of [-1, 1]) {
      const x = sign * 452;
      pipe(
        line,
        m.rubber,
        [
          [sign * 270, y, z],
          [sign * 298, y, z],
          [sign * 325, y, z + 10],
          [sign * 371, y, z + 11],
          [sign * 425, y, z + 11],
          [x, y, z + 27],
          [x, y, 469],
        ],
        8,
      );
      cyl(line, m.steel, sign * 276, y, z, 9, 10, 'x', 16);
      for (const d of [457, 465]) cyl(line, m.trim, x, y, d, 11, 6, 'z', 16);
    }
    for (const x of [-225, 0, 225]) {
      const grip = item(api, grips);
      ring(grip, m.trim, x, y, z, 10, 8, 10, 'x', 14);
      box(grip, m.black, x, y, z + 11, 11, 5, 6);
      if (upper) cyl(grip, m.trim, x, y, z + 17, 3.8, 9, 'z', 10);
      else ring(grip, m.trim, x, y, z + 19, 6, 4, 10, 'x', 12);
    }
  }

  pipe(
    supply,
    m.rubber,
    [
      [-363, 206, 421],
      [-363, 220, 449],
      [-360, 242, 484],
      [-349, 242, 520],
      [-324, 242, 535],
    ],
    8,
  );
  pipe(
    hose,
    m.rubber,
    [
      [363, 39, 407],
      [363, 39, 436],
      [365, 49, 460],
      [361, 49, 518],
      [324, 49, 535],
    ],
    8,
  );
  for (const [g, x, y, z, endX, endY] of [
    [supply, -363, 206, 421, -328, 242],
    [hose, 363, 39, 407, 328, 49],
  ] as const) {
    cyl(g, m.black, x, y, z, 11, 24, 'x', 16);
    cyl(g, m.black, endX, endY, 535, 12, 22, 'x', 16);
  }
  const clamp = item(api, part('remoteClamp'));
  ring(clamp, m.black, -316, 206, 416, 10, 8, 12, 'x', 16).rotation.y = 0.38;
  box(clamp, m.trim, -316, 195, 416, 12, 5, 9);
}

// Split faces shared with the three hoses. Positions are estimates from
// the installed view, in the same frame as the airbox and longitudinal rail.
export const tankPorts = {
  main: [616, 364, 214],
  bottom: [532, 309, 90],
  bleed: [529, 366, 91],
} satisfies Record<string, Point3>;

function pressureCap(api: ModelTools, tank: Group, x: number, y: number, z: number) {
  const { part, box, m, ring, cyl } = api;
  ring(tank, m.black, x, y - 32, z, 25, 20, 24);
  for (const d of [29, 33, 37]) ring(tank, m.trimEdge, x, y - d, z, 26, 24, 1.6);
  const cap = item(api, part('reservoirCaps'));
  cap.position.set(x, y, z);
  cyl(cap, m.black, 0, -13, 0, 29, 22, 'y', 36, 31);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    box(cap, m.trim, 30 * Math.sin(a), -12, 30 * Math.cos(a), 16, 21, 10, 4).rotation.y = a;
  }
  cyl(cap, m.trim, 0, -1.5, 0, 26, 3);
  ring(cap, m.black, 0, 0, 0, 24, 22.5, 1.5);
  // Raised warning, prohibition, steam and handbook marks on the flat insert.
  cyl(cap, m.paper, -9, 0.5, -8, 8, 1, 'y', 3).rotation.y = Math.PI;
  box(cap, m.black, -9, 1.1, -9, 1.6, 0.4, 4);
  cyl(cap, m.black, -9, 1.1, -5.5, 0.9, 0.4);
  ring(cap, m.white, -9, 0.5, 9, 6.6, 5.2, 1);
  box(cap, m.white, -9, 0.5, 9, 13, 1, 1.4).rotation.y = 0.76;
  for (const dx of [5, 9, 13]) box(cap, m.white, dx, 0.5, -9, 1.5, 1, 6).rotation.y = -0.25;
  box(cap, m.white, 9, 0.5, -4, 13, 1, 1.5);
  for (const dx of [6, 12]) box(cap, m.white, dx, 0.5, 9, 5, 1, 9).rotation.y = (dx - 9) * 0.04;
}

function vessels(api: ModelTools) {
  const { part, box, m, ring, cyl, bolt } = api;
  const main = item(api, part('mainTank')),
    small = item(api, part('secondaryTank'));
  // 17_1818. The broad tank wraps around the front of the smaller rear
  // vessel. Each moulded lobe carries the same horizontal weld flange.
  for (const [tank, x, z, w, d, top] of [
    [main, 576, 142, 54, 93, 388],
    [main, 615, 137, 62, 114, 410],
    [main, 652, 124, 56, 126, 410],
    [main, 677, 99, 47, 105, 395],
    [small, 527, 1, 57, 104, 406],
    [small, 548, 11, 57, 114, 404],
  ] as const) {
    const base = tank === small ? 303 : 277;
    box(tank, m.trim, x, (top + base) / 2, z, w, top - base, d, 19);
    box(tank, m.black, x, 322, z, w + 5, 5, d + 5, 2);
    box(tank, m.trimEdge, x, 322, z, w + 6, 1.5, d + 6);
    for (const dx of [-8, 8]) box(tank, m.black, x + dx, 327, z + d / 2, 3, 44, 4, 1);
  }
  box(small, m.trim, 550, 309, 41, 52, 54, 54, 14);
  box(small, m.trim, 527, 315, 47, 38, 42, 38, 12);
  for (const y of [291, 297, 303, 309, 315]) box(small, m.black, 550, y, 41, 54, 2, 56, 1);
  cyl(main, m.trim, 627, 406, 145, 36, 13);
  cyl(small, m.trim, 525, 402, 0, 33, 12);
  ring(main, m.black, 667, 409, 83, 12, 9, 3);
  pressureCap(api, main, 627, 451, 145);
  pressureCap(api, small, 525, 447, 0);

  const {
    main: [x, y, z],
    bleed,
    bottom,
  } = tankPorts;
  ring(main, m.black, x, y, z - 15, 12, 8, 30, 'z');
  ring(main, m.trimEdge, x, y, z - 4, 13, 10, 3, 'z');
  ring(small, m.black, bleed[0], bleed[1], bleed[2] - 22, 9, 6, 44, 'z');
  ring(small, m.black, bottom[0], bottom[1], bottom[2] - 16, 11, 7, 32, 'z');
  ring(item(api, part('tankGrommet')), m.rubber, 614, 257, 158, 10, 4, 12);
  box(main, m.black, 614, 274, 158, 17, 22, 16, 2);

  // The two rear stand-offs bear on the raised bridge rib, the front
  // fixing sits on the rail return, and the rubber foot sits on its shelf.
  for (const [tank, x, z, dx, seat] of [
    [main, 622, 69, -15, 261],
    [small, 611, -7, -20, 246.5],
    [small, 611, 39, -20, 246.5],
  ] as const) {
    box(tank, m.black, x + dx, 288, z, 2 * Math.abs(dx), 7, 13, 2);
    box(tank, m.black, x + dx * 2, 305, z, 10, 40, 13, 2);
    ring(tank, m.black, x, 288, z, 9, 3.2, 8);
    ring(tank, m.black, x, (285 + seat) / 2, z, 7, 3.2, 285 - seat);
    const fixing = item(api, part('tankBolts'));
    cyl(fixing, m.steel, x, 276, z, 3, 32, 'y', 12);
    bolt(fixing, x, 294.4, z, 'y', 5.8);
  }
  box(small, m.black, 557, 321, 76, 15, 6, 26, 2);
  ring(small, m.black, 557, 321, 89, 9, 4, 7);
  const latch = item(api, part('tankLatch'));
  cyl(latch, m.rubber, 557, 316, 89, 8, 4, 'y', 14);
  cyl(latch, m.black, 557, 323, 89, 4, 12, 'y', 14, 5.5);
}

function auxiliaryPump(api: ModelTools) {
  const { part, box, cyl, ring, pipe, m } = api;
  const pump = item(api, part('heaterPump')),
    holder = item(api, part('heaterHolder')),
    bracket = item(api, part('heaterBracket'));
  // 17_1823:03, with its own two-piece mounting. The other pump (01)
  // belongs to the low-temperature circuit and has a different bracket.
  cyl(pump, m.black, 238, 116, 328, 24, 62, 'x', 24);
  cyl(pump, m.dark, 210, 116, 328, 26, 17, 'x', 24);
  cyl(pump, m.black, 200, 116, 328, 19, 8, 'x', 20, 13);
  for (const x of [204, 220, 261]) cyl(pump, m.trim, x, 116, 328, 27, 3, 'x', 24);
  ring(pump, m.black, 191, 116, 328, 10, 7, 16, 'x', 16);
  ring(pump, m.black, 210, 116, 301, 10, 7, 18, 'z', 16);
  box(pump, m.black, 258, 132, 348, 18, 17, 24, 3);
  box(pump, m.void, 258, 132, 360, 13, 11, 1);
  api.socket('heaterPump', pump, 258, 132, 361);
  for (const x of [254, 258, 262]) box(pump, m.steel, x, 132, 360, 1, 6, 2);
  ring(holder, m.rubber, 239, 116, 328, 29, 24, 27, 'x', 24);
  box(holder, m.trim, 239, 89, 328, 30, 14, 58, 3);
  box(bracket, m.steel, 251, 80, 328, 85, 4, 63, 2);
  box(bracket, m.steel, 291, 65, 328, 4, 31, 63, 2);
  for (const side of [-1, 1]) {
    const z = 328 + side * 22;
    cyl(holder, m.steel, 239, 79, z, 3, 16, 'y', 12);
    cyl(bracket, m.steel, 287, 62, z, 3, 16, 'x', 12);
    for (const [axis, x, y] of [
      ['x', 285, 62],
      ['y', 239, 75],
    ] as const) {
      const nut = item(api, part('heaterNuts'));
      cyl(nut, m.light, x, y, z, 6, 5, axis, 6);
      cyl(nut, m.steel, x + (axis === 'x' ? 3 : 0), y + (axis === 'y' ? 3 : 0), z, 7, 1, axis, 16);
    }
  }

  const line = item(api, part('gearboxCoolant'));
  const route: Point3[] = [
    [245, 192, 226],
    [252, 215, 244],
    [267, 255, 255],
    [291, 273, 236],
    [315, 271, 197],
    [302, 261, 151],
    [297, 250, 101],
    [297, 220, 75],
    [283, 190, 57],
    [265, 184, 16],
    [261, 185, -51],
    [277, 188, -85],
    [301, 194, -93],
    [301, 188, -72],
    gearboxPorts.back,
  ];
  pipe(line, m.rubber, route, 8.5);
  // The sleeve crosses the exact joint with the heater pump hose.
  const [x, y, z] = route[0];
  const sleeve = item(api, line);
  sleeve.position.set(x, y, z);
  sleeve.quaternion.setFromUnitVectors(
    new api.T.Vector3(0, 1, 0),
    new api.T.Vector3(18, 47, -21).normalize(),
  );
  cyl(sleeve, m.trim, 0, 0, 0, 12, 20, 'y', 16);
  cyl(sleeve, m.steel, 0, 0, 0, 13, 4, 'y', 16);
  const [px, py, pz] = gearboxPorts.back;
  cyl(line, m.trim, px, py, pz - 9, 12, 18, 'z', 16);
  cyl(line, m.steel, px, py, pz - 13, 13, 4, 'z', 16);
}

export function reservoir(api: ModelTools) {
  sideCoolers(api);
  vessels(api);
  auxiliaryPump(api);
}
