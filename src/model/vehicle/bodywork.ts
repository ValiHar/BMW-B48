import type { MeshId } from '../../catalog/index.ts';
import type { ModelTools } from '../model.ts';
import type { Point2, Point3 } from '../types.ts';
import { hardware } from './rearHardware.ts';

// The frame centreline is X=100. Dimensions of stampings, hinge angles
// and fixing locations are reconstructed from the catalogue perspective.
export function bodywork(api: ModelTools) {
  const tools = { ...api, ...hardware(api) };
  frontStructure(tools);
  undertray(tools);
  upperPanel(tools);
  bumper(tools);
  bonnet(tools);
  locks(tools);
}

type Tools = ModelTools & ReturnType<typeof hardware>;
const sides = [-1, 1];
const up: Point3 = [0, 1, 0],
  down: Point3 = [0, -1, 0],
  forward: Point3 = [0, 0, 1];

function frontStructure({ item, m, poly, hole, slot, shelf, face, across, ring, box, fastener }: Tools) {
  // 41_3871. Large pass-throughs and stamped collars in the bulkhead.
  const wall = item('bayFirewall', [100, 0, -550]);
  const profile = poly(
    [
      [-767, -97],
      [-754, 334],
      [-682, 472],
      [-467, 450],
      [0, 443],
      [470, 452],
      [712, 491],
      [764, 292],
      [765, -97],
      [427, -92],
      [415, 2],
      [332, 53],
      [230, 92],
      [226, 168],
      [194, 199],
      [-200, 199],
      [-223, 168],
      [-236, -92],
    ],
    26,
  );
  for (const [x, y, r] of [
    [342, 246, 79],
    [611, 243, 46],
    [-574, 216, 34],
    [-442, 84, 29],
    [484, 138, 20],
    [-23, 292, 22],
  ]) {
    hole(profile, x, y, r, r, 20);
    ring(wall, m.steel, x, y, 10, r + 14, r, 20, 'z', 22);
  }
  for (const [x, y, w, h] of [
    [-273, 255, 162, 117],
    [147, 271, 81, 91],
    [-332, -8, 121, 88],
  ])
    slot(profile, x, y, w, h, 14);
  face(wall, m.al, profile, 0, 8);
  for (const x of [-670, -485, -123, 47, 520, 699])
    box(
      wall,
      m.steel,
      x,
      Math.abs(x) < 180 ? 285 : 233,
      10,
      19,
      Math.abs(x) < 180 ? 126 : 228,
      9,
      4,
    ).rotation.z = x * 0.00022;
  for (const y of [378, 411]) box(wall, m.milled, 0, y, 9, 1267, 15, 12, 5);
  const cowl = item('bayCowl', [100, 447, -550]);
  const lip = poly(
    [
      [-770, -55],
      [-515, -109],
      [0, -136],
      [515, -109],
      [770, -55],
      [703, 72],
      [430, 56],
      [0, 44],
      [-436, 56],
      [-707, 72],
    ],
    34,
  );
  for (const s of sides) slot(lip, s * 436, -28, 198, 45, 19);
  shelf(cowl, m.steel, lip, 0, 9);
  box(cowl, m.al, 0, 15, 39, 1274, 28, 8, 2);
  const brace = item('bayFirewallBrace', [100, 227, -537]);
  box(brace, m.steel, 0, 0, 0, 969, 47, 52, 9);
  for (const s of sides) {
    const x = 100 + 480 * s;
    box(brace, m.steel, 583 * s, 30, 0, 240, 45, 53, 6).rotation.z = s * 0.28;
    const pillar = item('bayPillars', [100 + 718 * s, 0, -553]);
    const cheek = poly(
      [
        [-76, -68],
        [81, -70],
        [54, 320],
        [8, 492],
        [-51, 559],
        [-77, 550],
      ],
      22,
    );
    slot(cheek, -10, 116, 53, 162, 22);
    across(pillar, m.al, cheek, 0, 13);
    box(pillar, m.steel, 0, 179, -66, 78, 496, 11, 3);
    const gusset = item('bayTubeGussets', [100 + s * 685, 331, -620]);
    const foot = poly(
      [
        [-94, 0],
        [36, 0],
        [36, 114],
        [0, 114],
        [-4, 62],
      ],
      8,
    );
    hole(foot, 9, 80, 10);
    across(gusset, m.al, foot, 0, 10);
    box(gusset, m.steel, 0, 0, -31, 65, 10, 134);
    const tab = item('bayTubeBrackets', [100 + s * 670, 337, -639]);
    ring(tab, m.milled, 0, 65, 0, 25, 11, 38, 'x', 14);
    box(tab, m.steel, 0, 28, 0, 14, 57, 51, 3);

    // 41_3870. A U-channel and a separate closing panel form each rail.
    const side = item('bayOuterRails', [x, 210, 0]);
    const inner = item('bayInnerRails', [x, 210, 0]);
    const rail = poly(
      [
        [-518, 70],
        [444, 63],
        [485, 38],
        [485, -37],
        [399, -48],
        [-408, -56],
        [-519, -33],
      ],
      8,
    );
    for (const z of [-370, -263, 32, 214, 363]) hole(rail, z, 4, 13, 13, 12);
    across(side, m.steel, rail, s * 42, 8);
    across(inner, m.al, rail, -s * 42, 8);
    for (const sign of sides) box(inner, m.al, 0, sign * 51, -21, 87, 9, 965, 2);
    box(side, m.light, s * 47, 27, -93, 4, 12, 797);
    const rear = item('bayRearRails', [x, 120, -485]);
    const rise = poly(
      [
        [49, 96],
        [-47, 96],
        [-224, -138],
        [-627, -139],
        [-627, -208],
        [-172, -211],
        [24, -15],
      ],
      20,
    );
    across(rear, m.steel, rise, 0, 62);
    box(rear, m.light, 0, -129, -420, 93, 11, 420, 2);
    const link = item('baySillLinks', [100 + 633 * s, 4, -599]);
    box(link, m.steel, 0, 0, 0, 256, 54, 112, 7);
    box(link, m.al, s * 62, 65, 0, 90, 144, 14, 4);
    const tower = item('bayTowers', [100 + s * 615, 440, -210]);
    const top = poly(
      [
        [-131, -162],
        [108, -154],
        [129, 21],
        [98, 138],
        [-103, 137],
        [-140, 42],
      ],
      21,
    );
    hole(top, 0, 0, 80, 80, 34);
    for (const k of sides) for (const d of sides) hole(top, k * 81, d * 106, 9, 9, 10);
    shelf(tower, m.al, top, -5, 9);
    ring(tower, m.milled, 0, 1, 0, 95, 80, 12, 'y', 28);
    // The inside of the tower is open down to the spring seat.
    for (const t of sides) {
      const upright = poly(
        [
          [8, -11],
          [83, -11],
          [76, -188],
          [-115, -188],
          [-100, -133],
          [-9, -71],
        ].map(([x, y]) => [s * x, y]),
        11,
      );
      slot(upright, s * 42, -72, 29, 71, 11);
      hole(upright, -58 * s, -151, 14);
      face(tower, m.al, upright, 125 * t, 8);
      box(tower, m.steel, -55 * s, -178, 125 * t, 172, 18, 35, 4);
    }
    const arch = poly(
      [
        [-299, -173],
        [-150, -6],
        [138, -6],
        [267, -173],
        [223, -184],
        [109, -64],
        [-109, -64],
        [-220, -184],
      ],
      16,
    );
    across(tower, m.steel, arch, -112 * s, 29);
    const hose = item('bayHoseTabs', [x + 52 * s, 188, 115]);
    ring(hose, m.steel, 22 * s, 0, 0, 17, 9, 6, 'y', 14);
    box(hose, m.steel, 0, 0, 0, 32, 6, 33);
    for (const y of [191, 232]) fastener('bayYBolts', [x - 54 * s, y, 427], [-s, 0, 0], 12, 80);
    const plate = item(s > 0 ? 'bayNutPlate' : 'bayScrewPlate', [x - 50 * s, 210, 426]);
    const pad = poly(
      [
        [-54, -32],
        [39, -36],
        [39, 35],
        [-38, 39],
      ],
      6,
    );
    for (const y of [-19, 22]) hole(pad, 1, y, 6.6);
    across(plate, m.steel, pad, 0, 8);
  }
}

// 51_Z649. Shared outline for the two equipment variants. The assembly
// shown uses the circular service cover and the shorter three-screw row.
function undertray({ m, item, poly, shelf, hole, slot, box, ring, cyl, fastener }: Tools) {
  const plate = item('bayTray', [100, -249, 0]);
  const outline = poly(
    [
      [-548, -535],
      [548, -535],
      [562, -310],
      [511, 96],
      [558, 365],
      [512, 543],
      [303, 588],
      [-303, 588],
      [-512, 543],
      [-558, 365],
      [-511, 96],
      [-562, -310],
    ],
    37,
  );
  hole(outline, 0, -57, 113, 113, 36);
  for (const s of sides) {
    slot(outline, 242 * s, 483, 329, 56, 17);
    for (const x of [180, 286, 394]) {
      box(plate, m.trim, x * s, 4, 238, 23, 14, 285, 5);
      box(plate, m.trimEdge, x * s, 3, -286, 19, 15, 244, 5);
    }
  }
  shelf(plate, m.black, outline, -6, 9);
  ring(plate, m.trim, 0, -4, -57, 131, 113, 11, 'y', 40);
  const cover = item('bayAccess', [100, -257, -57]);
  const disc = poly(
    Array.from({ length: 32 }, (_, i) => [
      Math.cos((i * Math.PI) / 16) * 116,
      Math.sin((i * Math.PI) / 16) * 116,
    ]),
  );
  for (const s of sides) hole(disc, s * 56, 0, 12);
  shelf(cover, m.trim, disc, -4, 7);
  ring(cover, m.black, 0, -4, 0, 101, 97, 5, 'y', 30);
  for (const s of sides) {
    for (const z of [-411, -63, 271]) {
      const insert = item('bayTrayInserts', [100 + 471 * s, -247, z]);
      cyl(insert, m.dark, 0, 1, 0, 9, 18.4, 'y', 10);
      ring(insert, m.black, 0, -8, 0, 12, 3, 4, 'y', 12);
    }
    for (const x of [254, 454])
      ring(item('bayTrayNuts', [100 + x * s, -247, 408]), m.black, 0, 0, 0, 9, 3, 19.9, 'y', 12);
  }
  const bolts: Point2[] = [
    [-455, -401],
    [455, -401],
    [-463, -86],
    [463, -86],
    [-465, 212],
    [465, 212],
    [0, 544],
    [-401, 394],
    [401, 394],
  ];
  for (const [i, [x, z]] of bolts.entries()) {
    fastener('bayTrayBolts', [100 + x, -255, z], down, 6, 20);
    if (i < 7) ring(item('bayTrayRivets', [100 + x, -244, z]), m.steel, 0, 0, 0, 6, 3.2, 14, 'y', 12);
    else box(item('bayTrayClips', [100 + x, -245, z]), m.steel, 0, 0, 0, 27, 6, 33, 1);
  }
  for (const x of [-374, 0, 374]) {
    fastener('bayTrayScrews', [100 + x, -255, -510], down, 5, 17);
    box(item('bayTrayPads', [100 + x, -244, -510]), m.steel, 0, 0, 0, 20, 7, 30, 1);
  }
}

// 51_B642. The folded upper tie panel carries both lamp brackets and
// the two diagonal members in front of the condenser.
function upperPanel({ item, m, box, poly, hole, shelf, face, slot, fastener, ring }: Tools) {
  const upper = item('panelBeam', [100, 407, 0]);
  const plan = poly(
    [
      [-594, 517],
      [-376, 655],
      [-182, 663],
      [0, 652],
      [182, 663],
      [376, 655],
      [594, 517],
      [617, 616],
      [494, 718],
      [222, 750],
      [-222, 750],
      [-494, 718],
      [-617, 616],
    ],
    19,
  );
  for (const s of sides) {
    for (const [x, z, r] of [
      [455, 650, 32],
      [532, 615, 18],
      [353, 694, 17],
      [201, 707, 9],
    ])
      hole(plan, s * x, z, r, r, 16);
  }
  shelf(upper, m.steel, plan, -11, 11);
  box(upper, m.al, 0, -18, 738, 592, 24, 7, 3);
  box(upper, m.light, 0, 1, 669, 676, 11, 13, 3);
  const centre = item('panelLockCover', [100, 420, 727]);
  box(centre, m.trim, 0, 0, 0, 168, 21, 53, 7);
  box(centre, m.black, 0, 16, 19, 155, 27, 9, 3);
  const brace = item('panelBrace', [100, 0, 704]);
  const lip = item('panelTab', [100, 178, 818]);
  box(lip, m.dark, 0, 0, 0, 189, 34, 8, 2);
  for (const s of sides) {
    box(brace, m.steel, s * 196, 295, 0, 439, 19, 17, 5).rotation.z = -s * 0.48;
    const lamp = item('panelLights', [100, 0, 0]);
    const plate = poly(
      [
        [508, 640],
        [521, 509],
        [628, 238],
        [696, 146],
        [748, 176],
        [677, 318],
        [638, 544],
        [590, 639],
        [542, 667],
      ].map(([x, z]) => [x * s, z]),
      16,
    );
    slot(plate, s * 578, 534, 32, 89, 13);
    hole(plate, 686 * s, 213, 15);
    shelf(lamp, m.al, plate, 382, 18);
    ring(lamp, m.steel, 686 * s, 399, 213, 21, 6, 9, 'y', 14);
    const carrier = poly(
      [
        [439, 205],
        [555, 205],
        [604, 393],
        [533, 403],
        [510, 278],
        [439, 260],
      ].map(([x, y]) => [s * x, y]),
      10,
    );
    hole(carrier, 538 * s, 332, 13);
    face(lamp, m.steel, carrier, 586, 19);
    box(lamp, m.dark, 501 * s, 224, 492, 54, 23, 214, 3);
    const tab = item('panelUpperTabs', [100 + 390 * s, 198, 710]);
    box(tab, m.al, 0, 0, 0, 79, 9, 104, 4);
    box(tab, m.al, 0, 18, 44, 74, 40, 9, 2);
    for (const [x, z] of [
      [585, 612],
      [553, 627],
      [564, 576],
    ])
      fastener('panelAnchorBolts', [100 + x * s, 409, z], up, 8, 20);
    fastener('panelLightBolts', [100 + s * 705, 401, 184], up, 6, 20);
    for (const [x, y] of [
      [384, 198],
      [24, 396],
    ])
      fastener('panelBraceBolts', [100 + s * x, y, 714], forward, 8, 20);
    for (const [x, y, z] of [
      [462, 239, 607],
      [544, 238, 607],
      [558, 365, 607],
      [363, 203, 751],
      [72, 178, 823],
    ])
      fastener('panelCountersunk', [100 + s * x, y, z], forward, 6, 20);
    ring(item('panelCages', [100 + s * 72, 178, 813]), m.steel, 0, 0, 0, 8, 3.2, 9, 'z', 6);
  }
}

// 51_B287. A swept main beam sits above the shallower lower beam. Both
// are connected to the longitudinal rails through hollow crash boxes.
function bumper({ item, m, box, poly, hole, across, shelf, fastener }: Tools) {
  const beam = item('bumperBeam', [100, 215, 775]);
  const arc: Point2[] = [
    [-769, -149],
    [-658, -88],
    [-482, -28],
    [-267, -9],
    [0, -3],
    [267, -9],
    [482, -28],
    [658, -88],
    [769, -149],
  ];
  const path = (depth: number) =>
    poly(
      [
        ...arc,
        ...arc
          .slice()
          .reverse()
          .map(([x, z]): Point2 => [x, z + depth]),
      ],
      21,
    );
  shelf(beam, m.steel, path(54), -44, 88);
  for (const y of [-43, 41]) shelf(beam, m.light, path(59), y, 4);
  const foam = item('bumperAbsorber', [100, 214, 829]);
  shelf(foam, m.foam, path(42), -29, 60);
  for (let i = -3; i <= 3; i++) box(foam, m.trim, i * 155, 0, 38 - i * i * 3.1, 90, 68, 16, 5);
  const low = item('bumperLower', [100, -68, 755]);
  shelf(low, m.al, path(27), -26, 53);
  const link = item('bumperCenter', [100, -48, 701]);
  box(link, m.steel, 0, 0, 0, 971, 24, 31, 4);
  for (const s of sides) {
    const x = 100 + 480 * s;
    // The top and bottom lips remain separate around the open channel.
    for (const [id, y, z, w, h, d] of [
      ['bumperBoxes', 210, 607, 94, 93, 278],
      ['bumperCrumple', -59, 687, 89, 63, 130],
      ['bumperExtensions', -59, 436, 82, 60, 366],
      ['bumperSideBoxes', 206, 566, 74, 69, 137],
    ] as const) {
      const g = item(id, [x + (id === 'bumperSideBoxes' ? 123 * s : 0), y, z]);
      for (const t of sides) {
        box(g, m.al, t * (w / 2 - 3), 0, 0, 6, h, d);
        box(g, m.steel, 0, t * (h / 2 - 3), 0, w, 6, d);
        box(g, m.light, 0, 0, t * (d / 2 - 3), w + 19, h + 12, 6);
      }
      for (const u of [-0.29, 0, 0.29]) box(g, m.steel, 0, 0, d * u, w + 3, h + 3, 4);
    }
    const post = poly(
      [
        [-32, 201],
        [25, 201],
        [25, 123],
        [0, 93],
        [27, -77],
        [-29, -77],
        [-51, 106],
      ],
      12,
    );
    hole(post, 0, 160, 11, 11, 12);
    hole(post, -3, 36, 9, 9, 12);
    across(item('bumperPosts', [x, 0, 431]), m.al, post, 0, 29);
    const front = item('bumperLinks', [x, 48, 729]);
    box(front, m.steel, 0, 10, 0, 48, 241, 16, 5);
    box(front, m.al, 0, -99, 9, 67, 16, 40);
    for (const [id, y, z] of [
      ['bumperAdapters', 211, 740],
      ['bumperLowerTabs', -55, 618],
      ['bumperReinforcements', 214, 499],
    ] as const) {
      const g = item(id, [x + (id === 'bumperReinforcements' ? 126 * s : 0), y, z]);
      box(g, m.steel, 0, 0, 0, 128, 112, 11, 6);
      for (const q of sides) box(g, m.al, q * 51, 0, -21, 8, 101, 47);
    }
    const plate = item('bumperNutPlates', [x, 209, 478]);
    box(plate, m.steel, 0, 0, 0, 118, 63, 7);
    const tab = item('bumperTabs', [100 + s * 672, 161, 712]);
    box(tab, m.dark, 0, 0, 0, 58, 19, 54, 3);
    fastener('bumperTabBolts', [100 + s * 672, 151, 714], down, 6, 20);
    fastener('bumperLongScrews', [x, -91, 751], down, 6, 50);
    for (const t of sides) {
      for (const y of [177, 246]) fastener('bumperFlatScrews', [x + t * 44, y, 747], forward, 6, 20);
      fastener('bumperFlangeBolts', [x + t * 44, -57, 624], forward, 12, 70);
      fastener('bumperBoxBolts', [x + t * 26, 259, 657], up, 8, 110);
      fastener('bumperPostBolts', [x + 33 * s, 60 + t * 97, 426], [s, 0, 0], 10, 75);
      fastener('bumperShortBolts', [x + t * 16, 122, 738], forward, 8, 20);
      fastener('bumperBaseBolts', [x + t * 27, -28, 314], up, 12, 42);
    }
    for (const p of [619, 652, 689])
      fastener('bumperMarketBolts', [100 + p * s, 214, 766 - (p - 619) * 0.47], forward, 8, 20);
  }
}

// Both hinge arms share this pivot. Local positive Z runs from the
// windscreen towards the nose while the bonnet is down.
const opening = 1.09;
const pivot: Point3 = [100, 528, -451];
function bonnet({ T, m, box, cyl, ring, pipe, item, fastener }: Tools) {
  function onLid(id: MeshId) {
    const g = item(id, pivot);
    g.rotation.x = -opening;
    return g;
  }
  const hood = onLid('hoodSkin');
  // A ruled grid captures the shoulders, the raised creases running out
  // towards the headlights, and the dipped centre at the front edge.
  function skin(u: number, t: number): Point3 {
    const edge = Math.abs(u),
      width = 731 - 32 * t - 107 * t ** 5;
    const crease = Math.max(0, 1 - Math.abs(edge - 0.57) / 0.105);
    const shoulder = 44 * (1 - u * u) + 16 * crease * (1 - t * t);
    const x = u * width;
    const y = shoulder - 105 * t * t - 17 * edge ** 8;
    const z = t * (1264 - 86 * edge ** 3 + 16 * Math.exp(-u * u * 90)) - 38 * edge ** 3;
    return [x, y, z];
  }
  const positions: number[] = [],
    indices: number[] = [];
  const w = 36,
    h = 14,
    offset = (w + 1) * (h + 1);
  for (const depth of [0, 8]) {
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        const [x, y, z] = skin((2 * i) / w - 1, j / h);
        positions.push(x, y - depth, z);
      }
  }
  function closeEdge(i: number, j: number) {
    indices.push(i, j, i + offset, j, j + offset, i + offset);
  }
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const k = i + j * (w + 1),
        n = k + w + 1;
      if (i < w && j < h) {
        indices.push(k, n, k + 1, k + 1, n, n + 1);
        indices.push(k + offset, k + 1 + offset, n + offset, k + 1 + offset, n + 1 + offset, n + offset);
      }
      if (j === 0 && i < w) closeEdge(k, k + 1);
      if (j === h && i < w) closeEdge(k + 1, k);
      if (i === 0 && j < h) closeEdge(n, k);
      if (i === w && j < h) closeEdge(k, n);
    }
  const shell = new T.BufferGeometry();
  shell.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  shell.setIndex(indices);
  shell.computeVertexNormals();
  hood.add(new T.Mesh(shell, m.al));
  // Reinforcing channels sit against the inside of the folded panel.
  function bead(u0: number, v0: number, u1: number, v1: number, r: number) {
    const points: Point3[] = [];
    for (let i = 0; i <= 6; i++) {
      const [x, y, z] = skin(u0 + ((u1 - u0) * i) / 6, v0 + ((v1 - v0) * i) / 6);
      points.push([x, y - 24, z]);
    }
    pipe(hood, m.steel, points, r);
  }
  for (const v of [0.062, 0.56, 0.915]) bead(-0.9, v, 0.9, v, 12);
  for (const u of [-0.9, -0.51, 0.51, 0.9]) bead(u, 0.06, u, 0.915, 14);
  for (const s of sides) {
    bead(0.51 * s, 0.09, 0, 0.56, 10);
    bead(0, 0.56, 0.51 * s, 0.915, 10);
    const x = 100 + 620 * s;
    const hinge = item('hoodHinges', [x, 494, -451]);
    box(hinge, m.steel, 0, -13, 28, 58, 14, 164, 5);
    for (const t of sides) {
      box(hinge, m.al, 21 * t, 24, 16, 8, 83, 27, 3).rotation.x = 0.36;
      cyl(hinge, m.dark, 21 * t, 43, 20, 11, 13, 'x', 14);
      fastener('hoodHingeBolts', [x, 489, -427 + 52 * t], up, 8, 25);
      const nut = onLid('hoodNuts');
      ring(nut, m.steel, 620 * s, -35, 70 + 31 * t, 10, 4, 9, 'y', 6);
      ring(nut, m.light, 620 * s, -30, 70 + 31 * t, 13, 4, 2, 'y', 12);
    }
    const arm = new T.Group();
    hinge.add(arm);
    arm.position.y = 34;
    arm.rotation.x = -opening;
    box(arm, m.steel, 0, -21, 68, 61, 17, 159, 5);
    box(arm, m.steel, 0, -4, 68, 24, 25, 133, 4);
    // Split gas strut with ball ends, barrel and exposed piston rod.
    const tip = new T.Vector3(s * 578, -35, 511)
      .applyAxisAngle(new T.Vector3(1, 0, 0), -opening)
      .add(new T.Vector3(...pivot));
    const base: Point3 = [100 + 690 * s, 402, 209];
    box(hood, m.steel, s * 578, -23, 511, 36, 32, 55, 4);
    const axis = tip.sub(new T.Vector3(...base));
    const g = item('hoodStruts', base);
    const length = axis.length();
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
    cyl(g, m.black, 0, length * 0.31, 0, 11, length * 0.6, 'y', 14);
    cyl(g, m.chrome, 0, length * 0.79, 0, 5, length * 0.42, 'y', 12);
    for (const y of [0, length]) {
      cyl(g, m.black, 0, y, 0, 13, 26, 'x', 14);
      cyl(g, m.steel, 0, y, 0, 7, 37, 'x', 12);
    }
    const act = item('hoodActuators', [x - 32 * s, 456, -417]);
    cyl(act, m.dark, 0, 0, 0, 17, 70, 'y', 16);
    cyl(act, m.steel, 0, 39, 0, 11, 21, 'y', 12);
    box(act, m.black, 0, -33, 0, 26, 22, 32, 3);
    fastener('hoodActuatorBolts', [x - 53 * s, 459, -417], [-s, 0, 0], 6, 12);
    box(item('hoodActuatorTabs', [x - 32 * s, 422, -398]), m.dark, 0, 0, 0, 27, 22, 8, 2);
    const latch = onLid('hoodStrikers');
    const x0 = 350 * s;
    box(latch, m.steel, x0, -84, 1146, 93, 15, 67, 6);
    pipe(
      latch,
      m.chrome,
      [
        [x0 - 20, -84, 1146],
        [x0 - 20, -121, 1146],
        [x0, -127, 1146],
        [x0 + 20, -121, 1146],
        [x0 + 20, -84, 1146],
      ],
      6,
    );
    for (const [a, b] of [
      [-33, -10],
      [33, -10],
      [0, 20],
    ]) {
      const screw = fastener('hoodStrikerBolts', [x0 + a, -91, 1146 + b], down, 8, 20);
      screw.position.applyAxisAngle(new T.Vector3(1, 0, 0), -opening).add(new T.Vector3(...pivot));
      screw.rotateOnWorldAxis(new T.Vector3(1, 0, 0), -opening);
    }
  }
  for (const u of [-0.82, 0, 0.82]) {
    const [x, y, z] = skin(u, 0.95);
    const g = onLid('hoodStops');
    cyl(g, m.black, x, y - 16, z, 12, 22, 'y', 16);
    cyl(g, m.rubber, x, y - 30, z, 17, 12, 'y', 16, 14);
  }
}

// 41_3891. The left-hand-drive release crosses the nose and returns
// down the driver's side to the footwell. The latches stay on the car.
function locks({ item, m, box, ring, cyl, pipe, fastener }: Tools) {
  for (const s of sides) {
    const x = 100 + s * 350;
    const lock = item('hoodLatches', [x, 378, 695]);
    box(lock, m.black, 0, 0, 0, 91, 46, 43, 8);
    box(lock, m.dark, 0, 21, 0, 104, 11, 53, 4);
    box(lock, m.void, 0, 27, 0, 49, 3, 14, 2);
    ring(lock, m.steel, 0, 7, 22, 15, 6, 9, 'z', 14);
    if (s > 0) box(lock, m.black, 57, 0, 0, 25, 19, 30, 3);
    for (const t of sides) fastener('hoodLatchBolts', [x + t * 37, 408, 693], up, 6, 16);
  }
  const front = item('hoodFrontCable', [0, 0, 0]);
  pipe(
    front,
    m.rubber,
    [
      [-250, 371, 696],
      [-113, 359, 682],
      [244, 364, 694],
      [450, 369, 695],
      [545, 368, 613],
      [657, 372, 440],
      [683, 375, 256],
    ],
    4,
  );
  const rear = item('hoodRearCable', [0, 0, 0]);
  pipe(
    rear,
    m.rubber,
    [
      [683, 375, 256],
      [696, 382, 157],
      [788, 405, 26],
      [836, 382, -193],
      [840, 360, -434],
      [788, 320, -499],
      [767, 177, -619],
      [770, 99, -779],
    ],
    4,
  );
  cyl(front, m.black, 683, 375, 256, 8, 43, 'z', 12);
  for (const [x, y, z] of [
    [-110, 359, 682],
    [248, 364, 694],
    [683, 375, 256],
    [836, 382, -193],
  ]) {
    const clip = item('hoodClamps', [x, y, z]);
    ring(clip, m.black, 0, 0, 0, 9, 4.2, 12, z > 300 ? 'x' : 'z', 12);
    box(clip, m.trim, 0, 9, 0, 14, 7, 22, 2);
  }
  const base = item('hoodLeverBracket', [770, 94, -782]);
  box(base, m.dark, 0, 0, 0, 21, 91, 70, 6);
  const handle = item('hoodLever', [750, 84, -787]);
  box(handle, m.black, 0, -20, 0, 23, 106, 38, 10).rotation.x = -0.44;
  ring(handle, m.trim, 0, 13, -12, 24, 4, 31, 'x', 14);
  fastener('hoodLeverScrew', [734, 97, -799], [-1, 0, 0], 5, 25);
  for (const [x, y, z] of [
    [501, 382, 640],
    [684, 382, 251],
    [769, 123, -785],
  ]) {
    box(item('hoodPlugTabs', [x, y, z]), m.dark, 0, 0, 0, 19, 7, 31, 2);
    box(item('hoodInsertNuts', [x, y - 6, z]), m.black, 0, 0, 0, 7, 12, 7);
    fastener('hoodTabScrews', [x, y + 4, z], up, 5, 16);
  }
}
