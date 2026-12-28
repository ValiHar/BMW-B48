import type { ModelTools } from '../model.ts';
import type { Point2 } from '../types.ts';

// 18_1919 and 51_Z645. Estimated centreline in the AWD installation.
// The filter outlet and the joints are shared with the engine-side model.
export function exhaustLine(api: ModelTools) {
  catalystPipe(api);
  silencer(api);
  floorShields(api);
}

function catalystPipe({ unit, m, cyl, pipe, ring, box, bolt }: ModelTools) {
  const cat = unit('underfloorCatalyst');
  // Position 03 is the existing 70 mm clamp on the particulate filter
  // (18_1953:04). Start at the end of its flexible outlet.
  ring(cat, m.steel, 311, 217, -185, 35, 27, 19, 'x', 22);
  ring(cat, m.light, 306, 217, -185, 37, 34, 4, 'x', 22);
  pipe(
    cat,
    m.steel,
    [
      [319, 217, -185],
      [351, 217, -195],
      [372, 209, -232],
      [353, 201, -284],
      [286, 179, -334],
      [238, 151, -409],
      [220, 100, -498],
      [220, 20, -572],
      [220, -75, -634],
      [220, -117, -690],
      [220, -124, -751],
    ],
    31,
  );
  // Tapered cones, peripheral weld seams and a stepped shell.
  for (const [z, r0, r1, d, mat] of [
    [-777, 31, 61, 54, m.iron],
    [-860, 61, 63, 112, m.steel],
    [-983, 63, 60, 134, m.steel],
    [-1079, 60, 30, 58, m.iron],
  ] as const)
    cyl(cat, mat, 220, -124, z, r0, d, 'z', 28, r1);
  for (const [z, r] of [
    [-740, 32],
    [-752, 32],
    [-803, 62],
    [-914, 64],
    [-1049, 61],
    [-1108, 31],
    [-1122, 31],
  ])
    ring(cat, m.light, 220, -124, z, r + 1.5, r - 2, 5, 'z', 24);
  pipe(
    cat,
    m.steel,
    [
      [220, -124, -1107],
      [229, -124, -1225],
      [228, -128, -1295],
      [238, -127, -1380],
      [238, -124, -1515],
    ],
    30,
  );

  const coupling = unit('exhaustSleeve');
  ring(coupling, m.iron, 238, -124, -1515, 33, 30, 70, 'z', 26);
  for (const z of [-1536, -1494]) {
    ring(coupling, m.steel, 238, -124, z, 35, 33, 12, 'z', 24);
    for (const x of [225, 251]) box(coupling, m.steel, x, -159, z, 8, 18, 16, 2);
    cyl(coupling, m.dark, 238, -162, z, 4, 43, 'x', 12);
    bolt(coupling, 258, -162, z, 'x', 7);
  }
}

// The pipe passes the centre bearing on the left, then drops below the
// rear half-shaft. The two hanger pins leave the ends of the transverse box.
function silencer({ unit, m, box, cyl, ring, pipe, poly, face, shelf, hole }: ModelTools) {
  const rear = unit('rearSilencer');
  pipe(
    rear,
    m.steel,
    [
      [238, -124, -1515],
      [238, -124, -1675],
      [232, -121, -1818],
      [216, -124, -1956],
      [216, -124, -2315],
      [221, -132, -2420],
      [260, -175, -2563],
      [311, -193, -2710],
      [334, -196, -2855],
      [364, -176, -2985],
      [407, -137, -3070],
      [413, -123, -3175],
      [413, -120, -3270],
    ],
    30,
  );
  for (const [z, r] of [
    [-3236, 35],
    [-3248, 39],
    [-3258, 43],
  ])
    ring(rear, m.steel, 413, -120, z, r, 29, 13, 'z', 20);

  const perimeter: Point2[] = [
    [-380, -3475],
    [-367, -3520],
    [-320, -3546],
    [509, -3546],
    [563, -3518],
    [580, -3460],
    [580, -3310],
    [549, -3265],
    [462, -3252],
    [-309, -3252],
    [-365, -3276],
    [-380, -3324],
  ];
  shelf(rear, m.dark, poly(perimeter, 26), -134, 7);
  box(rear, m.steel, 100, -120, -3400, 943, 161, 277, 49);
  for (const x of [-339, -292, -220, -148, -76, -4, 68, 140, 212, 284, 356, 428, 500, 543]) {
    const span = x < -312 || x > 510 ? 174 : 217;
    box(rear, m.light, x, -42, -3400, 16, 11, span, 5);
    box(rear, m.steel, x, -198, -3400, 18, 10, span, 5);
    for (const side of [-1, 1]) {
      box(rear, m.light, x, -119, -3400 + side * 136, 15, 99, 10, 4);
      pipe(
        rear,
        m.steel,
        [
          [x, -43, -3400 + side * 99],
          [x, -50, -3400 + side * 120],
          [x, -73, -3400 + side * 136],
        ],
        7,
      );
    }
  }
  for (const side of [-1, 1]) {
    const end = 100 + side * 464;
    box(rear, m.iron, end, -120, -3400, 16, 146, 247, 8);
    box(rear, m.steel, end + 8 * side, -120, -3400, 10, 129, 231, 5);
    const pin = 100 + side * 545;
    pipe(
      rear,
      m.steel,
      [
        [end, -131, -3370],
        [end + side * 28, -130, -3370],
        [end + side * 49, -109, -3365],
        [pin, -108, -3365],
      ],
      7,
    );
    cyl(rear, m.dark, pin, -108, -3365, 10, 5, 'x', 12);
    // Paired cut-outs preserve the two elastic load paths around the pins.
    const hanger = unit('silencerRubbers');
    const outline = poly(
      [
        [-32, -118],
        [-23, -136],
        [19, -136],
        [32, -118],
        [32, -69],
        [20, -49],
        [-26, -49],
        [-32, -71],
      ],
      11,
    );
    for (const y of [-108, -71]) hole(outline, 0, y, 7.3, 7.3, 14);
    hole(outline, 0, -89, 18, 7, 18);
    const rubber = face(hanger, m.rubber, outline, 0, 28);
    rubber.rotation.y = Math.PI / 2;
    rubber.position.set(pin - side * 11 - 14, 0, -3365);
    for (const y of [-108, -71]) ring(hanger, m.black, pin - side * 11, y, -3365, 15, 7, 34, 'x', 16);
    const bracket = unit(side > 0 ? 'silencerLeft' : 'silencerRight');
    const q = poly(
      [
        [-30, -33],
        [29, -33],
        [42, 4],
        [25, 32],
        [-32, 28],
      ],
      7,
    );
    hole(q, 0, 0, 4.4, 4.4, 14);
    const upper = shelf(bracket, m.dark, q, -21, 6);
    upper.position.x = pin + side * 48;
    upper.position.z = -3365;
    pipe(
      bracket,
      m.steel,
      [
        [pin - side * 29, -71, -3365],
        [pin + side * 22, -71, -3365],
        [pin + side * 44, -62, -3365],
        [pin + side * 44, -20, -3365],
      ],
      7,
    );
    const nut = unit('silencerNuts');
    ring(nut, m.steel, pin + side * 48, -23, -3365, 10, 4.2, 3, 'y', 14);
    ring(nut, m.light, pin + side * 48, -28, -3365, 7.8, 4, 8, 'y', 6);
  }
  // The cut end turns down behind the bumper.
  pipe(
    rear,
    m.steel,
    [
      [560, -121, -3463],
      [600, -122, -3464],
      [641, -128, -3483],
      [662, -153, -3526],
      [662, -180, -3555],
    ],
    30,
  );
  const lip = ring(rear, m.steel, 662, -182, -3557, 32, 28, 12, 'z', 24);
  lip.rotation.x = Math.atan2(29, 27);
  const bore = cyl(rear, m.void, 662, -176, -3551, 28, 2, 'z', 24);
  bore.rotation.x = lip.rotation.x;
}

function floorShields({ unit, m, box, ring, poly, hole, slot, face, shelf, pipe }: ModelTools) {
  const wall = unit('bulkheadHeat');
  const panel = poly(
    [
      [-178, 36],
      [-158, 122],
      [-113, 145],
      [-110, 204],
      [-39, 241],
      [23, 229],
      [11, 199],
      [4, 82],
      [103, 87],
      [109, 232],
      [262, 240],
      [306, 214],
      [321, 161],
      [259, 152],
      [239, 203],
      [123, 198],
      [123, 72],
      [56, 55],
      [18, 39],
    ],
    14,
  );
  for (const [x, y] of [
    [-145, 95],
    [-53, 209],
    [265, 196],
  ])
    hole(panel, x, y, 6, 6, 14);
  face(wall, m.al, panel, -558, 4);
  for (const y of [81, 107, 134]) box(wall, m.light, -62, y, -552, 118, 8, 10, 4);
  pipe(
    wall,
    m.light,
    [
      [116, 164, -552],
      [117, 194, -552],
      [130, 212, -552],
      [217, 212, -552],
    ],
    5,
  );

  // Thin pressed U sections follow the converter and tank tunnel.
  // Leave the axial centre clear for the shaft and its support bearing.
  function arch(
    group: typeof wall,
    left: number,
    right: number,
    top: number,
    bottom: number,
    start: number,
    end: number,
  ) {
    const edge: Point2[] = [
      [left - 24, bottom],
      [left, bottom],
      [left + 5, top - 29],
      [left + 28, top],
      [right - 28, top],
      [right - 5, top - 29],
      [right, bottom],
      [right + 24, bottom],
    ];
    const path: Point2[] = [
      ...edge,
      [right + 24, bottom - 3],
      [right - 3, bottom - 3],
      [right - 8, top - 30],
      [right - 29, top - 3],
      [left + 29, top - 3],
      [left + 8, top - 30],
      [left + 3, bottom - 3],
      [left - 24, bottom - 3],
    ];
    face(group, m.al, poly(path, 6), start, end - start);
    for (const x of [left - 15, right + 15]) {
      box(group, m.light, x, bottom - 1.5, (start + end) / 2, 11, 5, end - start);
      for (let z = start + 47; z < end - 20; z += 210)
        ring(group, m.dark, x, bottom + 1, z, 6, 3, 2, 'y', 12);
    }
    for (let z = start + 61; z < end - 27; z += 148) {
      pipe(
        group,
        m.light,
        edge.slice(1, -1).map(([x, y]) => [x, y + 1, z]),
        3.4,
      );
    }
  }
  const tunnel = unit('tunnelHeat');
  arch(tunnel, 137, 311, -32, -178, -1212, -657);
  arch(tunnel, 179, 297, -61, -168, -1880, -1700);
  // Narrow the channel locally alongside the propeller shaft's bearing foot.
  arch(tunnel, 192, 297, -61, -168, -1700, -1575);
  arch(tunnel, 179, 297, -61, -168, -1575, -1212);
  const tank = unit('tankHeat');
  arch(tank, 152, 275, -63, -172, -2485, -1915);
  for (const z of [-2425, -2115, -1975]) box(tank, m.al, 275, -139, z, 8, 68, 20, 3);
  const cargo = unit('trunkHeat');
  const deck = poly(
    [
      [-321, -3207],
      [-271, -3238],
      [391, -3241],
      [476, -3190],
      [450, -3148],
      [59, -3133],
      [-189, -3145],
    ],
    20,
  );
  for (const x of [-245, -55, 114, 311]) hole(deck, x, -3191, 6, 6, 14);
  shelf(cargo, m.al, deck, -7, 4);
  for (let i = 0; i < 8; i++) box(cargo, m.light, -222 + 83 * i, -3, -3190, 10, 7, 65, 3);
  const panelRear = unit('silencerHeat');
  const rear = poly(
    [
      [-425, -3503],
      [-397, -3562],
      [-97, -3575],
      [533, -3556],
      [609, -3527],
      [614, -3305],
      [581, -3260],
      [14, -3251],
      [-359, -3254],
      [-422, -3316],
    ],
    21,
  );
  const ribs = [-364, -207, -49, 109, 267, 425, 563];
  for (const x of ribs) {
    for (const z of [-3500, -3308]) hole(rear, x, z, 6, 6, 14);
    slot(rear, x, -3532, 24, 8);
  }
  shelf(panelRear, m.al, rear, -12, 4);
  for (const z of [-3520, -3286]) box(panelRear, m.light, 100, -15, z, 883, 12, 12, 5);
  for (const x of ribs) {
    box(panelRear, m.light, x, -11, -3401, 16, 10, 134, 5);
    for (const z of [-3500, -3308]) ring(panelRear, m.steel, x, -10, z, 19, 9, 7, 'y', 14);
  }
  const lip = unit('bumperHeat');
  const rim = poly(
    [
      [-448, -27],
      [-410, -5],
      [-182, -8],
      [-102, -21],
      [262, -21],
      [317, -6],
      [587, -6],
      [643, -35],
      [565, -92],
      [-198, -84],
      [-377, -78],
    ],
    12,
  );
  for (const x of [-333, 100, 522]) hole(rim, x, -47, 6, 6, 12);
  face(lip, m.al, rim, -3604, 4);
  box(lip, m.light, 95, -74, -3597, 955, 9, 14, 4);
  for (const x of [-333, 100, 522]) {
    const clip = unit('shieldFix');
    for (const z of [-3597, -3607]) box(clip, m.dark, x, -52, z, 25, 22, 3, 1);
    box(clip, m.steel, x, -64, -3602, 25, 3, 13);
    ring(clip, m.steel, x, -47, -3594, 8, 4, 5, 'z', 12);
  }
  const plug = unit('shieldFix');
  ring(plug, m.black, 290, -170, -2425, 9, 4, 18.4, 'y', 14);
  ring(plug, m.trim, 290, -178, -2425, 12, 5, 4, 'y', 14);
}
