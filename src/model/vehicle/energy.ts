import type { ModelTools } from '../model.ts';

// The coolant couplings on 17_1822 set the position of both rear units.
// Distances between assemblies and the routes between clips are schematic.
export function energy(api: ModelTools) {
  rearStorage(api);
  distribution(api);
  batteryHarness(api);
}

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
  face,
}: ModelTools) {
  const battery = part('battery48');
  const cover = poly(
    [
      [-242, 76],
      [-242, 190],
      [-227, 214],
      [-190, 224],
      [-104, 224],
      [-67, 214],
      [-52, 190],
      [-52, 76],
    ],
    14,
  );
  face(battery, m.steel, cover, -2550, 315, 3);
  for (const z of [-2549, -2241]) {
    face(battery, m.dark, cover, z, 7);
    for (const x of [-231, -63]) for (const y of [92, 122, 152, 182]) bolt(battery, x, y, z + 8, 'z', 4);
  }
  for (const y of [74, 82, 95]) box(battery, m.light, -147, y, -2392, 196, 5, 326, 2);
  for (const x of [-242, -52])
    for (let i = 0; i < 6; i++) box(battery, m.al, x, 115 + i * 11, -2392, 5, 3, 308);
  box(battery, m.black, -147, 163, -2231, 146, 69, 13, 6);
  box(battery, m.white, -143, 225, -2310, 79, 2, 64);
  for (let i = 0; i < 7; i++) box(battery, m.trim, -157 + i * 5, 226.2, -2306, i % 2 ? 1 : 3, 1, 29);
  for (const x of [-180, -114]) {
    ring(battery, m.al, x, 86, -2227, 13, 7.5, 16, 'z');
    ring(battery, m.brass, x, 86, -2220, 11, 7, 5, 'z');
  }
  for (const x of [-193, -101]) {
    cyl(battery, x === -101 ? m.servoRed : m.rubber, x, 160, -2218, 17, 18, 'z', 16);
    bolt(battery, x, 160, -2207, 'z', 6);
  }
  box(battery, m.gearboxTeal, -147, 167, -2219, 32, 19, 23, 3);
  const tray = part('hybridTray');
  const pan = poly(
    [
      [-273, -2228],
      [-267, -2565],
      [-234, -2590],
      [-46, -2590],
      [-22, -2550],
      [-22, -2205],
      [-76, -2186],
      [-238, -2186],
    ],
    18,
  );
  slot(pan, -144, -2263, 126, 60, 8);
  slot(pan, -144, -2518, 135, 61, 8);
  for (const x of [-257, -37])
    for (const z of [-2527, -2262]) {
      hole(pan, x, z, 5);
      bolt(unit('hybridBolts'), x, 67, z, 'y', 6);
    }
  shelf(tray, m.steel, pan, 53, 9, 1);
  for (const x of [-249, -45]) {
    box(tray, m.dark, x, 69, -2390, 6, 26, 312);
    box(tray, m.light, x, 80, -2390, 10, 5, 312);
  }
  for (const x of [-207, -87]) box(tray, m.dark, x, 67, -2390, 15, 10, 284);
  for (const [x, z] of [
    [-273, -2308],
    [-22, -2448],
    [-147, -2588],
  ]) {
    ring(tray, m.dark, x, 58, z, 20, 6, 11);
    bolt(unit('hybridBolts'), x, 68, z, 'y', 7);
  }
  const rail = part('hybridRail');
  face(
    rail,
    m.dark,
    poly(
      [
        [-256, 64],
        [-256, 195],
        [-239, 219],
        [-192, 232],
        [-102, 232],
        [-55, 219],
        [-38, 195],
        [-38, 64],
        [-45, 64],
        [-45, 193],
        [-60, 213],
        [-104, 225],
        [-190, 225],
        [-234, 213],
        [-249, 193],
        [-249, 64],
      ],
      5,
    ),
    -2413,
    39,
    1,
  );
  for (const [x, z] of [
    [-262, -2394],
    [-33, -2413],
    [-33, -2374],
  ]) {
    box(rail, m.steel, x, 66, z, 33, 7, 39, 3);
    bolt(unit('hybridClamps'), x, 72, z, 'y', 5);
  }
  pipe(
    part('batteryVent'),
    m.rubber,
    [
      [-63, 114, -2232],
      [-63, 114, -2203],
      [-50, 95, -2187],
      [-31, 93, -2168],
      [-30, 34, -2168],
    ],
    6,
  );
  cyl(part('batteryVent'), m.black, -30, 49, -2168, 12, 16);

  const converter = part('converter48');
  box(converter, m.dark, 260, 86, -2355, 206, 43, 243, 12);
  box(converter, m.al, 260, 106, -2355, 213, 13, 252, 6);
  box(converter, m.steel, 260, 115, -2355, 204, 15, 240, 7);
  for (const x of [214, 306]) for (const z of [-2410, -2310]) box(converter, m.al, x, 123, z, 81, 8, 88, 4);
  for (let i = 0; i < 17; i++) box(converter, m.steel, 178 + i * 10, 66, -2355, 4, 11, 205);
  for (const x of [236, 293]) ring(converter, m.light, x, 85, -2227, 12, 7, 21, 'z');
  box(converter, m.black, 260, 128, -2250, 185, 40, 47, 5);
  for (const x of [185, 224, 263, 302, 341]) {
    box(converter, m.trimEdge, x, 143, -2248, 32, 27, 42, 3);
    cyl(converter, m.brass, x, 143, -2224, 8, 9, 'z', 12);
  }
  for (const [x, z] of [
    [142, -2270],
    [378, -2270],
    [260, -2489],
  ]) {
    ring(converter, m.al, x, 75, z, 17, 4, 12);
    box(converter, m.al, x, 76, z, 39, 9, 42, 4);
    bolt(unit('converterBolts'), x, 85, z, 'y', 4);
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
  box(part('bcpLid'), m.black, -393, 183, -686, 186, 122, 13, 4);
  for (const x of [-481, -305]) box(part('bcpLid'), m.dark, x, 183, -664, 8, 116, 43);
}

function batteryHarness({ m, part, box, cyl, ring, pipe }: ModelTools) {
  const trunk = part('underfloorPlus');
  // Two sheathed branches rejoin at the rear distribution block.
  box(trunk, m.black, 112, 140, -2196, 126, 47, 76, 8);
  for (let i = 0; i < 6; i++) box(trunk, m.dark, 65 + 18 * i, 164, -2196, 7, 4, 58);
  pipe(
    trunk,
    m.servoRed,
    [
      [263, 143, -2222],
      [249, 143, -2195],
      [174, 143, -2195],
    ],
    8,
  );
  for (const s of [-1, 1]) {
    const x = 434 + s * 38;
    pipe(
      trunk,
      m.rubber,
      [
        [113 + 31 * s, 140, -2171],
        [130 + 36 * s, 131, -2073],
        [x, 67, -1950],
        [x, 18, -1880],
        [x, -85, -1800],
        [x, -125, -1600],
        [x, -125, -1090],
        [x, -125, -705],
        [x, -60, -576],
        [x, 139, -513],
        [x, 235, -491],
        [361 + 24 * s, 246, -475],
        [313, 405, -419 + 28 * s],
        [313, 491, -365 + 23 * s],
      ],
      9,
    );
    for (let z = -700; z >= -1600; z -= 150) cyl(trunk, m.dark, x, -125, z, 12, 18, 'z', 10);
    const pin = 453 + 27 * s;
    pipe(
      trunk,
      s === 1 ? m.black : m.servoRed,
      [
        [311, 490, -365 + 23 * s],
        [286, 457, -315 + 23 * s],
        [290, 348, -226 + 21 * s],
        [308, 307, 3 + 20 * s],
        [pin, 252, 78],
        [pin, 174, 78],
      ],
      8,
    );
    cyl(trunk, m.black, pin, 191, 78, 13, 22);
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
    [
      [-101, 160, -2210],
      [-80, 166, -2185],
      [19, 150, -2193],
      [60, 141, -2193],
    ],
    8,
  );
  pipe(
    part('minus48'),
    m.rubber,
    [
      [-193, 160, -2210],
      [-205, 150, -2180],
      [-256, 93, -2201],
      [-273, 68, -2308],
    ],
    8,
  );
  pipe(
    part('earth48'),
    m.black,
    [
      [341, 143, -2221],
      [369, 132, -2207],
      [384, 103, -2234],
      [378, 85, -2270],
    ],
    7,
  );
}
