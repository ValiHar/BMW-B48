import type { ClimateTools } from './climate.ts';
import type { Point3 } from '../types.ts';
import { climatePlug, dashboardOffset } from './airInterfaces.ts';

// 64_2840:07. Keep the tees at actual knots of the main loom. Branch
// routes to the dashboard controls and the AUC pickup are illustrative.
export function climateWiring(api: ClimateTools) {
  const { item, local, box, m, pipe, ring, mate } = api;
  const loom = item('hvacLoom', 0, 0, dashboardOffset);
  const main: Point3 = [292, 190, -771];
  const right: Point3 = [273, 211, -828];
  const centre: Point3 = [97, 222, -840];
  const left: Point3 = [-91, 201, -830];
  const intake: Point3 = [-244, 221, -741];
  const regulator = mate(loom, 'hvacRegulator', 24, 14);
  const heater = mate(loom, 'hvacHeater', 37, 17);
  pipe(loom, m.rubber, [heater, [308, 151, -746], [310, 161, -751], main], 4.7);
  pipe(
    loom,
    m.rubber,
    [
      climatePlug,
      main,
      [284, 195, -804],
      right,
      [227, 218, -837],
      centre,
      [-17, 214, -837],
      left,
      [-198, 193, -820],
      [-243, 203, -791],
      intake,
      [-252, 222, -711],
      [-251, 222, -702],
      regulator,
    ],
    4.5,
  );
  // Vehicle plug with a recessed socket, latch, strain relief and CPA.
  const coupling = local(loom, ...climatePlug);
  api.socket('climateMain', coupling, 0, 0, 0, 0, Math.PI / 2);
  api.across(coupling, m.black, api.frame(33, 24, 4, 4), -7, 14);
  box(coupling, m.dark, -17, 0, 0, 11, 23, 31, 2);
  box(coupling, m.gearboxTeal, -8, 13, 0, 13, 3, 14, 1);
  box(coupling, m.steel, -13, -13, 0, 10, 5, 21, 1);
  for (const x of [-23, -26, -29]) ring(coupling, m.dark, x, 0, 0, 6, 4, 2, 'x', 12);
  for (const anchor of [main, right, centre, left, intake]) box(loom, m.trimEdge, ...anchor, 13, 12, 12, 3);
  for (const [x, y, z] of [
    [167, 220, -839],
    [23, 217, -839],
    [-138, 197, -827],
  ]) {
    ring(loom, m.dark, x, y, z, 6, 4, 11, 'x', 12);
    box(loom, m.black, x, y - 5, z + 8, 10, 4, 17, 1);
  }

  for (const [i, [, , , side]] of flapSeats.entries()) {
    const end = mate(loom, 'hvacFlap' + i, 17, 13);
    const a = end[0] + side * 8;
    const trunk = side === 1 ? right : left;
    const knee: Point3 = i === 0 ? [294, 236, -826] : [a, 142, -819];
    pipe(
      loom,
      m.rubber,
      [end, [a, end[1], end[2]], [a + side * 5, end[1] + 4, i === 0 ? -816 : -811], knee, trunk],
      2.35,
    );
  }
  for (const i of temperatureSeats.keys()) {
    const end = mate(loom, 'hvacProbe' + i, 13, 9);
    const [x, y] = end;
    // The passenger-side spur runs below the blower. A direct line
    // around that cheek would pass through the rotating fan.
    const wrap: Point3[] =
      x < 100
        ? [
            [-69, 246, -580],
            [-101, 161, -589],
            [-103, 118, -617],
            [-106, 106, -680],
            [-108, 110, -769],
            [-105, 139, -818],
            left,
          ]
        : [[287, y, -584], [294, 204, -617], [295, 206, -715], main];
    pipe(loom, m.rubber, [end, [x, y, end[2] + 5], [x + 19 * Math.sign(x), y + 3, -575], ...wrap], 1.9);
  }
  // Motor output is separate from the feed to the control unit.
  const motor = mate(loom, 'hvacBlower', 16, 12);
  const power = mate(loom, 'hvacOutput', 16, 12);
  pipe(
    loom,
    m.rubber,
    [motor, [-167, 124, -702], [-181, 117, -698], [-207, 134, -697], [-209, 157, -698], power],
    3.7,
  );
  const keys = mate(loom, 'hvacSwitch', 24, 12);
  pipe(loom, m.rubber, [keys, [97, 248, -830], [97, 237, -833], centre], 2.5);
  const auc = mate(loom, 'hvacQuality', 17, 12);
  pipe(
    loom,
    m.rubber,
    [
      auc,
      [-149, 354, -603],
      [-143, 366, -627],
      [-199, 365, -683],
      [-265, 363, -741],
      [-284, 346, -801],
      [-263, 273, -810],
      [-253, 223, -791],
      intake,
    ],
    2.45,
  );
}

// Mounting origins of the four flap motors and the three temperature
// probes, in the unshifted heater-box frame.
export const flapSeats = [
  [258, 240, -621, 1],
  [259, 80, -512, 1],
  [-61, 92, -610, -1],
  [-53, 85, -490, -1],
] as const;
export const temperatureSeats = [
  ['hvacEvapSensor', 167, 170, -446],
  ['hvacAirSensors', -8, 254, -446],
  ['hvacAirSensors', 212, 254, -446],
] as const;
