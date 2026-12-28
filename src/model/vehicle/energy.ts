import type { ModelTools } from '../model.ts';

import { rearPorts, gearboxPorts } from './interfaces.ts';

export function energy(api: ModelTools) {
  rearStorage(api);
  distribution(api);
  batteryHarness(api);
}

// 61_9871 / 61_7535. Face the end plate towards the converter.
// Keep the two beads pressed into the lid separate from the retaining strap.
function rearStorage({
  m,
  part,
  unit,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  poly,
  hole,
  slot,
  shelf,
  across,
}: ModelTools) {
  const battery = part('battery48');
  const shape = poly(
    [
      [-3394, 311],
      [-3394, 418],
      [-3379, 447],
      [-3348, 456],
      [-3252, 456],
      [-3221, 447],
      [-3206, 418],
      [-3206, 311],
    ],
    13,
  );
  across(battery, m.steel, shape, 214, 310, 2);
  for (const side of [-1, 1]) {
    const x = 214 + side * 155;
    across(battery, m.dark, shape, x, 7);
    for (const z of [-3382, -3218]) {
      for (const y of [318, 345, 372, 399, 426]) {
        cyl(battery, m.al, x + side * 5, y, z, 8, 7, 'x', 12);
        bolt(battery, x + 9 * side, y, z, 'x', 4, side);
      }
    }
    for (const y of [315, 327, 345, 408]) box(battery, m.al, 214, y, -3300 + 95 * side, 307, 4, 5);
    const xBand = 214 + side * 40;
    across(battery, m.al, shape, xBand, 17, 5);
    for (const z of [-3362, -3238]) box(battery, m.al, xBand, 325, z, 18, 16, 56, 3);
  }
  for (const y of [305, 311]) box(battery, m.light, 214, y, -3300, 318, 5, 199, 2);
  box(battery, m.black, 374, 396, -3300, 12, 56, 144, 5);
  box(battery, m.white, 116, 459, -3300, 65, 1, 86);
  for (let i = 0; i < 9; i++) box(battery, m.trim, 97 + i * 4, 460, -3294, i % 2 ? 1 : 2.5, 1, 38);
  for (const [x, y, z] of [rearPorts.batteryIn, rearPorts.batteryOut]) {
    ring(battery, m.al, x - 8, y, z, 13, 7.5, 16, 'x');
    ring(battery, m.light, x, y, z, 11, 7, 5, 'x');
  }
  for (const [x, y, z] of [rearPorts.negative, rearPorts.positive]) {
    cyl(battery, z < -3300 ? m.servoRed : m.rubber, x - 14, y, z, 16, 18, 'x', 16);
    ring(battery, m.brass, x - 4, y, z, 12, 5, 5, 'x', 16);
    bolt(battery, x, y, z, 'x', 6);
  }
  box(battery, m.gearboxTeal, 388, 401, -3300, 24, 18, 30, 3);
  box(battery, m.void, 400, 401, -3300, 2, 12, 23);
  for (const z of [-3308, -3303, -3298, -3293]) box(battery, m.light, 403, 401, z, 8, 2, 2);
  const tray = part('hybridTray');
  const pan = poly(
    [
      [1, -3368],
      [40, -3424],
      [354, -3424],
      [403, -3418],
      [528, -3397],
      [543, -3310],
      [529, -3206],
      [362, -3178],
      [232, -3178],
      [196, -3158],
      [117, -3158],
      [97, -3178],
      [36, -3178],
      [1, -3201],
    ],
    15,
  );
  slot(pan, 455, -3298, 109, 134, 17);
  slot(pan, 86, -3300, 32, 115, 8);
  for (const x of [44, 366])
    for (const z of [-3408, -3194]) {
      hole(pan, x, z, 5);
      const mount = unit('hybridBolts');
      ring(tray, m.steel, x, 294, z, 14, 5, 9);
      cyl(mount, m.steel, x, 277, z, 4, 45, 'y', 10);
      bolt(mount, x, 300, z, 'y', 6);
    }
  shelf(tray, m.steel, pan, 283, 6, 1);
  for (const side of [-1, 1]) {
    const z = -3300 + side * 103;
    box(tray, m.dark, 214, 301, z, 302, 26, 6);
    box(tray, m.light, 214, 311, z, 305, 5, 10);
    box(tray, m.dark, 214, 296, -3300 + side * 65, 319, 14, 15);
    for (let i = 0; i < 10; i++) box(tray, m.steel, 88 + i * 29, 296, z + side * 7, 4, 16, 14);
  }
  for (const [x, z] of [
    [22, -3262],
    [166, -3166],
    [522, -3339],
  ]) {
    const mount = unit('hybridBolts');
    ring(tray, m.dark, x, 291, z, 19, 6, 11);
    cyl(mount, m.steel, x, 275, z, 5, 45, 'y', 10);
    bolt(mount, x, 297, z, 'y', 8);
  }
  const rail = part('hybridRail');
  across(
    rail,
    m.dark,
    poly(
      [
        [-3411, 289],
        [-3411, 431],
        [-3392, 459],
        [-3350, 467],
        [-3250, 467],
        [-3208, 459],
        [-3189, 431],
        [-3189, 289],
        [-3196, 289],
        [-3196, 430],
        [-3213, 453],
        [-3252, 460],
        [-3348, 460],
        [-3387, 453],
        [-3404, 430],
        [-3404, 289],
      ],
      6,
    ),
    214,
    31,
    1,
  );
  box(rail, m.steel, 214, 293, -3409, 117, 7, 27, 3);
  box(rail, m.steel, 211, 293, -3189, 41, 7, 25, 3);
  for (const [x, z] of [
    [206, -3185],
    [169, -3414],
    [259, -3414],
  ]) {
    const g = unit('hybridClamps');
    cyl(g, m.steel, x, 285, z, 4, 25, 'y', 10);
    bolt(g, x, 298, z, 'y', 5);
  }
  const vent = part('batteryVent');
  pipe(
    vent,
    m.rubber,
    [
      [372, 349, -3371],
      [394, 349, -3371],
      [423, 336, -3350],
      [447, 328, -3334],
      [457, 318, -3318],
      [457, 253, -3318],
    ],
    6,
  );
  ring(vent, m.black, 457, 284, -3318, 13, 6, 17);
  ring(vent, m.steel, 388, 349, -3371, 8, 5, 5, 'x');
  const converter = part('converter48');
  box(converter, m.dark, 616, 321, -3300, 206, 43, 243, 12);
  box(converter, m.al, 616, 341, -3300, 213, 13, 252, 6);
  box(converter, m.steel, 616, 350, -3300, 204, 15, 240, 7);
  for (const x of [570, 662]) box(converter, m.al, x, 358, -3258, 79, 8, 68, 4);
  for (const [z, d] of [
    [-3318, 30],
    [-3375, 60],
  ])
    box(converter, m.al, 616, 358, z, 172, 8, d, 4);
  for (let i = 0; i < 17; i++) box(converter, m.steel, 534 + i * 10, 301, -3300, 4, 11, 205);
  for (const [x, y, z] of [rearPorts.converterIn, rearPorts.converterOut])
    ring(converter, m.light, x, y, z - 10, 12, 7, 21, 'z');
  box(converter, m.black, 616, 363, -3195, 185, 40, 47, 5);
  // Signal receptacle beside the high-current studs. The plug belongs
  // to the body harness so it separates with that assembly.
  box(converter, m.trimEdge, 658, 378, -3182, 30, 21, 33, 3);
  box(converter, m.void, 658, 378, -3165, 24, 15, 2, 1);
  for (const x of [541, 580, 619, 697]) {
    box(converter, m.trimEdge, x, 378, -3193, 32, 27, 42, 3);
    ring(converter, m.dark, x, 378, -3174, 11, 7, 9, 'z', 16);
    cyl(converter, m.brass, x, 378, -3169, 7, 9, 'z', 12);
  }
  for (const [x, z] of [
    [498, -3215],
    [734, -3215],
    [616, -3434],
  ]) {
    const mount = unit('converterBolts');
    const lug = poly(
      [
        [x - 18, z - 18],
        [x + 18, z - 18],
        [x + 19, z + 18],
        [x - 19, z + 18],
      ],
      8,
    );
    hole(lug, x, z, 4);
    shelf(converter, m.al, lug, 305, 10, 1);
    cyl(mount, m.steel, x, 303, z, 3, 25, 'y', 10);
    bolt(mount, x, 316, z, 'y', 4);
  }
}

function distribution({ m, part, unit, box, cyl, ring, pipe, bolt }: ModelTools) {
  const battery = part('agm');
  box(battery, m.black, 451, 371, -364, 271, 166, 173, 7);
  for (const y of [292, 448, 458]) box(battery, m.rubber, 451, y, -364, 278, 10, 180, 4);
  for (const x of [357, 545]) {
    ring(battery, m.black, x, 465, -378, 14, 9, 6);
    cyl(battery, m.dark, x, 469, -378, 9, 21, 'y', 20, 10);
  }
  for (let i = 0; i < 6; i++) {
    box(battery, m.trimEdge, 339 + 45 * i, 369, -277, 5, 148, 5);
    cyl(battery, m.trim, 339 + 45 * i, 464, -426, 13, 4, 'y', 16);
  }
  box(battery, m.light, 449, 370, -276, 147, 97, 2);
  box(battery, m.sensorBlue, 449, 397, -274, 135, 29, 2);
  for (let i = 0; i < 5; i++) box(battery, m.dark, 432, 367 - 7 * i, -274, 99, 2, 2);
  const tray = part('agmTray');
  box(tray, m.dark, 451, 280, -364, 321, 11, 209, 5);
  for (const z of [-458, -270]) {
    box(tray, m.black, 451, 294, z, 308, 22, 6);
    for (let i = 0; i < 18; i++) box(tray, m.black, 313 + 16 * i, 291, z, 4, 19, 19);
  }
  for (const x of [302, 600])
    for (const z of [-454, -274]) ring(tray, m.black, x, 287, z, 14, 5, 17, 'y', 16);
  box(part('agmSupport'), m.steel, 590, 247, -349, 7, 62, 81);
  box(part('agmSupport'), m.steel, 554, 273, -349, 75, 7, 81);
  box(part('agmClamp'), m.steel, 308, 302, -364, 35, 10, 115, 3);
  for (const z of [-406, -322]) bolt(unit('agmFix'), 300, 310, z, 'y', 6);
  pipe(
    part('agmVent'),
    m.rubber,
    [
      [317, 445, -425],
      [292, 445, -425],
      [278, 413, -440],
      [280, 330, -460],
      [274, 274, -479],
      [263, 190, -475],
    ],
    4,
  );
  const distributor = part('batteryBox');
  box(distributor, m.black, 406, 497, -330, 173, 42, 105, 6);
  box(distributor, m.dark, 406, 518, -338, 176, 12, 88, 4);
  box(distributor, m.servoRed, 354, 522, -338, 58, 14, 89, 4);
  for (const direction of [0, Math.PI / 2])
    box(distributor, m.white, 354, 530, -338, 28, 2, 6).rotation.y = direction;
  for (let i = 0; i < 5; i++) {
    const x = 385 + i * 22;
    box(distributor, m.trimEdge, x, 499, -279, 17, 17, 13);
    bolt(distributor, x, 499, -271, 'z', 4);
  }
  // Passenger-side electronics below the cowl, 61_7573.
  const ecu = part('bcp');
  box(ecu, m.black, -393, 260, -622, 185, 272, 46, 8);
  box(ecu, m.dark, -393, 328, -649, 172, 121, 15, 6);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      const x = -457 + 41 * i,
        y = 165 + 51 * j;
      box(ecu, m.trim, x, y, -658, 32, 42, 33, 4);
      box(ecu, m.void, x, y, -674, 26, 37, 4);
      for (let k = 0; k < 6; k++) box(ecu, m.brass, x, y - 13 + k * 5, -676, 14, 1.3, 1.5);
    }
  for (let i = 0; i < 6; i++) {
    const g = unit('miniFuses'),
      y = 285 + 17 * i;
    box(ecu, m.black, -395, y, -657, 41, 15, 9);
    for (const x of [-402, -388]) box(g, m.chrome, x, y, -665, 4, 2, 16);
    box(g, [m.paper, m.adapterBrown, m.brass][i % 3], -395, y, -675, 26, 11, 17, 2);
  }
  // Slotted cable cover. Each row leaves room for the plug strain relief.
  const lid = part('bcpLid');
  for (const y of [136, 191, 243]) box(lid, m.black, -395, y, -686, 180, 10, 12, 2);
  for (const x of [-481, -305]) box(lid, m.dark, x, 187, -667, 8, 116, 49);
  for (const x of [-437, -396, -355]) box(lid, m.black, x, 190, -686, 6, 104, 10, 1);
  for (const x of [-478, -309]) box(lid, m.dark, x, 191, -694, 9, 16, 6, 1);
}

function batteryHarness({ m, part, box, ring, pipe, bolt }: ModelTools) {
  const trunk = part('underfloorPlus');
  // 61_7669. The rear junction lives ahead of the converter and
  // above the axle. Each leg follows the tunnel over the tank shoulder.
  box(trunk, m.black, 541, 356, -3056, 147, 44, 86, 8);
  for (let i = 0; i < 7; i++) box(trunk, m.dark, 483 + 19 * i, 379, -3056, 8, 6, 66);
  // The sleeve starts at the end of the converter stud. The insulated
  // cable comes out of the sleeve and enters the rear junction box.
  const [bx, by, bz] = rearPorts.board;
  ring(trunk, m.trim, bx, by, bz + 5, 11, 7.2, 14, 'z', 18);
  ring(trunk, m.light, bx, by, bz + 10, 11.6, 8, 3, 'z', 18);
  pipe(
    trunk,
    m.servoRed,
    [
      [bx, by, bz + 10],
      [619, 378, -3133],
      [590, 359, -3106],
      [572, 358, -3090],
    ],
    8,
  );
  for (const s of [-1, 1]) {
    const x = 434 + s * 38;
    const inletZ = -376 + 20 * s;
    const outletZ = -342 + 13 * s;
    // Keep both runs aft of the steering motor on the climb, then
    // pass through the low opening to the right of the steering shaft.
    // They turn beneath the battery tray and rise inside the vent hose.
    pipe(
      trunk,
      m.rubber,
      [
        [541 + 42 * s, 355, -3014],
        [540 + 42 * s, 350, -2960],
        [546 + 42 * s, 300, -2855],
        [523 + 42 * s, 226, -2715],
        [x, 145, -2490],
        [x, 85, -2210],
        [x, 67, -1950],
        [x, 18, -1880],
        [x, -85, -1800],
        [x, -125, -1600],
        [x, -125, -1550],
        [x, -125, -1320],
        [x, -125, -1010],
        [x, -125, -860],
        [x, -125, -787],
        [x, -115, -699],
        [x, -60, -669],
        [x + 40, 57, -686],
        [448 + 21 * s, 73, -628],
        [432 + 18 * s, 45, -576],
        [407 + 22 * s, 84, -508],
        [385 + 23 * s, 151, -499],
        [350 + 28 * s, 228, -492],
        [320 + 9 * s, 245, -335 + 25 * s],
        [235, 253, -336 + 21 * s],
        [228, 319, inletZ],
        [264 + 19 * s, 391, inletZ],
        [300, 428, inletZ],
        [300, 458, inletZ],
      ],
      9,
    );
    for (const [z, y] of [
      [-787, -125],
      [-1010, -125],
      [-1320, -125],
      [-1550, -125],
      [-2210, 85],
      [-2490, 145],
    ]) {
      ring(trunk, m.dark, x, y, z, 12, 9, 16, 'z', 12);
      box(trunk, m.black, x + 13 * s, y, z, 19, 6, 15, 2);
      bolt(trunk, x + 18 * s, y + 3, z, 'y', 4);
    }
    // Incoming cables plug into the underside of the separator. Its two
    // side outlets feed opposite sides of the power distribution module.
    ring(trunk, m.black, 300, 463, inletZ, 11.5, 8.5, 12, 'y', 16);
    ring(trunk, m.trim, 282, 488, outletZ, 10.5, 7.5, 10, 'x', 16);
    const [px, py, pz] = s === 1 ? gearboxPorts.dcRight : gearboxPorts.dcLeft;
    pipe(
      trunk,
      s === 1 ? m.black : m.servoRed,
      [
        [277, 488, outletZ],
        [240 + 18 * s, 488, outletZ],
        [245 + 23 * s, 466, -250 + 16 * s],
        [323, 421, -195 + 18 * s],
        [444 + 50 * s, 358, -158],
        [458 + 53 * s, 311, -97],
        [458 + 53 * s, 272, -3],
        [458 + 53 * s, 224, 53],
        [px, py + 33, pz],
        [px, py + 14, pz],
      ],
      8,
    );
    ring(trunk, m.black, px, py + 8, pz, 13, 6.4, 14, 'y', 18);
    ring(trunk, m.light, px, py + 4, pz, 13.5, 9.5, 3, 'y', 18);
  }
  const separator = part('separator48');
  box(separator, m.black, 313, 487, -362, 52, 36, 95, 5);
  box(separator, m.gearboxTeal, 313, 506, -362, 46, 10, 52, 3);
  pipe(
    part('plus12'),
    m.servoRed,
    [
      [357, 469, -378],
      [340, 480, -405],
      [310, 493, -402],
      [313, 493, -377],
    ],
    7,
  );
  ring(part('plus12'), m.brass, 357, 474, -378, 14, 9, 8);
  const ibs = part('ibsLead');
  ring(ibs, m.steel, 545, 474, -378, 14, 9, 9);
  box(ibs, m.rubber, 546, 475, -345, 47, 18, 40, 3);
  box(ibs, m.sensorBlue, 566, 478, -333, 16, 15, 27, 2);
  pipe(
    ibs,
    m.black,
    [
      [545, 473, -378],
      [545, 475, -332],
      [595, 466, -313],
      [610, 435, -305],
      [604, 408, -268],
    ],
    7,
  );
  pipe(
    part('plus48'),
    m.servoRed,
    [rearPorts.positive, [437, 394, -3346], [472, 402, -3292], [477, 399, -3160], [492, 377, -3083]],
    8,
  );
  pipe(
    part('minus48'),
    m.rubber,
    [rearPorts.negative, [440, 394, -3254], [449, 360, -3213], [409, 313, -3184], [366, 303, -3194]],
    8,
  );
  pipe(
    part('earth48'),
    m.black,
    [rearPorts.ground, [711, 371, -3133], [739, 351, -3151], [734, 315, -3215]],
    7,
  );
  ring(part('earth48'), m.steel, 734, 316, -3215, 11, 4, 4);
  ring(part('minus48'), m.steel, 366, 302, -3194, 12, 5, 3);
}
