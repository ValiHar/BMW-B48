import type { ModelTools } from '../model.ts';
import type { Point2 } from '../types.ts';
import { ptoLugs } from './gearboxInterfaces.ts';
import { hardware, radial } from './rearHardware.ts';
import { axleDrives } from './rearDrives.ts';
import { rearAxle } from './rearAxle.ts';

export function xdrive(api: ModelTools) {
  transfer(api);
  propShaft(api);
  rearAxle(api, rearInputZ);
  axleDrives(api, true);
  axleDrives(api, false);
}

// Plates 27_0280, 27_0169 and 27_0279. The hollow input drum is coaxial
// with the transmission output. The smaller bevel housing points aft.
function transfer(api: ModelTools) {
  const { m, box, cyl, ring, poly, hole, face, bolt } = api;
  const { item, fastener } = hardware(api);
  const body = item('ptoHousing', [0, -87, -212]);
  for (const [x, r, ri, length] of [
    [96, 48, 33, 18],
    [124, 66, 23, 42],
    [154, 73, 23, 36],
    [178, 75, 23, 12],
    [200, 64, 23, 36],
    [224, 53, 24, 16],
    [242, 50, 33, 19],
    [255, 65, 33, 10],
  ]) {
    ring(body, m.al, x, 0, 0, r, ri, length, 'x', 26);
  }
  for (const x of [115, 178, 211]) ring(body, m.milled, x, 0, 0, x === 178 ? 77 : 67, 57, 4, 'x', 26);
  for (const { a, x: z, y } of radial(8, 67, 0.28)) {
    if (z < -36) continue;
    box(body, m.al, 164, y, z, 82, 9, 10, 2).rotation.x = -a;
    cyl(body, m.al, 180, y, z, 10, 28, 'x', 14);
    bolt(body, 195, y, z, 'x', 6);
  }
  // Short triangular webs brace the bolted flange without closing the holes.
  for (const [index, [y, z]] of ptoLugs.entries()) {
    const short = index === 3;
    const length = short ? 34 : 49;
    ring(body, m.al, 260 - length / 2, y, z, 14, short ? 5.4 : 8, length, 'x', 18);
    const dist = Math.hypot(y, z);
    box(body, m.al, 238, y * 0.63, z * 0.63, 27, dist * 0.49, 7, 1).rotation.x = Math.atan2(z, y);
    fastener(
      short ? 'ptoShortBolt' : 'ptoMountBolts',
      [260 - length, y - 87, z - 212],
      [-1, 0, 0],
      10,
      short ? 45 : 60,
    );
  }
  ring(item('ptoDowel', [260, -13, -212]), m.steel, 0, 0, 0, 7.9, 5.25, 25, 'x', 18);
  for (const [id, x, r, w] of [
    ['ptoInputSeal', 255, 25, 8],
    ['ptoOuterSeal', 94, 22.5, 13],
  ] as const) {
    const seal = item(id, [x, -87, -212]);
    ring(seal, m.rubber, 0, 0, 0, 32.5, r, w, 'x', 24);
    ring(seal, m.dark, x > 200 ? 4 : -6, 0, 0, 30, r + 1, 2, 'x', 24);
  }
  const shaft = item('ptoShaft', [0, -87, -212]);
  ring(shaft, m.steel, -4, 0, 0, 18, 14, 390, 'x', 22);
  // Step the intermediate shaft through the 50 mm PTO seal, the
  // concentric DCT sleeve and the transmission-side 34 mm seal.
  ring(shaft, m.steel, 211, 0, 0, 18, 14, 40, 'x', 22);
  ring(shaft, m.light, 236, 0, 0, 22.5, 14, 12, 'x', 20);
  ring(shaft, m.steel, 253.5, 0, 0, 25, 14, 23, 'x', 24);
  ring(shaft, m.light, 275, 0, 0, 17, 14, 20, 'x', 22);
  for (const x of [214, 222, 230]) ring(shaft, m.dark, x, 0, 0, 19, 17.8, 2, 'x', 18);
  ring(shaft, m.al, -153, 0, 0, 33, 18, 57, 'x', 22);
  ring(shaft, m.dark, -185, 0, 0, 29, 18, 10, 'x', 22);
  ring(shaft, m.milled, 94, 0, 0, 22.5, 17, 28, 'x', 20);
  for (const { a, x: z, y } of radial(3, 43, 0.4)) {
    ring(shaft, m.al, -141, y, z, 10, 4.35, 22, 'x', 16);
    box(shaft, m.al, -147, y * 0.75, z * 0.75, 18, 11, 15, 2).rotation.x = -a;
    fastener('ptoCarrierBolts', [-152, y - 87, z - 212], [-1, 0, 0], 8, 35);
  }
  // Raised bosses follow the two oil plugs. Keep their hex recesses
  // exposed on opposite faces of the casing.
  for (const y of [-1, 1]) {
    const plug = item('ptoPlugs', [151, -87 + y * 76, -212]);
    ring(body, m.al, 151, y * 70, 0, 15, 10, 12, 'y', 18);
    cyl(plug, m.steel, 0, 0, 0, 11, 7, 'y', 18);
    for (const delta of [5, 8, 11]) ring(plug, m.steel, 0, -y * delta, 0, 10, 8, 2, 'y', 14);
    cyl(plug, m.dark, 0, y * 3.6, 0, 6, 0.5, 'y', 6);
  }
  cyl(body, m.al, 110, 24, -76, 45, 104, 'z', 24, 51);
  for (const { x, y } of radial(6, 47)) {
    cyl(body, m.al, 107 + x, 26 + y, -82, 6, 107, 'z', 10);
  }
  for (const z of [-129, -109, -68]) ring(body, m.milled, 105, 27, z, 53, 42, 6, 'z', 22);
  ring(body, m.al, 100, 30, -136, 48, 23, 18, 'z', 24);
  const kit = item('ptoOutputKit', [100, -57, -356]);
  ring(kit, m.rubber, 0, 0, 0, 36, 22, 10, 'z', 24);
  ring(kit, m.steel, 0, 0, -4, 32, 28, 2, 'z', 24);

  // A rolled heat shield follows the upper arc of the pinion housing.
  const shield = item('ptoShield', [100, -57, -351]);
  const shape: Point2[] = [];
  for (const [r, s] of [
    [64, 1],
    [61, -1],
  ]) {
    for (let i = -8; i <= 8; i++) shape.push([r * Math.sin(s * i * 0.14), r * Math.cos(s * i * 0.14)]);
  }
  face(shield, m.milled, poly(shape), 0, 79);
  for (const s of [-1, 1]) {
    ring(shield, m.al, 65 * s, 26, 10, 9, 3.3, 9, 'z', 14);
    box(shield, m.milled, 60 * s, 29, 40, 9, 5, 77);
    ring(body, m.al, 100 + s * 65, 56, -116, 8, 3.3, 17, 'z', 14);
    box(body, m.al, 100 + s * 55, 54, -111, 23, 6, 9, 2);
    for (const a of [0.28, 0.78]) {
      box(shield, m.light, s * 63 * Math.sin(a), 63 * Math.cos(a), 41, 5, 7, 60, 2).rotation.z = -s * a;
    }
    fastener('ptoShieldBolts', [100 + 65 * s, -31, -345.5], [0, 0, -1], 6, 16);
  }
  // Through bores for the three ASA screws on the PTO flange.
  const flange = poly(
    [
      [-13, 53],
      [13, 53],
      [46, -17],
      [45, -31],
      [29, -42],
      [17, -31],
      [0, -23],
      [-17, -31],
      [-29, -42],
      [-45, -31],
      [-46, -17],
    ],
    10,
  );
  for (const { x, y } of radial(3, 39, Math.PI / 2)) hole(flange, x, y, 6.3, 6.3, 12);
  hole(flange, 0, 0, 14.4, 14.4, 18);
  ring(body, m.steel, 100, 30, -157, 19, 14.4, 14, 'z', 18);
  const adapter = item('propRepair', [100, -57, -373]);
  face(body, m.al, flange, -164, 14).position.set(100, 30, -164);
  ring(adapter, m.rubber, 0, 0, 8, 24, 14, 9, 'z', 22);
  ring(adapter, m.dark, 0, 0, 13, 28, 20, 3, 'z', 22);
}

// Catalogue length of the complete propeller shaft between the front
// coupling face and rear stub. The bearing position is estimated.
const frontZ = -376;
const rearInputZ = frontZ - 2169.7;
function propShaft(api: ModelTools) {
  const { m, box, cyl, ring, poly, hole, face } = api;
  const { item, fastener } = hardware(api);
  const tube = item('propTube', [100, -57, 0]);
  const disc = item('propDisc', [100, -57, frontZ]);
  const joint = poly(radial(30, 55).map(({ x, y }) => [x, y]));
  hole(joint, 0, 0, 19, 19, 22);
  for (const { x, y } of radial(6, 39, Math.PI / 2)) {
    hole(joint, x, y, 9, 9, 14);
    ring(disc, m.steel, x, y, -14, 9.3, 6.3, 29, 'z', 14);
  }
  face(disc, m.rubber, joint, -28, 28);
  for (const { x, y } of radial(3, 39, Math.PI / 2)) {
    fastener('propAsaBolts', [100 + x, -57 + y, frontZ - 28.5], [0, 0, -1], 12, 47);
    fastener('propDiscBolts', [100 - x, -57 - y, frontZ + 0.5], [0, 0, 1], 12, 58);
    const nut = item('propNuts', [100 - x, -57 - y, frontZ - 49]);
    ring(nut, m.steel, 0, 0, 0, 10.5, 6.1, 11, 'z', 6);
    ring(tube, m.al, -x, -y, frontZ - 36, 12, 6.4, 15, 'z', 16);
    box(tube, m.al, -x * 0.57, -y * 0.57, frontZ - 36, 19, 19, 14, 3).rotation.z = Math.atan2(y, x);
  }
  ring(item('propSleeve', [100, -57, frontZ - 19]), m.dark, 0, 0, 0, 15, 10, 36, 'z', 20);
  const bearingZ = -1638;
  function segment(z1: number, z2: number, r: number, light = false) {
    cyl(tube, light ? m.steel : m.dark, 0, 0, (z1 + z2) / 2, r, Math.abs(z2 - z1), 'z', 20);
  }
  segment(frontZ, frontZ - 38, 9.8, true);
  segment(frontZ - 38, -459, 21, true);
  segment(-459, -536, 26);
  segment(-536, bearingZ + 96, 31);
  segment(bearingZ + 96, bearingZ + 24, 22, true);
  segment(bearingZ + 24, bearingZ - 41, 15, true);
  segment(bearingZ - 41, bearingZ - 43, 12.56, true);
  segment(bearingZ - 43, bearingZ - 84, 15, true);
  segment(bearingZ - 84, -2297, 29);
  segment(-2297, -2455, 26, true);
  segment(-2455, -2516, 23);
  segment(-2516, rearInputZ, 13, true);
  // Three arms on the rear joint meet the clutch input flange. Both
  // use the same stud circle. The flexible disc remains at the PTO end.
  const rearFace = rearInputZ - 19.3;
  ring(tube, m.dark, 0, 0, rearInputZ, 55, 26, 38.6, 'z', 28);
  ring(tube, m.steel, 0, 0, rearInputZ + 16, 49, 12.8, 7, 'z', 24);
  ring(tube, m.milled, 0, 0, rearInputZ - 13, 56, 52, 5, 'z', 22);
  for (const { x, y, a } of radial(3, 39, Math.PI / 2)) {
    box(tube, m.steel, x * 0.8, y * 0.8, rearFace + 14, 36, 17, 27, 3).rotation.z = a;
    cyl(tube, m.steel, x, y, rearFace + 11, 5.8, 43, 'z', 12);
    cyl(tube, m.light, x, y, rearFace + 39, 9, 7, 'z', 6);
  }
  for (const [z, r] of [
    [-426, 24],
    [-452, 25],
    [-527, 29],
    [-537, 32],
    [-1541, 32],
    [-1580, 26],
    [-1604, 24],
    [-1724, 30],
    [-2296, 30],
    [-2452, 28],
    [-2498, 24],
    [-2513, 26],
  ]) {
    ring(tube, m.steel, 0, 0, z, r, r - 4, 6, 'z', 18);
  }
  for (const { x, y, a } of radial(6, 28)) box(tube, m.dark, x, y, -2169, 5, 6, 215, 2).rotation.z = a;
  // The rubber carrier surrounds the bearing, with a foot at each end.
  const bearing = item('propBearing', [100, -57, bearingZ]);
  ring(bearing, m.black, 0, 0, 0, 53, 30, 39, 'z', 32);
  ring(bearing, m.steel, 0, 0, 0, 30, 15.2, 32, 'z', 28);
  ring(bearing, m.dark, 0, 0, 0, 58, 52, 34, 'z', 32);
  for (const sign of [-1, 1]) {
    ring(bearing, m.steel, 0, 0, sign * 17, 29, 18, 3, 'z', 24);
    ring(bearing, m.trimEdge, 0, 0, sign * 19, 46, 36, 3, 'z', 24);
  }
  for (const { x, y, a } of radial(12, 44)) {
    box(bearing, m.trim, x, y, 0, 11, 4, 43, 1).rotation.z = a;
  }
  for (const s of [-1, 1]) {
    box(bearing, m.dark, 54 * s, -25, 0, 12, 43, 31, 2).rotation.z = s * 0.35;
    box(bearing, m.steel, 60 * s, -45, 0, 15, 8, 26, 2);
    ring(bearing, m.steel, 75 * s, -45, 0, 15, 4.4, 8, 'y', 16);
    fastener('propBearingBolts', [100 + 75 * s, -106, bearingZ], [0, -1, 0], 8, 22);
  }
  ring(item('propBearingNut', [100, -57, bearingZ - 27]), m.steel, 0, 0, 0, 23, 15.1, 14, 'z', 6);
  ring(item('propRing', [100, -57, bearingZ - 37]), m.light, 0, 0, 0, 18, 15, 2.4, 'z', 18);
  ring(item('propGasket', [100, -57, bearingZ - 42]), m.rubber, 0, 0, 0, 15.8, 12.56, 1.78, 'z', 18);
}
