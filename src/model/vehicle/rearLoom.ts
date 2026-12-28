import { loomRun } from './loomRun.ts';
import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';

// Coupling faces shared with the dashboard wiring.
export const toRear: Point3 = [650, 150, -970];
export const toTank: Point3 = [-505, 130, -970];

// 61_7632 shows the two sill runs. Follow the actual sockets on the
// installed components. Branch points, lengths and wrapping are estimated.
export function rearLoom(api: ModelTools) {
  const { m, part, cyl, box, mate, socket } = api;
  const run = loomRun(api);
  const trunk = part('rearSupplyLoom');
  const fuel = part('fuelSignalLoom');
  const axle = part('rearDriveLoom');
  const storage = part('storageSignalLoom');

  // The removable half of each sill coupling stays with its rear lead.
  for (const [loom, [x, y, z]] of [
    [trunk, toRear],
    [fuel, toTank],
  ] as const) {
    box(loom, m.trimEdge, x, y, z - 7, 23, 19, 14, 2);
    box(loom, m.dark, x, y + 10, z - 7, 12, 3, 10, 1);
    box(loom, m.gearboxTeal, x, y + 12, z - 5, 9, 2, 4);
  }

  // The left run rises above the tank and follows the inside of the
  // wheelhouse. Its takeoff and continuation share the same taped splice.
  const takeoff: Point3 = [724, 163, -2580];
  const cargo: Point3 = [690, 345, -2984];
  run(
    trunk,
    [
      toRear,
      [650, 150, -1010],
      [704, 72, -1100],
      [731, -41, -1238],
      [735, -58, -1320],
      [735, -58, -1640],
      [728, -40, -1845],
      [709, 25, -2070],
      [715, 55, -2212],
      [725, 78, -2390],
      takeoff,
    ],
    7.5,
    [0.01, 0.2, 0.36, 0.55, 0.67, 0.81, 0.96],
  );
  run(
    trunk,
    [takeoff, [717, 224, -2690], [698, 278, -2834], [702, 312, -2920], cargo],
    5.5,
    [0.14, 0.6, 0.87],
  );
  box(trunk, m.black, ...takeoff, 23, 27, 42, 8).rotation.x = 0.47;
  cyl(trunk, m.dark, ...cargo, 8, 19, 'y', 14).rotation.x = -1.08;

  // The right side turns in under the rear seat. A short separate lead
  // runs from the second IFM socket to the top of the pump/sender flange.
  const inlet = mate(fuel, 'rear-ifm-in', 22, 15);
  const outlet = mate(fuel, 'rear-ifm-out', 22, 15);
  const pump = mate(fuel, 'rear-fuel-module', 25, 14);
  run(
    fuel,
    [
      toTank,
      [-505, 130, -1010],
      [-545, 52, -1100],
      [-539, -41, -1238],
      [-535, -58, -1320],
      [-535, -58, -1640],
      [-528, -40, -1845],
      [-499, 25, -1950],
      [-449, 48, -2002],
      [-427, 36, -2060],
      inlet,
    ],
    5.2,
    [0.015, 0.28, 0.5, 0.75, 0.9],
  );
  run(
    fuel,
    [
      outlet,
      [-393, 36, -2064],
      [-381, 41, -2052],
      [-344, 48, -2054],
      [-310, 57, -2083],
      [-282, 56, -2111],
      pump,
    ],
    3.8,
    [0.38, 0.72],
    m.sensorGreen,
  );

  // Route the axle branch above the half shaft and leave a service
  // bend on the outboard side of the coupling controller.
  const fork: Point3 = [486, 102, -2814];
  const height = mate(axle, 'rear-height', 15, 13);
  const clutch = mate(axle, 'rear-coupling', 26, 17);
  run(axle, [takeoff, [670, 162, -2615], [594, 141, -2690], [527, 110, -2768], fork], 5, [0.2, 0.72]);
  box(axle, m.black, ...fork, 22, 18, 19, 5);
  run(
    axle,
    [fork, [473, 94, -2846], [469, 73, -2895], [486, 57, -2933], height],
    3,
    [0.42, 0.81],
    m.sensorBlue,
  );
  run(
    axle,
    [
      fork,
      [400, 98, -2818],
      [313, 102, -2799],
      [205, 91, -2790],
      [85, 96, -2785],
      [35, 99, -2778],
      [-11, 82, -2767],
      [-36, 43, -2752],
      [-44, 3, -2736],
      [-34, -25, -2733],
      clutch,
    ],
    4.2,
    [0.16, 0.47, 0.68, 0.9],
  );

  // Separate signal sockets beside the heavy connections in energy.ts.
  // The battery leg crosses above the positive lead and the rear junction.
  socket('rear-converter', part('converter48'), 658, 378, -3165);
  socket('rear-storage', part('battery48'), 400, 401, -3300, 0, Math.PI / 2);
  const converter = mate(storage, 'rear-converter', 22, 15);
  const battery = mate(storage, 'rear-storage', 22, 15);
  const split: Point3 = [664, 395, -3067];
  run(storage, [cargo, [685, 373, -3030], split], 5.2, [0.43]);
  box(storage, m.black, ...split, 19, 15, 22, 5);
  run(storage, [split, [658, 395, -3098], [658, 378, -3128], converter], 3, [0.47], m.gearboxTeal);
  run(
    storage,
    [
      split,
      [613, 418, -3093],
      [568, 433, -3115],
      [520, 438, -3138],
      [490, 439, -3180],
      [449, 435, -3235],
      [439, 421, -3278],
      [434, 401, -3300],
      battery,
    ],
    3.4,
    [0.29, 0.5, 0.77],
    m.gearboxTeal,
  );
}
