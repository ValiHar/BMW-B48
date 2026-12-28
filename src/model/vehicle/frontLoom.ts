import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';
import { leftFront, rightFront, loomRun } from './loomRun.ts';

// 61_7632. The body side of each connector follows the corresponding
// component. The branch layout and mounting clips are illustrative.
export function frontLoom(api: ModelTools) {
  const { part, m, box, mate, socket, cyl } = api;
  const run = loomRun(api);
  const sensors = part('chassisLoom');
  const steering = part('steeringLoom');
  const cooling = part('coolingLoom');

  // Pass below the rear tower feet, then double back to meet the
  // wheel-speed pigtails on the outboard side of each longitudinal rail.
  const heightTap: Point3 = [648, 221, -267];
  for (const sign of [-1, 1]) {
    const left = sign === 1;
    const x = (width: number) => 100 + width * sign;
    const knee: Point3 = left ? heightTap : [x(548), 221, -267];
    run(
      sensors,
      [left ? leftFront : rightFront, [x(543), 271, -422], [x(556), 218, -392], [x(556), 209, -329], knee],
      left ? 4.7 : 3.5,
      [0.19, 0.54, 0.87],
    );
    run(
      sensors,
      [
        knee,
        [x(539), 231, -220],
        [x(538), 225, -204],
        mate(sensors, left ? 'speed-left' : 'speed-right', 13, 12),
      ],
      3.2,
      [0.46],
      m.sensorBlue,
    );
  }
  // The left side also supplies the front ride-height sender (31_2286).
  // Loop around the low-temperature pipes, away from the damper and CV boot.
  box(sensors, m.black, ...heightTap, 14, 15, 20, 4);
  run(
    sensors,
    [
      heightTap,
      [673, 195, -222],
      [679, 157, -158],
      [699, 99, -87],
      [696, 58, -26],
      [680, -1, 18],
      [656, -38, 37],
      [626, -59, 18],
      mate(sensors, 'front-height', 15, 12),
    ],
    3.2,
    [0.17, 0.48, 0.75],
    m.sensorGreen,
  );

  // Separate low-voltage supply and signal plugs on the rack controller
  // (32_2826). The ends are transformed with the tilted motor housing.
  const rackTap: Point3 = [547, -13, -442];
  run(
    steering,
    [
      leftFront,
      [637, 288, -451],
      [643, 262, -469],
      [651, 218, -472],
      [651, 165, -472],
      [646, 113, -474],
      [607, 43, -462],
      [578, 16, -451],
      rackTap,
    ],
    6.4,
    [0.12, 0.35, 0.59, 0.87],
  );
  box(steering, m.black, ...rackTap, 20, 16, 19, 5);
  run(
    steering,
    [rackTap, [522, -26, -435], [501, -39, -443], [496, -47, -456], mate(steering, 'eps-power', 22, 14)],
    4.4,
    [0.43],
  );
  run(
    steering,
    [rackTap, [530, -21, -456], [516, -21, -470], [511, -24, -475], mate(steering, 'eps-signal', 17, 14)],
    3,
    [0.5],
    m.gearboxTeal,
  );

  // The fan motor already has a short lead on the stationary shroud
  // (17_1817). The pressure sensor (64_2802) branches before the relay.
  socket('cooling-fan', part('radiatorFan'), -186, 276, 477, 0, -Math.PI / 2);
  socket('ac-line-pressure', part('acPressure'), -289, 129, 441, 0, Math.PI / 2);
  const pressureTap: Point3 = [-365, 288, 449];
  run(
    cooling,
    [
      rightFront,
      [-420, 297, -395],
      [-406, 289, -338],
      [-386, 291, -232],
      [-379, 299, -118],
      [-379, 302, 0],
      [-385, 311, 151],
      [-387, 306, 262],
      [-393, 305, 367],
      [-391, 297, 418],
      pressureTap,
    ],
    6,
    [0.05, 0.22, 0.39, 0.58, 0.77, 0.91],
  );
  box(cooling, m.black, ...pressureTap, 17, 17, 18, 4);
  run(
    cooling,
    [
      pressureTap,
      [-343, 275, 439],
      [-306, 267, 434],
      [-266, 253, 448],
      [-243, 212, 466],
      [-231, 151, 446],
      [-248, 129, 441],
      mate(cooling, 'ac-line-pressure', 16, 13),
    ],
    3.3,
    [0.24, 0.57, 0.85],
    m.sensorGreen,
  );

  // K5, 61_7614. Model the relay and socket as one part of the fan
  // circuit. The bracket location on the radiator side is estimated.
  box(cooling, m.dark, -326, 287, 493, 17, 5, 49, 1);
  box(cooling, m.trim, -326, 287, 516, 19, 22, 6, 2);
  const relay = box(cooling, m.black, -319, 287, 457, 36, 19, 34, 3);
  relay.name = 'relay:K5';
  box(cooling, m.trimEdge, -319, 310, 457, 31, 31, 30, 3);
  box(cooling, m.dark, -319, 298, 457, 34, 4, 33, 1);
  box(cooling, m.paper, -319, 326, 457, 20, 1, 14);
  for (const side of [-1, 1]) {
    cyl(cooling, m.trim, -319 + side * 19, 287, 457, 7, 9, 'x', 12);
    box(cooling, m.black, -319 + side * 15, 305, 457, 5, 19, 10, 1);
  }
  run(cooling, [pressureTap, [-351, 287, 457], [-337, 287, 457]], 4.8);
  run(
    cooling,
    [
      [-301, 287, 457],
      [-275, 287, 458],
      [-249, 277, 476],
      [-222, 276, 477],
      mate(cooling, 'cooling-fan', 20, 14),
    ],
    4.5,
    [0.3, 0.74],
  );
}
