import { gearboxSockets } from '../vehicle/gearboxInterfaces.ts';
import type { Point3 } from '../types.ts';
import type { WiringTools } from './index.ts';
import { knockSeats } from '../castings/oilPorts.ts';
import { cylinderCenters } from '../dimensions.ts';
const cylinders = cylinderCenters;

// Plate 12_2916 separates the modules but does not define the pinout or
// installed paths. Each branch runs from a mating plug to a shared waypoint.
export function sensorCables({ m, part, mate, run, outlets, box, cyl, socket }: WiringTools) {
  const upper = part('sensors2'),
    lower = part('sensors1');
  const blue = (points: Point3[], r?: number, clips?: number[]) => run(upper, m.sensorBlue, points, r, clips);
  const green = (points: Point3[], r?: number, clips?: number[]) =>
    run(lower, m.sensorGreen, points, r, clips);
  const rear: Point3 = [-202, 407, -77],
    front: Point3 = [-220, 373, 85];
  const vanos: Point3 = [253, 406, -67],
    turbo: Point3 = [-109, 332, -262];
  blue(
    [
      outlets.sensors2,
      [349, 379, -80],
      [315, 397, -81],
      vanos,
      [213, 411, -85],
      [140, 411, -89],
      [60, 411, -86],
      [-40, 411, -84],
      [-124, 411, -84],
      [-180, 411, -84],
      rear,
      [-209, 405, 0],
      [-220, 383, 42],
    ],
    5.5,
    [0.12, 0.34, 0.53, 0.74, 0.91],
  );
  for (const x of cylinders) {
    const start = mate(upper, 'coil' + x, 22);
    if (x < 100) blue([start, [x, 411, -67], [x + 5, 411, -78], [x + 18, 411, -84]], 3.3);
    else
      blue(
        [start, [132, 410, 70], [101, 411, 72], [80, 411, 40], [80, 411, -8], [82, 411, -65], [91, 411, -87]],
        3.4,
        [0.38, 0.69],
      );
  }
  blue([mate(upper, 'cam-1'), [-168, 408, -82], [-180, 411, -84]]);
  blue([mate(upper, 'cam1'), [-177, 408, 83], [-199, 400, 73], [-220, 383, 42]]);
  blue([mate(upper, 'vanos-1'), vanos]);
  blue([mate(upper, 'vanos1'), [254, 400, 48], [254, 408, -12], vanos], 3.7, [0.53]);
  blue([mate(upper, 'iat'), [217, 452, -36], [225, 451, -53], [236, 429, -61], vanos], 3.6, [0.37]);
  blue([rear, [-194, 395, -130], [-202, 369, -201], [-174, 345, -249], turbo], 4, [0.4, 0.74]);
  blue([mate(upper, 'headTemp'), [120, 312, -148], [107, 374, -129], [60, 411, -89]], 3.3, [0.36]);
  blue([mate(upper, 'wastegate'), [-91, 300, -277], turbo]);
  for (const [id, x] of [
    ['regulatingProbe', 72],
    ['monitorProbe', 122],
  ] as const) {
    blue([mate(upper, id), [x, 372, -78], [x, 390, -81], x === 72 ? [60, 411, -89] : [140, 411, -89]], 3);
  }
  blue([mate(upper, 'filterPressure'), [252, 335, -208], [265, 373, -162], vanos], 3.4, [0.38, 0.75]);
  blue([mate(upper, 'bypass'), [-107, 219, -293], [-123, 274, -287], turbo], 3, [0.5]);
  blue([mate(upper, 'pump', 16, 8), [-165, 364, 151], [-201, 351, 133], front, [-220, 383, 42]], 3.3, [0.52]);
  blue([mate(upper, 'rail'), [222, 328, 143], [242, 352, 113], [255, 396, 76], [254, 400, 48]], 3, [0.53]);
  // The blind plug on the end of module 2 is item 09, not a sensor.
  blue(
    [
      [-209, 405, 0],
      [-227, 409, -9],
      [-245, 398, -8],
    ],
    2.8,
  );
  box(upper, m.black, -251, 398, -8, 15, 12, 16, 2);
  socket('blind', upper, -258.5, 398, -8, 0, -Math.PI / 2);
  const cap = part('dummyPlug');
  const [capX, capY, capZ] = mate(cap, 'blind', 15, 11);
  cyl(cap, m.rubber, capX - 2, capY, capZ, 6, 7, 'x', 18);
  box(cap, m.dark, capX + 3, capY, capZ - 8, 8, 7, 3, 1);
  const main: Point3 = [213, 159, 137],
    tee: Point3 = [-36, 173, 140],
    down: Point3 = [-187, 168, 135];
  green(
    [
      outlets.sensors1,
      [346, 375, 16],
      [313, 356, 55],
      [291, 299, 115],
      [270, 222, 128],
      main,
      [154, 160, 119],
      [91, 176, 154],
      [39, 163, 134],
      tee,
      [-91, 163, 134],
      down,
      [-211, 137, 148],
      [-224, 34, 128],
      [-212, -83, 116],
      [-188, -148, 88],
      [-145, -157, 51],
      [-118, -152, 38],
      mate(lower, 'level', 18),
    ],
    5,
    [0.1, 0.24, 0.4, 0.55, 0.69, 0.79, 0.91],
  );
  for (const [id, x] of knockSeats) green([mate(lower, id), [x, 150, 131], [x, 163, 134]]);
  green([mate(lower, 'pressure'), [143, 182, 146], [154, 160, 119]]);
  green([mate(lower, 'oilValve'), [81, 167, 155], [91, 176, 154]]);
  green([mate(lower, 'temperature'), [-8, 147, 132], tee]);
  green([mate(lower, 'crank'), [213, 48, 191], [213, 110, 183], main], 3.4, [0.48]);
  green([mate(lower, 'throttle'), [216, 182, 98], main]);
  green([mate(lower, 'boost'), [273, 276, 223], [285, 286, 178], [291, 299, 115]], 3, [0.44]);
  const intake: Point3 = [-83, 158, 242];
  green(
    [down, [-182, 175, 205], intake, [22, 161, 245], [152, 158, 229], [211, 151, 194], main],
    4,
    [0.23, 0.54, 0.79],
  );
  green([mate(lower, 'map'), [-69, 202, 280], [-81, 178, 267], intake]);
  green([mate(lower, 'purge'), [-145, 258, 286], [-157, 214, 278], [-145, 181, 245], intake], 3.1, [0.55]);
  green([mate(lower, 'shutoff'), [42, 194, 285], [22, 161, 245]]);
  green([mate(lower, 'ac'), [-32, -11, 230], [-47, 25, 253], [-65, 115, 254], intake], 3.2, [0.48]);
  green([mate(lower, 'thermostat', 18), [-60, 97, 237], [-72, 132, 240], intake], 3.1, [0.42]);
  green([mate(lower, 'auxPump'), [74, 105, 291], [42, 147, 270], [22, 161, 245]], 3.5, [0.46]);
  green(
    [
      mate(lower, 'heaterPump'),
      [258, 132, 390],
      [227, 146, 375],
      [182, 132, 335],
      [165, 135, 291],
      [152, 158, 229],
    ],
    3.4,
    [0.26, 0.69],
  );
  green([mate(lower, 'coolantValve'), [154, 130, 291], [157, 146, 265], [152, 158, 229]], 3.1);
}

export function injectionCables({ m, ring, cyl, bolt, part, mate, run, outlets, box, socket }: WiringTools) {
  const servo = part('servoLead'),
    direct = part('injectionLead'),
    adapter = part('portAdapter');
  run(
    servo,
    m.servoRed,
    [
      outlets.servoLead,
      [344, 383, -48],
      [309, 404, 21],
      [268, 400, 102],
      [193, 393, 123],
      [70, 382, 146],
      [2, 376, 149],
      [-15, 363, 146],
      mate(servo, 'servo', 16, 8),
    ],
    5.2,
    [0.23, 0.51, 0.75],
  );
  // The unnumbered fasteners on 12_2916 stay with their respective harnesses.
  box(servo, m.black, 70, 382, 137, 12, 4, 17, 1);
  ring(servo, m.black, 70, 382, 126, 8, 2.8, 4, 'y');
  cyl(servo, m.steel, 70, 384, 126, 2.5, 12, 'y');
  ring(servo, m.steel, 70, 386, 126, 4.65, 2.6, 4, 'y', 6);
  box(direct, m.dark, 69, 340, 96, 12, 4, 12, 1);
  ring(direct, m.black, 69, 340, 87, 8, 3.2, 4, 'y');
  cyl(direct, m.steel, 69, 332, 87, 3, 20, 'y');
  bolt(direct, 69, 342, 87, 'y', 5.5);
  const junction: Point3 = [-181, 342, 112];
  box(adapter, m.black, -148, 324, 187, 19, 15, 25, 2);
  box(adapter, m.dark, -148, 324, 199, 21, 17, 4, 2);
  socket('adapter', adapter, -148, 324, 201);
  run(
    direct,
    m.injectorViolet,
    [
      outlets.injectionLead,
      [353, 384, -16],
      [317, 392, 76],
      [266, 376, 127],
      [195, 348, 119],
      [147.5, 340, 104],
      [69, 340, 104],
      [-19, 340, 104],
      [-87, 340, 104],
      junction,
      [-209, 348, 148],
      [-202, 331, 199],
      [-170, 326, 211],
      mate(direct, 'adapter', 17, 6),
    ],
    4.1,
    [0.14, 0.32, 0.49, 0.59, 0.72, 0.84],
  );
  box(adapter, m.black, 7, 324, 180, 302, 10, 11, 3);
  box(adapter, m.adapterBrown, 7, 329, 180, 302, 3, 9, 1);
  for (const x of cylinders) {
    run(
      direct,
      m.injectorViolet,
      [mate(direct, 'di' + x, 11, 5.4), [x, 328, 91], [x + 5, 336, 94], [x + 11, 340, 104]],
      2.6,
    );
    box(adapter, m.dark, x + 15, 324, 180, 8, 13, 14, 1);
    run(
      adapter,
      m.adapterBrown,
      [mate(adapter, 'port' + x, 13, 6), [x + 3, 301, 174], [x + 10, 313, 179], [x + 15, 324, 180]],
      2.8,
    );
  }
}

export function gearboxCable({ T, m, part, run, outlets, box, cyl }: WiringTools) {
  const g = part('gearboxLead');
  const fork: Point3 = [284, 299, 46];
  run(
    g,
    m.gearboxTeal,
    [outlets.gearboxLead, [350, 380, 48], [310, 388, 52], [295, 350, 29], fork],
    5.6,
    [0.29, 0.68],
  );
  function branch(i: number, [x, y, z]: Point3, bends: Point3[]) {
    run(
      g,
      m.gearboxTeal,
      [fork, ...bends, [x - (i === 2 ? 39 : 52), y, z], [x - 33, y, z]],
      4.1,
      [0.28, 0.72],
    );
    const plug = new T.Group();
    plug.position.set(x, y, z);
    plug.name = 'plug:dct-harness-' + i;
    g.add(plug);
    for (const dx of [-33, -29, -25]) cyl(plug, m.rubber, dx, 0, 0, dx === -29 ? 6 : 7, 4, 'x', 14);
    box(plug, m.black, -13, 0, 0, 22, 25, 19, 2);
    box(plug, m.dark, -3, 0, 0, 6, 29, 23, 1.5);
    box(plug, m.void, 0, 0, 0, 0.4, 24, 17);
    box(plug, m.black, -9, 14, 0, 14, 3, 9, 1);
    box(plug, m.gearboxTeal, -12, 16, 0, 6, 2, 10, 0.5);
    for (const dy of [-7, 0, 7]) for (const dz of [-4, 4]) box(plug, m.brass, 1.5, dy, dz, 3, 2, 2);
  }
  branch(0, gearboxSockets.back, [
    [282, 286, -49],
    [275, 212, -128],
    [288, 149, -136],
    [281, 99, -155],
  ]);
  branch(1, gearboxSockets.front, [
    [254, 252, 92],
    [252, 236, 132],
    [249, 191, 157],
    [267, 135, 194],
    [253, 73, 190],
  ]);
  branch(2, gearboxSockets.top, [
    [260, 282, 38],
    [247, 271, 24],
  ]);
}

export function powerCables({ T, part, m, ring, box, bolt, run }: WiringTools) {
  const positive = part('positive'),
    ground = part('ground');
  ring(positive, m.copper, 65, 5, -199, 10, 4, 3, 'x');
  const boot = part('positiveBoot');
  ring(boot, m.rubber, 57, 5, -199, 13, 9, 14, 'x');
  for (const x of [48, 51, 54]) ring(boot, m.trim, x, 5, -199, 11, 7.3, 2, 'x', 24);
  const line = run(
    positive,
    m.black,
    [
      [52, 5, -199],
      [27, 1, -200],
      [11, -52, -163],
      [43, -110, -108],
      [143, -118, -108],
      [237, -100, -151],
      [300, -41, -195],
      [329, 84, -193],
      [346, 158, -163],
    ],
    7.3,
  );
  // Fit each clip to the actual curve tangent. The opposite end is a
  // shortened vehicle-side connection, without the battery or chassis.
  for (const t of [0.18, 0.47, 0.77, 0.91]) {
    const clip = new T.Group();
    clip.position.copy(line.getPointAt(t));
    clip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), line.getTangentAt(t));
    part(t === 0.18 ? 'positiveClip' : 'positiveClips').add(clip);
    ring(clip, m.black, 0, 0, 0, 10, 7.55, 11, 'y', 22);
    box(clip, m.trim, 12, 0, 0, 7, 11, 5, 1);
    box(clip, m.dark, 16, 0, 0, 3, 15, 14, 1);
    for (const y of [-5, 5]) ring(clip, m.dark, 0, y, 0, 10.65, 8.2, 1.3, 'y', 20);
  }
  // The holder and its bolt are shared with the oil pan.
  ring(positive, m.copper, 346, 168, -163, 13, 4.2, 5, 'z', 22);
  ring(part('positiveNuts'), m.steel, 60, 5, -199, 7.4, 4, 6.4, 'x', 6);
  ring(part('positiveNuts'), m.steel, 346, 168, -158, 7.4, 4, 6.4, 'z', 6);
  run(
    positive,
    m.black,
    [
      [346, 168, -163],
      [360, 182, -181],
      [388, 246, -189],
      [414, 255, -176],
      [429, 254, -150],
    ],
    6.8,
  );
  box(positive, m.steel, 433, 251, -148, 22, 4, 32, 2);
  ring(positive, m.brass, 433, 251, -123, 15, 9, 11, 'y');
  ring(part('positiveNut'), m.steel, 433, 257, -148, 7.4, 4, 7, 'y', 6);
  const lid = part('positiveLid');
  box(lid, m.black, 433, 265, -137, 36, 4, 67, 2);
  for (const d of [-1, 1]) box(lid, m.trim, 433 + d * 17, 254, -137, 3, 22, 64, 1);
  for (let z = -157; z < -107; z += 10) box(lid, m.dark, 433, 267, z, 28, 2, 3, 0.7);
  box(lid, m.servoRed, 433, 268, -122, 12, 1.4, 3);
  box(lid, m.servoRed, 433, 268, -122, 3, 1.4, 12);
  run(
    ground,
    m.rubber,
    [
      [185, 298, -84],
      [211, 310, -115],
      [234, 338, -143],
      [257, 347, -169],
      [283, 354, -184],
    ],
    5.8,
    [0.21, 0.86],
  );
  for (const [x, y, z] of [
    [182, 298, -84],
    [288, 354, -184],
  ]) {
    ring(ground, m.steel, x, y, z, 10, 4.2, 3, 'z', 20);
    box(ground, m.light, x + 12, y, z, 12, 13, 4, 1);
  }
  bolt(ground, 182, 298, -87, 'z', 6, -1);
}
