import type { ModelTools } from '../model.ts';

// The tank and sender share a true aperture. The tunnel below the narrow
// bridge leaves space for the longitudinal shaft and downstream exhaust.
const pumpX = -269,
  pumpZ = -2105;
export function fuel(api: ModelTools) {
  tank(api);
  filling(api);
  pump(api);
  ventilation(api);
  fuelLines(api);
}
function tank({ m, part, unit, box, cyl, ring, poly, hole, shelf, across, bolt }: ModelTools) {
  const vessel = part('saddleTank');
  for (const s of [-1, 1]) {
    const shape = poly(
      [
        [100 + s * 230, -2048],
        [100 + s * 220, -1961],
        [100 + s * 318, -1929],
        [100 + s * 462, -1929],
        [100 + s * 553, -2015],
        [100 + s * 568, -2205],
        [100 + s * 521, -2365],
        [100 + s * 446, -2443],
        [100 + s * 314, -2467],
        [100 + s * 224, -2405],
        [100 + s * 230, -2310],
      ],
      53,
    );
    if (s < 0) hole(shape, pumpX, pumpZ, 84, 84, 48);
    shelf(vessel, m.black, shape, -185, 144, 13);
    shelf(vessel, m.trimEdge, shape, -102, 11, 15);
    for (const z of [-2010, -2324]) {
      const x = 100 + s * 331;
      if (s > 0 || z < -2200) {
        ring(vessel, m.trimEdge, x, -26, z, 46, 34, 11);
        cyl(vessel, m.black, x, -25, z, 34, 8);
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 100 + s * (260 + i * 42);
      box(vessel, m.black, x, -193, -2184, 27, 22, 339, 10);
      box(vessel, m.black, x, -31, -2230, 22, 14, 59, 7);
    }
    for (const [offset, z] of [
      [255, -2312],
      [490, -2185],
      [280, -2009],
    ]) {
      const x = 100 + s * offset;
      box(vessel, m.dark, x, -26, z, 54, 10, 42, 4);
      box(unit('tankPads'), m.rubber, x, -17, z, 43, 8, 35);
    }
  }
  // The floor above the transmission tunnel rises between both lobes.
  box(vessel, m.black, 100, -2, -2228, 464, 27, 258, 13);
  for (const x of [-116, 316]) box(vessel, m.black, x, -48, -2228, 64, 96, 274, 27);
  for (const z of [-2308, -2248, -2188, -2128]) box(vessel, m.black, 100, 6, z, 403, 19, 24, 9);
  const strap = part('tankStrap');
  across(
    strap,
    m.dark,
    poly(
      [
        [-1949, -46],
        [-1959, -48],
        [-2009, -197],
        [-2366, -197],
        [-2435, -74],
        [-2445, -71],
        [-2371, -205],
        [-2003, -205],
      ],
      8,
    ),
    454,
    37,
    1,
  );
  for (const [z, y] of [
    [-1946, -48],
    [-2442, -72],
  ]) {
    box(strap, m.steel, 454, y, z, 47, 5, 39);
    bolt(unit('tankFix'), 454, y - 7, z, 'y', 6, -1);
  }
  for (const [x, z] of [
    [-214, -1919],
    [-226, -2463],
    [662, -2137],
  ]) {
    box(vessel, m.black, x, -94, z, 71, 16, 76, 6);
    ring(unit('tankFix'), m.steel, x, -107, z, 10, 4, 12, 'y', 6);
  }
}

function filling({ m, part, unit, box, cyl, ring, pipe, bolt }: ModelTools) {
  const upper = part('fillerNeck');
  pipe(
    upper,
    m.steel,
    [
      [-717, 377, -2567],
      [-640, 377, -2567],
      [-583, 322, -2530],
      [-568, 172, -2485],
      [-576, 74, -2434],
      [-542, 0, -2370],
      [-510, -44, -2350],
      [-490, -77, -2350],
    ],
    20,
  );
  pipe(
    upper,
    m.dark,
    [
      [-686, 349, -2567],
      [-649, 339, -2567],
      [-609, 313, -2530],
      [-591, 171, -2485],
      [-599, 74, -2434],
      [-575, 7, -2384],
      [-503, -42, -2326],
      [-357, -34, -2326],
    ],
    8,
  );
  for (const [y, z, x] of [
    [171, -2485, -580],
    [74, -2434, -587],
  ])
    box(unit('tankClips'), m.dark, x, y, z, 53, 13, 22, 5);
  for (const [x, y, z] of [
    [-582, 312, -2528],
    [-550, 23, -2394],
  ]) {
    box(upper, m.steel, x, y, z, 46, 13, 70, 6);
    bolt(unit('fillerFix'), x, y, z + 37, 'z', 6);
  }
  pipe(
    part('fillerHose'),
    m.rubber,
    [
      [-490, -77, -2350],
      [-477, -99, -2350],
      [-445, -105, -2350],
      [-361, -105, -2350],
    ],
    21,
  );
  const clamp = unit('fillerFix');
  ring(clamp, m.light, -458, -104, -2350, 24, 20, 13, 'x');
  box(clamp, m.steel, -458, -81, -2350, 15, 12, 22, 3);
  bolt(clamp, -458, -81, -2338, 'z', 4);
  const well = part('flapBox');
  cyl(well, m.rubber, -677, 377, -2567, 77, 18, 'x');
  ring(well, m.black, -704, 377, -2567, 79, 71, 48, 'x');
  ring(well, m.dark, -730, 377, -2567, 85, 72, 8, 'x');
  ring(upper, m.light, -708, 377, -2567, 32, 20, 27, 'x');
  const cap = part('fillerCap');
  cyl(cap, m.black, -723, 377, -2567, 35, 23, 'x');
  ring(cap, m.trimEdge, -735, 377, -2567, 36, 32, 6, 'x');
  box(cap, m.dark, -743, 377, -2567, 28, 63, 14, 5);
  pipe(
    cap,
    m.rubber,
    [
      [-740, 377, -2537],
      [-749, 310, -2557],
      [-735, 289, -2606],
      [-735, 356, -2642],
    ],
    3,
  );
  cyl(well, m.dark, -733, 377, -2651, 9, 92);
  box(part('flapDoor'), m.steel, -821, 377, -2651, 180, 180, 14, 7);
  box(part('flapDoor'), m.black, -790, 377, -2640, 114, 42, 14, 6);
}

function pump({ m, part, unit, box, cyl, ring, pipe, socket }: ModelTools) {
  const motor = part('fuelModule'),
    x = pumpX,
    z = pumpZ;
  cyl(motor, m.white, x, -147, z, 65, 84);
  for (let i = 0; i < 24; i++) {
    const a = (2 * Math.PI * i) / 24;
    box(motor, m.light, x + 65 * Math.sin(a), -154, z + 65 * Math.cos(a), 4, 56, 4);
  }
  cyl(motor, m.steel, x, -104, z, 29, 106);
  for (const dx of [-46, 46]) {
    cyl(motor, m.chrome, x + dx, -75, z, 4, 98);
    for (let i = 0; i < 9; i++) cyl(motor, m.dark, x + dx, -100 + i * 7, z, 7, 2, 'y', 10);
  }
  pipe(
    motor,
    m.rubber,
    [
      [x, -65, z],
      [x, -50, z + 29],
      [x + 36, -73, z + 43],
      [x + 35, -30, z + 35],
    ],
    6,
  );
  box(motor, m.rubber, x, -129, z - 63, 39, 58, 18, 4);
  pipe(
    motor,
    m.steel,
    [
      [x, -128, z - 64],
      [x + 24, -118, z - 90],
      [x + 58, -81, z - 158],
    ],
    3,
  );
  box(motor, m.black, x + 66, -81, z - 157, 58, 29, 43, 10);
  ring(part('saddleTank'), m.dark, x, -25, z, 108, 81, 8);
  ring(part('pumpSeal'), m.rubber, x, -19, z, 94, 83, 5);
  cyl(motor, m.white, x, -12, z, 89, 13);
  ring(motor, m.light, x, -3, z, 74, 67, 13);
  box(motor, m.black, x - 13, 1, z - 19, 50, 24, 27, 5);
  box(motor, m.sensorBlue, x - 13, 13, z - 19, 36, 9, 18);
  box(motor, m.void, x - 13, 17.5, z - 19, 27, 1, 13);
  socket('rear-fuel-module', motor, x - 13, 18, z - 19, -Math.PI / 2);
  // Beneath the service lid the two protected runs remain attached to
  // the delivery unit when its external harness is removed.
  box(motor, m.black, x - 13, -21, z - 19, 27, 8, 14, 2);
  pipe(
    motor,
    m.rubber,
    [
      [x - 6, -25, z - 19],
      [x - 6, -36, z - 17],
      [x + 6, -42, z - 6],
      [x + 7, -51, z - 6],
    ],
    2.8,
  );
  pipe(
    motor,
    m.black,
    [
      [x - 20, -25, z - 19],
      [x - 20, -36, z - 19],
      [x - 24, -52, z - 44],
      [x - 10, -83, z - 62],
      [x - 10, -100, z - 64],
    ],
    2.2,
  );
  cyl(motor, m.white, x + 35, 5, z + 35, 11, 25);
  const lock = part('pumpRing');
  ring(lock, m.steel, x, -4, z, 100, 82, 12);
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9;
    box(lock, m.al, x + 96 * Math.sin(a), 5, z + 96 * Math.cos(a), 15, 13, 9).rotation.y = a;
  }
  const controller = part('ifm');
  box(controller, m.dark, -410, 34, -2181, 89, 32, 104, 6);
  for (let i = 0; i < 10; i++) box(controller, m.al, -444 + 7 * i, 51, -2181, 3, 7, 77);
  // Two independent receptacles on the forward edge of the IFM
  // (16_1523). The loom routing and connector sizes are approximate.
  for (const [id, cx] of [
    ['rear-ifm-in', -427],
    ['rear-ifm-out', -393],
  ] as const) {
    box(controller, m.black, cx, 36, -2123, 30, 20, 20, 3);
    box(controller, m.void, cx, 36, -2113, 24, 14, 2, 1);
    box(controller, m.dark, cx, 46, -2120, 13, 3, 10, 1);
    socket(id, controller, cx, 36, -2112);
  }
  box(unit('ifmMount'), m.black, -410, 15, -2181, 102, 7, 143, 3);
  for (const dz of [-64, 64]) cyl(unit('ifmMount'), m.rubber, -410, 24, -2181 + dz, 9, 13, 'y', 6);
}

function ventilation({ m, part, unit, box, cyl, pipe }: ModelTools) {
  const filter = part('charcoal');
  for (const x of [535, 620]) {
    cyl(filter, m.black, x, -63, -2520, 47, 180, 'z');
    for (const z of [-2580, -2510, -2460]) cyl(filter, m.dark, x, -63, z, 49, 7, 'z');
    cyl(filter, m.dark, x, -63, -2428, 17, 26, 'z');
    const ear = x === 535 ? 470 : 685;
    box(filter, m.black, ear, -62, -2510, 59, 12, 40, 5);
    cyl(unit('charcoalNuts'), m.steel, ear, -72, -2510, 7, 9, 'y', 6);
  }
  box(filter, m.trimEdge, 578, -63, -2520, 92, 81, 176, 10);
  box(part('charcoalCap'), m.dark, 578, -63, -2615, 175, 89, 15, 7);
  pipe(
    part('ventPipe'),
    m.rubber,
    [
      [620, -63, -2415],
      [674, -48, -2390],
      [689, 16, -2411],
      [690, 109, -2472],
      [692, 215, -2527],
      [664, 242, -2566],
    ],
    7,
  );
  pipe(
    part('vapourPipe'),
    m.black,
    [
      [-66, 4, -2221],
      [-29, 30, -2219],
      [168, 31, -2219],
      [247, 34, -2245],
      [381, 22, -2304],
      [486, 11, -2391],
      [552, -16, -2420],
      [578, -44, -2435],
    ],
    7,
  );
  for (const [x, y, z] of [
    [689, 16, -2411],
    [690, 109, -2472],
    [-29, 30, -2219],
    [168, 31, -2219],
    [381, 22, -2304],
  ])
    box(unit('vapourClips'), m.dark, x, y, z, 24, 19, 17, 5);
}

function fuelLines({ m, part, unit, pipe, cyl, box, bolt }: ModelTools) {
  pipe(
    part('tankFeed'),
    m.steel,
    [
      [-234, 14, -2070],
      [-234, 31, -2031],
      [-235, 18, -1951],
      [-247, -84, -1860],
      [-248, -155, -1792],
      [-248, -155, -1620],
      [-248, -155, -1200],
      [-248, -155, -780],
      [-248, -155, -648],
    ],
    6,
  );
  pipe(
    part('purgeFloor'),
    m.dark,
    [
      [535, -63, -2416],
      [534, -28, -2380],
      [539, 0, -2240],
      [518, 4, -2054],
      [438, -25, -1938],
      [324, 45, -1898],
      [246, 30, -1898],
      [-80, 5, -1898],
      [-252, -113, -1860],
      [-274, -155, -1792],
      [-274, -155, -1620],
      [-274, -155, -1200],
      [-274, -155, -780],
      [-274, -155, -648],
    ],
    5,
  );
  pipe(
    part('frontFeed'),
    m.rubber,
    [
      [-248, -155, -648],
      [-248, -155, -584],
      [-282, -121, -509],
      [-302, 36, -413],
      [-305, 301, -351],
      [-307, 380, -275],
      [-286, 389, 97],
      [-259, 376, 185],
      [-161, 376, 185],
    ],
    6.5,
  );
  pipe(
    part('purgeFront'),
    m.rubber,
    [
      [-274, -155, -648],
      [-274, -155, -584],
      [-308, -121, -509],
      [-328, 36, -413],
      [-331, 301, -351],
      [-333, 363, -275],
      [-318, 348, 119],
      [-303, 324, 207],
      [-260, 318, 206],
    ],
    5.8,
  );
  const sender = part('feedPressure');
  cyl(sender, m.black, -248, -155, -648, 13, 65, 'z');
  cyl(sender, m.steel, -248, -137, -648, 11, 22, 'y', 6);
  box(sender, m.sensorGreen, -248, -118, -648, 23, 22, 26, 3);
  const bracket = unit('feedBracket');
  box(bracket, m.steel, -229, -172, -648, 66, 5, 33);
  box(bracket, m.steel, -199, -153, -648, 5, 40, 33);
  bolt(unit('feedBracket'), -199, -151, -648, 'x', 5);
  for (const z of [-1750, -1510, -1270, -1030, -790])
    box(unit('floorRetainers'), m.black, -261, -155, z, 52, 19, 16, 4);
  for (const x of [246, -80])
    box(unit('floorRetainers'), m.black, x, x === 246 ? 30 : 5, -1898, 19, 16, 22, 4);
  for (const [x, y, z] of [
    [-261, -155, -584],
    [-295, -121, -509],
    [-315, 36, -413],
    [-318, 301, -351],
  ])
    box(unit('lineRetainers'), m.black, x, y, z, 52, 19, 19, 5);
  const guard = part('feedGuard');
  box(guard, m.al, -262, -175, -760, 92, 4, 183, 2);
  for (const x of [-307, -217]) box(guard, m.al, x, -164, -760, 4, 25, 183);
  for (const [x, z] of [
    [-295, -689],
    [-229, -689],
    [-262, -831],
  ])
    cyl(unit('guardNuts'), m.black, x, -182, z, 8, 12, 'y', 6);
}
