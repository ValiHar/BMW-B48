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

function vessels(api: ModelTools) {
  const { part, box, m, ring, cyl, bolt } = api;
  const main = item(api, part('mainTank')),
    small = item(api, part('secondaryTank'));
  // 17_1818. Moulded lobes share a horizontal seam beneath the filler.
  // The dark resin, low end pockets and side clip follow photos of 17135A14990.
  for (const [x, y, w, h, d] of [
    [370, 284, 39, 100, 69],
    [398, 288, 40, 124, 83],
    [432, 294, 45, 128, 86],
    [470, 295, 49, 125, 81],
  ]) {
    box(main, m.trim, x, y, 275, w, h, d, 16);
  }
  box(main, m.trim, 455, 351, 275, 67, 61, 65, 17);

  for (const z of [255, 295]) {
    box(main, m.trim, 359, 273, z, 45, 43, 45, 18);
    box(main, m.black, 359, 273, z, 48, 4, 48, 2);
  }
  for (const [x, w, d] of [
    [370, 42, 74],
    [398, 43, 88],
    [432, 48, 91],
    [470, 52, 86],
  ]) {
    box(main, m.black, x, 273, 275, w, 5, d, 2);
    box(main, m.trimEdge, x, 273, 275, w + 1, 1.5, d + 1);
  }
  ring(main, m.trimEdge, 343, 333, 275, 9, 7, 5, 'y', 14);
  box(main, m.trim, 351, 306, 275, 4, 58, 14, 1);

  for (const z of [258, 266, 283, 291]) {
    box(main, m.trim, 350, 302, z, 6, 51, 3, 1);
  }
  for (const x of [414, 450]) box(main, m.black, x, 274, 318, 3, 32, 5);
  ring(main, m.black, 346, 287, 290, 8, 5, 19, 'x', 16);
  cyl(main, m.dark, 341, 287, 290, 9, 5, 'x', 16);
  ring(main, m.black, 386, 231, 275, 10, 7, 33, 'y', 16);
  ring(item(api, part('tankGrommet')), m.rubber, 398, 220, 311, 10, 4, 9, 'y', 16);
  box(main, m.black, 398, 228, 311, 16, 12, 14, 2);

  for (const x of [393, 427]) {
    box(small, m.trim, x, 280, 122, 46, 116, 76, 14);
  }
  box(small, m.black, 410, 291, 122, 86, 5, 81, 2);
  for (let y = 249; y <= 285; y += 6) box(small, m.black, 410, y, 122, 83, 2, 79, 1);
  for (const x of [395, 425]) box(small, m.trim, x, 270, 162, 3, 46, 3);
  ring(small, m.black, 358, 311, 133, 9, 6, 26, 'x', 16);
  ring(small, m.black, 410, 215, 122, 10, 7, 22, 'y', 16);
  for (const [tank, x, y, z] of [
    [main, 455, 380, 275],
    [small, 399, 337, 122],
  ] as const) {
    ring(tank, m.black, x, y + 7, z, 18, 14, 18, 'y', 20);
    for (const level of [4, 7, 10]) ring(tank, m.trimEdge, x, y + level, z, 19, 17.8, 1.5, 'y', 18);
    const cap = item(api, part('reservoirCaps'));
    cyl(cap, m.black, x, y + 19, z, 22, 17, 'y', 24, 23);
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3;
      box(cap, m.trim, x + 22 * Math.sin(a), y + 18, z + 22 * Math.cos(a), 8, 14, 4, 1.5).rotation.y = a;
    }
    cyl(cap, m.trim, x, y + 28, z, 17, 1.5, 'y', 20);
    cyl(cap, m.paper, x - 6, y + 29, z, 6, 1, 'y', 3);
    cyl(cap, m.trim, x - 6, y + 29.55, z, 3.8, 0.3, 'y', 3);
    for (const d of [4, 9]) box(cap, m.paper, x + d, y + 29, z, 4, 1, 7);
  }
  for (const [tank, x, y, z, dx] of [
    [main, 510, 308, 275, -12],
    [small, 354, 293, 97, 11],
    [small, 465, 293, 97, -11],
  ] as const) {
    box(tank, m.black, x + dx, y, z, 30, 7, 13, 2);
    ring(tank, m.black, x, y, z, 9, 3.2, 8, 'y', 16);
    const fixing = item(api, part('tankBolts'));
    cyl(fixing, m.steel, x, y - 6, z, 3, 20, 'y', 12);
    bolt(fixing, x, y + 6.4, z, 'y', 5.8);
  }
  box(small, m.black, 451, 280, 149, 30, 6, 13, 2);
  ring(small, m.black, 466, 280, 149, 9, 4, 7, 'y', 16);
  const latch = item(api, part('tankLatch'));
  cyl(latch, m.rubber, 466, 275, 149, 8, 4, 'y', 14);
  cyl(latch, m.black, 466, 282, 149, 4, 12, 'y', 14, 5.5);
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
