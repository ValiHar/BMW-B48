import type { ModelTools } from '../model.ts';
import type { Point2, Point3 } from '../types.ts';
import { hardware, radial } from './rearHardware.ts';

// Rear axle references use a single local origin at the axle centre,
// with positive Z pointing towards the front coupling.
function rearPoint(x = 0, y = 0, z = 0): Point3 {
  return [100 + x, -57 + y, -2855 + z];
}
const mounts: Point2[] = [
  [-111, 37],
  [0, 85],
  [111, 37],
];
export function rearAxle(api: ModelTools, inputZ: number) {
  differential(api);
  coupling(api, inputZ + 2855);
  crossmember(api);
}

function differential(api: ModelTools) {
  const { m, poly, hole, across, box, ring, cyl, pipe, bolt } = api;
  const { item, fastener } = hardware(api);
  const diff = item('rearDiff', rearPoint());
  // Bell-shaped casting with twin output necks and a bolted split line.
  const wall = poly(
    [
      [-96, 36],
      [-69, 78],
      [-25, 89],
      [28, 80],
      [72, 57],
      [94, 45],
      [100, -53],
      [49, -63],
      [16, -80],
      [-40, -80],
      [-89, -48],
    ],
    17,
  );
  hole(wall, 0, 0, 28, 28, 26);
  across(diff, m.al, wall, -8, 97, 2);
  across(diff, m.milled, wall, 42, 7);
  for (const { x: z, y } of radial(10, 78, 0.18)) {
    ring(diff, m.al, 33, y, z, 10, 4, 36, 'x', 12);
    bolt(diff, 52, y, z, 'x', 6);
  }
  for (const s of [-1, 1]) {
    for (const [x, r, ri, length] of [
      [56, 69, 28, 17],
      [72, 59, 28, 16],
      [88, 47, 28, 22],
      [106, 43, 33.6, 22],
    ]) {
      ring(diff, m.al, s * x, 0, 0, r, ri, length, 'x', 22);
    }
    ring(diff, m.milled, s * 115, 0, 0, 44, 33.6, 6, 'x', 24);
    for (const { a, x: z, y } of radial(8, 50)) {
      const rib = box(diff, m.al, 77 * s, y, z, 63, 7, 9, 2);
      rib.rotation.order = 'XYZ';
      rib.rotation.x = -a;
      rib.rotation.y = s * 0.48;
    }
    const seal = item('rearSeals', rearPoint(105 * s));
    ring(seal, m.rubber, 0, 0, 0, 33.5, 22, 10, 'x', 22);
    ring(seal, m.dark, 3 * s, 0, 0, 28, 22, 5, 'x', 22);
    ring(item('rearFitRings', rearPoint(114 * s)), m.steel, 0, 0, 0, 33.5, 25, 7, 'x', 24);
    for (const y of [-44, 38]) {
      box(diff, m.al, 52 * s, y, 34, 11, 8, 121, 3).rotation.y = -s * 0.18;
    }
  }
  // Three extended lugs align with the webs on the rear crossmember.
  for (const [x, y] of mounts) {
    ring(diff, m.al, x, y, -112, 17, 5.4, 64, 'z', 16);
    box(diff, m.al, x * 0.74, y - 10, -85, 18, 16, 85, 3).rotation.y = -x * 0.0056;
    box(diff, m.al, x * 0.65, y + 7, -95, Math.abs(x) * 0.63 + 23, 7, 43, 3);
    fastener('rearMountBolts', rearPoint(x, y, -94), [0, 0, 1], 10, 80);
  }
  ring(diff, m.al, -49, 48, -27, 20, 11.3, 25, 'x', 16);
  const plug = item('rearPlug', rearPoint(-66, 48, -27));
  cyl(plug, m.steel, 0, 0, 0, 14, 9, 'x', 16);
  cyl(plug, m.dark, -4.6, 0, 0, 8, 1, 'x', 6);
  ring(plug, m.rubber, 5, 0, 0, 14, 10, 2, 'x', 18);
  const vent = item('rearBreather', rearPoint(-15, 89, -28));
  cyl(vent, m.black, 0, 0, 0, 7, 20, 'y', 14);
  cyl(vent, m.trim, 0, 10, 0, 12, 10, 'y', 14);
  const hose = item('rearVent', rearPoint());
  pipe(
    hose,
    m.rubber,
    [
      [-20, 62, 162],
      [-20, 82, 162],
      [-29, 95, 137],
      [-49, 106, 108],
      [-57, 109, 66],
      [-64, 123, 53],
    ],
    4.5,
  );
  ring(hose, m.steel, -20, 74, 162, 9, 4, 15, 'y', 12);
  ring(hose, m.black, -64, 122, 53, 10, 4, 16, 'y', 14);
  cyl(hose, m.trim, -64, 132, 53, 14, 7, 'y', 16);
  box(hose, m.dark, -54, 104, 96, 23, 14, 7, 2);
}

function coupling(api: ModelTools, nose: number) {
  const { m, box, cyl, ring, pipe } = api;
  const { item, fastener } = hardware(api);
  const clutch = item('rearClutch', rearPoint());
  // The coupling and side-mounted controller belong to the same part.
  for (const [z, r, d] of [
    [91, 69, 34],
    [125, 63, 40],
    [173, 65, 58],
    [215, 67, 26],
    [242, 56, 30],
    [264, 44, 16],
  ]) {
    cyl(clutch, m.al, 0, 0, z, r, d, 'z', 24);
  }
  for (const { x, y, a } of radial(24, 64)) {
    box(clutch, m.dark, x, y, 124, 3, 5, 30).rotation.z = a;
  }
  for (const z of [101, 149, 206, 226]) ring(clutch, m.milled, 0, 0, z, 68, 61, 5, 'z', 26);
  ring(item('rearClutchSeal', rearPoint(0, 0, 106)), m.rubber, 0, 0, 0, 70, 65, 4, 'z', 28);
  for (const { x, y } of radial(4, 73, Math.PI / 4)) {
    ring(clutch, m.al, x, y, 148, 11, 5.4, 65, 'z', 16);
    fastener('rearClutchBolts', rearPoint(x, y, 180.5), [0, 0, 1], 10, 35);
    box(clutch, m.al, x * 0.93, y * 0.93, 207, 8, 9, 62, 3);
  }
  // Input spider, shaft and central self-locking nut.
  ring(clutch, m.steel, 0, 0, 282, 23, 13.2, 38, 'z', 22);
  for (const { x, y, a } of radial(3, 39, Math.PI / 2)) {
    box(clutch, m.steel, x * 0.49, y * 0.49, 284, 37, 18, 12, 3).rotation.z = a;
    ring(clutch, m.milled, x, y, 284, 11, 6.3, 12, 'z', 14);
  }
  ring(item('rearFlangeNut', rearPoint(0, 0, nose - 7)), m.steel, 0, 0, 0, 21, 13.2, 14, 'z', 6);
  box(clutch, m.dark, -65, -3, 137, 26, 95, 109, 8);
  for (let i = 0; i < 8; i++) box(clutch, m.trim, -80, -38 + i * 10, 138, 7, 4, 95);
  box(clutch, m.black, -81, 35, 142, 8, 18, 43, 2);
  box(clutch, m.void, -86, 35, 142, 4, 13, 35);
  // Side actuator with stepped gear head and a short return lead.
  const actuator = item('rearActuator', rearPoint(-76, -7, 222));
  cyl(actuator, m.dark, 0, 0, 0, 23, 75, 'z', 20);
  for (const [z, r, d] of [
    [-36, 27, 9],
    [33, 27, 15],
    [53, 25, 28],
    [72, 18, 11],
  ]) {
    cyl(actuator, m.steel, 0, 0, z, r, d, 'z', 18);
  }
  box(actuator, m.al, 15, 0, 47, 39, 42, 29, 6);
  box(actuator, m.trim, 0, 28, -19, 26, 14, 25, 2);
  pipe(
    actuator,
    m.rubber,
    [
      [0, 31, -12],
      [4, 53, -21],
      [10, 66, -44],
      [12, 64, -76],
      [-8, 44, -81],
    ],
    4,
  );
  const valve = item('rearValve', rearPoint(30, 18, 256));
  cyl(valve, m.steel, 0, 0, 0, 8, 36, 'z', 14);
  cyl(valve, m.dark, 0, 0, 14, 12, 8, 'z', 6);
  ring(valve, m.light, 0, 0, 20, 7, 4, 6, 'z', 12);

  // Rear mounting eye and transverse through bolt at the front support.
  ring(clutch, m.al, 0, 69, 206, 18, 6.3, 72, 'x', 18);
  fastener('rearFrontBolt', rearPoint(-42, 69, 206), [-1, 0, 0], 12, 95);

  // The separate oil reservoir has a small filler plug and a broad top lip.
  const tank = item('rearTank', rearPoint(74, -6, 183));
  box(tank, m.al, 0, 0, 0, 29, 94, 105, 8);
  box(tank, m.milled, 8, 34, 0, 41, 38, 120, 7);
  for (let i = 0; i < 5; i++) box(tank, m.al, 14, -14, -36 + 18 * i, 9, 64, 5, 2);
  for (const y of [-43, 41])
    for (const z of [-60, 60]) {
      ring(tank, m.al, 2, y, z, 9, 3.2, 24, 'x', 14);
      fastener('rearTankBolts', rearPoint(88, y - 6, 183 + z), [1, 0, 0], 6, 20);
    }
  const plug = item('rearTankPlug', rearPoint(104, 30, 198));
  cyl(plug, m.steel, -8, 0, 0, 4, 17, 'x', 12);
  cyl(plug, m.light, 2, 0, 0, 7, 6, 'x', 6);
  ring(item('rearTankWasher', rearPoint(103, 30, 198)), m.al, 0, 0, 0, 5.75, 4, 1.5, 'x', 16);
}

function crossmember(api: ModelTools) {
  const { m, poly, face, across, box, ring } = api;
  const { item, fastener } = hardware(api);
  const beam = item('rearCrossmember', rearPoint(0, 0, -169));
  // The deep upper flange spans the full width between the two end bushes.
  const web = poly(
    [
      [-375, 74],
      [-215, 61],
      [-103, 53],
      [0, 64],
      [103, 53],
      [215, 61],
      [375, 74],
      [375, 94],
      [180, 90],
      [0, 111],
      [-180, 90],
      [-375, 94],
    ],
    9,
  );
  for (const [x, y] of mounts) {
    if (!x) api.hole(web, x, y, 6, 6, 14);
  }
  face(beam, m.al, web, -26, 49);
  for (const [x, y] of mounts) {
    ring(beam, m.al, x, y, 0, 16, 5.4, 50, 'z', 14);
    box(beam, m.al, x, y - 19, 0, 36, 6, 51, 2);
  }
  const brace = poly(
    [
      [-27, 29],
      [25, 29],
      [25, 62],
      [-27, 84],
    ],
    3,
  );
  for (const s of [-1, 1]) {
    const x = 387 * s;
    ring(beam, m.al, x, 81, 0, 31, 20, 37, 'y', 20);
    ring(item('rearBushes', rearPoint(x, 81, -169)), m.rubber, 0, 0, 0, 20, 6.6, 48, 'y', 18);
    fastener('rearCarrierBolts', rearPoint(x, 57, -169), [0, -1, 0], 12, 95);
    const weight = item('rearWeights', rearPoint(328 * s, 48, -169));
    ring(weight, m.iron, 0, 0, 0, 18, 4.4, 37, 'y', 18);
    fastener('rearWeightBolts', rearPoint(328 * s, 29, -169), [0, -1, 0], 8, 60);
    for (const u of [34, 88, 133, 187]) across(beam, m.al, brace, s * u, 6);
    box(beam, m.al, 102 * s, 19, 0, 168, 6, 51).rotation.z = s * 0.11;
    box(beam, m.al, 231 * s, 43, 0, 207, 6, 39).rotation.z = s * 0.19;
    box(beam, m.al, 193 * s, 51, 0, 307, 6, 31).rotation.z = s * 0.17;
  }
  const damper = item('rearDamper', rearPoint(0, 40, -217));
  box(damper, m.rubber, 0, 14, 0, 104, 66, 33, 8);
  box(damper, m.dark, 0, -23, 0, 59, 40, 33, 6);
  ring(damper, m.steel, 0, 0, -15, 12, 4.5, 8, 'z', 18);
  fastener('rearDamperBolt', rearPoint(0, 40, -236), [0, 0, -1], 8, 65);
}
