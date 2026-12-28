import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';
import { toTank, toRear } from './rearLoom.ts';
import { loomRun, leftFront, rightFront } from './loomRun.ts';

// The main loom (61_7632) crosses the dash and branches down both sills.
// The routing is reconstructed. Junctions are mechanical breakouts, not
// electrical splices or a specification of which contacts carry each signal.
const rightDash: Point3 = [-522, 216, -719];
const leftDash: Point3 = [711, 230, -717];
const climateSpur: Point3 = [297, 380, -818];
export function bodyWiring(api: ModelTools) {
  const { part, m, box, ring, socket, mate } = api;
  const run = loomRun(api);
  const front = part('bulkheadLoom');
  // The actual punched openings of 41_3871 are centred on the dash
  // panel at Z=-567. Keep a straight approach through each metal collar.
  function passage(x: number, y: number, bore: number, r: number) {
    ring(front, m.rubber, x, y, -562, bore - 0.4, r, 25, 'z', 24);
    for (const z of [-574, -545]) ring(front, m.black, x, y, z, bore + 3, r, 5, 'z', 24);
    for (let i = 0; i < 4; i++) ring(front, m.rubber, x, y, -541 + 4 * i, r + 9 - 1.6 * i, r, 4, 'z', 18);
  }
  passage(-474, 216, 34, 10);
  passage(711, 243, 46, 12);
  run(
    front,
    [
      rightDash,
      [-522, 216, -661],
      [-514, 216, -602],
      [-498, 216, -583],
      [-478, 216, -578],
      [-474, 216, -567],
      [-474, 216, -521],
      [-465, 232, -487],
      [-447, 287, -463],
      rightFront,
    ],
    10,
    [0.12, 0.39, 0.82],
  );
  run(
    front,
    [
      leftDash,
      [711, 243, -637],
      [711, 243, -567],
      [711, 243, -516],
      [699, 251, -499],
      [654, 282, -492],
      [632, 305, -472],
      leftFront,
    ],
    12,
    [0.15, 0.42, 0.8],
  );
  for (const [x, y, z] of [leftFront, rightFront]) {
    box(front, m.trim, x, y, z, 30, 27, 36, 6);
    for (const d of [-10, 10]) box(front, m.dark, x, y, z + d, 32, 28, 4, 1);
    box(front, m.gearboxTeal, x, y + 14, z, 14, 2, 9);
  }
  const dash = part('dashLoom');
  // BCP multiway couplings exit through the slots in the lower cover.
  function bcp(loom: Group, x: number, y: number) {
    const key = 'bcp-' + x + '-' + y;
    socket(key, part('bcp'), x, y, -676, 0, Math.PI);
    const end = mate(loom, key, 24, 20);
    box(loom, m.trim, x, y, -685, 28, 28, 15, 3);
    box(loom, m.dark, x, y - 9, -694, 21, 5, 8, 1);
    box(loom, m.sensorBlue, x, y - 9, -699, 10, 3, 3);
    return end;
  }
  const cabinStart = bcp(dash, -416, 216);
  run(
    dash,
    [
      cabinStart,
      [-416, 216, -719],
      [-434, 216, -782],
      [-432, 238, -880],
      [-413, 305, -922],
      [-380, 369, -887],
      [-253, 381, -818],
      [-106, 381, -818],
      [90, 385, -818],
      [265, 381, -818],
      climateSpur,
      [560, 379, -808],
      [696, 364, -775],
      [711, 330, -718],
      leftDash,
    ],
    11,
    [0.06, 0.21, 0.33, 0.48, 0.65, 0.79, 0.92],
  );
  run(dash, [bcp(dash, -457, 216), [-457, 216, -720], [-483, 216, -727], rightDash], 8, [0.5]);
  // Down the A-pillars, then into the sill conduits. The boots have
  // flat split planes so the rear branches can be lifted out separately.
  run(dash, [rightDash, [-532, 198, -748], [-532, 147, -803], [-505, 130, -888], toTank], 6, [0.25, 0.78]);
  run(
    dash,
    [leftDash, [724, 210, -759], [713, 167, -815], [656, 150, -883], [650, 150, -928], toRear],
    8,
    [0.26, 0.7],
  );
  for (const [x, y, z] of [toRear, toTank]) {
    box(dash, m.trim, x, y, z + 14, 25, 22, 28, 3);
    box(dash, m.dark, x, y, z + 4, 27, 24, 5, 1);
    box(dash, m.gearboxTeal, x, y + 12, z + 14, 13, 3, 11);
  }
  // Instrument-panel spur to the connector on the right face of the
  // heater unit. The HVAC housing uses a translated dashboard frame.
  const hvac = part('climateSupplyLoom');
  run(
    hvac,
    [
      mate(hvac, 'climateMain', 26, 15),
      [349, 190, -771],
      [352, 208, -803],
      [349, 260, -861],
      [313, 318, -865],
      climateSpur,
    ],
    4.6,
    [0.2, 0.6, 0.87],
    m.gearboxTeal,
  );
  const fuel = part('feedPressureLoom');
  socket('fuel-feed-pressure', part('feedPressure'), -248, -107, -648, -Math.PI / 2);
  run(
    fuel,
    [
      mate(fuel, 'fuel-feed-pressure', 17, 12),
      [-248, -68, -648],
      [-277, -35, -700],
      [-303, 17, -749],
      [-351, 64, -741],
      [-375, 142, -726],
      [-375, 165, -716],
      bcp(fuel, -375, 165),
    ],
    3.3,
    [0.21, 0.48, 0.8],
    m.sensorGreen,
  );
  const supply = part('distributionLoom');
  // Insulated ring terminal at the fused distributor and a smaller
  // data plug at the intelligent battery sensor on the negative clamp.
  ring(supply, m.copper, 473, 499, -269, 8.5, 4, 3, 'z', 18);
  box(supply, m.servoRed, 483, 499, -266, 16, 11, 11, 2);
  run(
    supply,
    [
      [488, 499, -266],
      [500, 489, -274],
      [503, 479, -307],
      [504, 480, -375],
      [518, 481, -427],
      [559, 478, -457],
      [584, 462, -462],
      [586, 438, -462],
      [587, 427, -468],
      [588, 426, -474],
      [589, 422, -505],
      [628, 397, -509],
      [635, 349, -486],
      leftFront,
    ],
    6.1,
    [0.1, 0.38, 0.55, 0.81],
    m.servoRed,
  );
  socket('battery-monitor', part('ibsLead'), 574, 478, -333, 0, Math.PI / 2);
  run(
    supply,
    [
      mate(supply, 'battery-monitor', 13, 10),
      [593, 478, -333],
      [605, 479, -384],
      [603, 475, -438],
      [599, 432, -456],
      [599, 425, -474],
      [604, 422, -496],
      [639, 401, -499],
      [646, 349, -486],
      leftFront,
    ],
    3.1,
    [0.16, 0.52, 0.78],
    m.sensorBlue,
  );
  const dme = part('dmeBodyLoom');
  run(
    dme,
    [
      [350, 356, 80],
      [350, 369, 80],
      [371, 379, 65],
      [397, 380, 29],
      [402, 373, -62],
      [411, 384, -121],
      [497, 391, -178],
      [575, 371, -220],
      [535, 321, -219],
      [513, 278, -228],
      [509, 265, -248],
      [508, 265, -284],
      [503, 265, -351],
      [505, 265, -395],
      [526, 265, -425],
      [560, 265, -463],
      [587, 265, -489],
      [623, 270, -492],
      leftFront,
    ],
    5.4,
    [0.09, 0.24, 0.43, 0.62, 0.78, 0.9],
  );
}
