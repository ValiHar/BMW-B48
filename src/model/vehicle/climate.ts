import { freshAir } from './freshAir.ts';
import { airOutlets } from './airOutlets.ts';
import { duct } from './duct.ts';
import { heaterCircuit } from './heaterCircuit.ts';
import { members } from '../../catalog/index.ts';
import type { Group } from 'three';
import type { climate as catalog } from '../../catalog/components/climate.ts';
import type { ModelTools } from '../model.ts';
import type { Axis, Point3 } from '../types.ts';

type Assemblies = typeof catalog;
type ClimateId = { [K in keyof Assemblies]: keyof Assemblies[K] }[keyof Assemblies];
const tau = 2 * Math.PI;

function fittings(api: ModelTools) {
  const { T, part, m, box, cyl, ring, poly, hole } = api;
  function local(parent: Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function item(id: ClimateId, x = 0, y = 0, z = 0) {
    return local(part(id), x, y, z);
  }
  function nut(
    id: ClimateId,
    x: number,
    y: number,
    z: number,
    axis: Axis = 'y',
    washer = 8,
    plastic = false,
  ) {
    const root = item(id, x, y, z);
    if (axis === 'z') root.rotation.x = Math.PI / 2;
    const finish = plastic ? m.black : m.steel;
    cyl(root, finish, 0, 1.3, 0, washer, 2.6, 'y', 14);
    if (plastic) cyl(root, m.dark, 0, 6, 0, 7, 8, 'y', 6);
    else ring(root, m.light, 0, 5, 0, 6, 3, 6, 'y', 6);
  }
  function frame(w: number, h: number, b: number, r = 6) {
    const outer = poly(
      [
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2],
        [-w / 2, h / 2],
      ],
      r,
    );
    const x = w / 2 - b,
      y = h / 2 - b;
    outer.holes.push(
      poly(
        [
          [-x, -y],
          [x, -y],
          [x, y],
          [-x, y],
        ],
        r * 0.75,
        true,
      ),
    );
    return outer;
  }
  // The condenser and evaporator both have horizontal passages and
  // a narrow collector at each end. Model the fin field as deep strips.
  function matrix(g: Group, w: number, h: number, d: number, spacing: number) {
    box(g, m.dark, 0, 0, 0, w, h, d - 3);
    for (let x = spacing - w / 2; x < w / 2; x += spacing) box(g, m.steel, x, 0, 0, 1, h, d - 1);
    for (let y = -h / 2 + 5; y < h / 2; y += 9) box(g, m.al, 0, y, 0, w, 1.6, d);
    for (const s of [-1, 1]) {
      box(g, m.light, 0, (s * h) / 2, 0, w + 11, 4, d + 1);
      cyl(g, m.al, (s * w) / 2, 0, 0, d * 0.55, h + 8, 'y', 14);
      for (const end of [-1, 1]) cyl(g, m.light, (s * w) / 2, (end * h) / 2, 0, d * 0.6, 5, 'y', 14);
    }
  }
  function stay(parent: Group, x: number, y: number, z: number, d: number) {
    const lug = local(parent, x, y, z);
    const outline = poly(
      [
        [-8, -9],
        [8, -9],
        [8, 10],
        [6, 16],
        [-6, 16],
        [-8, 10],
      ],
      3,
    );
    hole(outline, 0, 7, d / 2 + 0.5, d / 2 + 0.5, 10);
    return api.shelf(lug, m.black, outline, 0, 4);
  }
  return { ...api, local, item, nut, frame, matrix, stay };
}
export type ClimateTools = ReturnType<typeof fittings>;

// 64_2806 and 64_2802. The two refrigerant lines go around the left
// edge of the cooling pack. Bends are estimated in the vehicle frame.
function refrigerant({
  part,
  m,
  item,
  matrix,
  box,
  cyl,
  ring,
  pipe,
  screw,
  nut,
  T,
  poly,
  hole,
  face,
  shelf,
  across,
}: ClimateTools) {
  const condenser = item('acCondenser', 0, 140, 665);
  matrix(condenser, 574, 318, 15, 4.6);
  cyl(condenser, m.al, 311, 0, 0, 16, 326, 'y', 20);
  for (const s of [-1, 1]) {
    ring(condenser, m.light, 311, 154 * s, 0, 17, 14, 9, 'y', 18);
    box(condenser, m.steel, 297, s * 123, 0, 23, 11, 12, 2);
    const y = s * 115;
    const port = poly(
      [
        [-11, y + 15 * s],
        [11, y + 15 * s],
        [11, y - 20 * s],
        [-11, y - 20 * s],
      ],
      3,
    );
    hole(port, 0, y, 8.2);
    hole(port, 0, y - 13 * s, 3.2);
    across(condenser, m.al, port, -299, 29);
  }
  cyl(condenser, m.dark, 311, 163, 0, 11, 4, 'y', 14);
  cyl(condenser, m.steel, 311, 165, 0, 7, 4, 'y', 6);
  // Pressure and suction ports share the compressor's existing machined seats.
  const suction = item('acSuctionFront');
  pipe(
    suction,
    m.al,
    [
      [-176, 42, 200],
      [-176, 74, 200],
      [-184, 89, 217],
      [-214, 92, 245],
    ],
    10,
  );
  pipe(
    suction,
    m.rubber,
    [
      [-214, 92, 245],
      [-246, 101, 245],
      [-267, 102, 236],
      [-277, 102, 235],
    ],
    13,
  );
  pipe(
    suction,
    m.al,
    [
      [-277, 102, 235],
      [-303, 97, 223],
      [-318, 105, 222],
      [-318, 117, 222],
      [-318, 130, 222],
    ],
    10,
  );
  for (const [x, y, z, angle] of [
    [-214, 92, 245, 0.28],
    [-277, 102, 235, -0.27],
  ]) {
    ring(suction, m.steel, x, y, z, 15, 10, 15, 'x', 14).rotation.y = angle;
  }
  // Bring the return pipe along the inboard edge of the rail, below
  // the air cleaner and the powertrain support. Keep the sections
  // at the clips and double grommet straight and coaxial.
  const rear = item('acSuctionRear');
  pipe(
    rear,
    m.al,
    [
      [-318, 130, 222],
      [-318, 140, 222],
      [-318, 145, 222],
      [-318, 154, 211],
      [-318, 154, 201],
      [-318, 154, 134],
      [-318, 154, 101],
    ],
    10,
  );
  pipe(
    rear,
    m.rubber,
    [
      [-318, 154, 101],
      [-318, 154, 65],
      [-318, 154, -20],
      [-318, 154, -88],
      [-318, 154, -149],
    ],
    13,
  );
  pipe(
    rear,
    m.al,
    [
      [-318, 154, -149],
      [-318, 154, -171],
      [-318, 154, -196],
      [-318, 154, -209],
      [-305, 174, -254],
      [-259, 198, -327],
      [-205, 202, -352],
      [-164, 202, -352],
      [-120, 202, -352],
      [-73, 206, -352],
      [12, 191, -352],
      [39, 159, -383],
      [39, 159, -486],
      [39, 159, -534],
    ],
    10,
  );
  for (const z of [94, 105, -142, -152]) ring(rear, m.steel, -318, 154, z, 15, 10, 7, 'z', 14);

  // The discharge branch passes below the hot charge pipe and turns
  // outboard of the lower radiator mounts before rising to the condenser.
  const high = item('acDischarge');
  pipe(
    high,
    m.al,
    [
      [-99, 42, 200],
      [-99, 55, 200],
      [-99, 57, 230],
      [-101, 47, 296],
    ],
    7.2,
  );
  pipe(
    high,
    m.rubber,
    [
      [-101, 47, 296],
      [-102, 45, 308],
      [-114, 29, 321],
      [-170, 5, 316],
      [-240, 5, 316],
    ],
    10.7,
  );
  pipe(
    high,
    m.al,
    [
      [-240, 5, 316],
      [-275, 5, 316],
      [-310, 8, 340],
      [-337, 4, 392],
      [-337, 4, 448],
      [-364, 4, 503],
      [-374, 9, 546],
      [-375, 19, 600],
      [-367, 25, 642],
      [-342, 25, 665],
      [-313, 25, 665],
    ],
    7.2,
  );
  ring(high, m.steel, -101, 47, 296, 12, 6, 19, 'z', 12);
  ring(high, m.steel, -240, 5, 316, 12, 6, 19, 'x', 12);

  // Keep the first elbow between the crash box and the condenser.
  // The upper return rises behind the radiator to the service union.
  const liquid = item('acLiquid');
  pipe(
    liquid,
    m.al,
    [
      [-313, 255, 665],
      [-323, 255, 665],
      [-324, 255, 644],
      [-320, 225, 632],
      [-320, 166, 632],
      [-340, 131, 632],
      [-368, 122, 603],
      [-368, 123, 524],
      [-345, 129, 452],
      [-345, 129, 441],
      [-345, 129, 426],
      [-330, 142, 386],
      [-296, 185, 361],
      [-296, 185, 351],
      [-296, 185, 338],
      [-296, 185, 321],
      [-296, 185, 308],
      [-296, 185, 251],
      [-287, 180, 201],
      [-287, 180, 118],
      [-287, 180, 65],
      [-287, 180, -70],
      [-287, 180, -148],
      [-265, 171, -252],
      [-243, 159, -301],
      [-154, 148, -322],
      [-99, 152, -337],
      [40, 147, -348],
      [71, 133, -384],
      [71, 133, -486],
      [71, 133, -534],
    ],
    6.8,
  );
  ring(liquid, m.dark, -296, 185, 338, 10, 6, 37, 'z', 12);
  for (const z of [321, 354]) ring(liquid, m.light, -296, 185, z, 12, 7, 9, 'z', 12);

  // Split flange at the intermediate suction joint. The three
  // fasteners have the same head and a common M8 clearance.
  function pad(group: Group, x: number, y: number, z: number, sign: number, r: number, h: number) {
    const outline = poly(
      [
        [x - 14 * sign, z - 14],
        [x + 29 * sign, z - 12],
        [x + 29 * sign, z + 12],
        [x - 14 * sign, z + 14],
      ],
      4,
    );
    hole(outline, x, z, r);
    hole(outline, x + 20 * sign, z, 4.3);
    shelf(group, m.al, outline, y, h);
  }
  for (const [g, x, s, r] of [
    [suction, -176, -1, 10.5],
    [high, -99, 1, 7.6],
  ] as const) {
    pad(g, x, 44, 200, s, r, 15);
    screw(part('acIsa'), [x + 20 * s, 59, 200], [0, 1, 0], 8, 30);
  }
  pad(rear, -318, 131, 222, 1, 10.5, 12);
  pad(suction, -318, 117, 222, 1, 10.5, 12);
  screw(part('acIsa'), [-298, 143, 222], [0, 1, 0], 8, 30);
  const flange = poly(
    [
      [24, 123],
      [82, 123],
      [82, 175],
      [24, 175],
    ],
    5,
  );
  hole(flange, 39, 159, 10.6);
  hole(flange, 71, 133, 7.3);
  hole(flange, 54, 149, 3.3);
  for (const [x, y] of [
    [36, 139],
    [68, 157],
  ])
    hole(flange, x, y, 5);
  face(rear, m.al, flange, -533, 16);
  nut('acJointNut', 54, 149, -517, 'z');
  // Captive conical heads on the two condenser line ends.
  for (const [g, y, s] of [
    [liquid, 255, -1],
    [high, 25, 1],
  ] as const) {
    const end = poly(
      [
        [654, y - 12 * s],
        [676, y - 12 * s],
        [676, y + 21 * s],
        [654, y + 21 * s],
      ],
      3,
    );
    hole(end, 665, y, 8);
    hole(end, 665, y + 13 * s, 3.2);
    across(g, m.al, end, -321, 14);
    const bolt = item('acCountersunk', -328, y + 13 * s, 665);
    cyl(bolt, m.steel, 12, 0, 0, 3, 25, 'x', 10);
    cyl(bolt, m.light, 1, 0, 0, 3, 4, 'x', 14, 6);
    cyl(bolt, m.void, -1, 0, 0, 2.4, 0.8, 'x', 6);
  }
  // Keep the four seal references distinct, including the two 8 mm rings.
  for (const [id, x, y, z, r, axis] of [
    ['acSuctionRings', -176, 42, 200, 8.5, 'y'],
    ['acSuctionRings', -318, 130, 222, 8.5, 'y'],
    ['acSuctionRings', 39, 159, -534, 8.5, 'z'],
    ['acPressureRings', -99, 42, 200, 5.5, 'y'],
    ['acPressureRings', -313, 255, 665, 5.5, 'x'],
    ['acPressureRings', -313, 25, 665, 5.5, 'x'],
    ['acUnionRing', -296, 185, 338, 4, 'z'],
    ['acValveRing', 71, 133, -534, 4, 'z'],
  ] as const) {
    const seal = new T.Mesh(new T.TorusGeometry(r + 1.25, 1.25, 6, 20), m.rubber);
    seal.position.set(x, y, z);
    if (axis === 'x') seal.rotation.y = Math.PI / 2;
    if (axis === 'y') seal.rotation.x = Math.PI / 2;
    part(id).add(seal);
  }
  for (const [id, x, y, z, r] of [
    ['acHighCap', -287, 180, 118, 9],
    ['acLowCap', -318, 154, 156, 11],
  ] as const) {
    const valve = item('acServiceValves', x, y, z);
    const root = id === 'acHighCap' ? 7 : 10;
    ring(valve, m.al, 0, 0, 0, root + 2.5, root + 0.3, 16, 'z', 16);
    cyl(valve, m.al, 0, (32 + root) / 2, 0, 6, 32 - root, 'y', 14);
    cyl(valve, m.steel, 0, 21, 0, 8, 7, 'y', 6);
    ring(valve, m.dark, 0, 32, 0, 7, 4, 8, 'y', 12);
    const cap = item(id, x, y + 39, z);
    cyl(cap, m.black, 0, 0, 0, r, 15, 'y', 12);
    for (let i = 0; i < 8; i++)
      box(cap, m.dark, r * Math.sin((i * tau) / 8), 0, r * Math.cos((i * tau) / 8), 2, 11, 2);
  }
  const sensor = item('acPressure', -345, 129, 441);
  sensor.rotation.y = Math.PI;
  ring(sensor, m.al, 0, 0, 0, 10, 7.8, 17, 'z', 16);
  cyl(sensor, m.steel, -13, 0, 0, 6, 12, 'x', 12);
  cyl(sensor, m.light, -20, 0, 0, 12, 11, 'x', 6);
  cyl(sensor, m.dark, -32, 0, 0, 11, 18, 'x', 14);
  box(sensor, m.black, -46, 0, 0, 18, 16, 20, 2);
  box(sensor, m.void, -55, 0, 0, 2, 12, 16);
  for (const z of [-5, 0, 5]) box(sensor, m.brass, -56, 0, z, 2, 1.4, 1.4);

  for (const [id, z] of [
    ['acSealFront', 70],
    ['acSealRear', 59],
  ] as const) {
    const seal = item(id, -303, 166, z);
    const q = poly(
      [
        [-34, -31],
        [-30, 16],
        [-1, 34],
        [28, 31],
        [34, 0],
        [6, -26],
      ],
      6,
    );
    hole(q, -15, -12, 13.4, 13.4, 16);
    hole(q, 16, 14, 7, 7, 14);
    face(seal, m.rubber, q, -5, 10);
    ring(seal, m.dark, -15, -12, 0, 16, 13.4, 12, 'z', 16);
    ring(seal, m.dark, 16, 14, 0, 10, 7, 12, 'z', 14);
  }
  for (const [x, y, z] of [
    [-318, 154, 134],
    [-318, 154, -184],
  ]) {
    const clip = item('acClips', x, y, z);
    ring(clip, m.black, 0, 0, 0, 14, 10.5, 13, 'z', 16);
    box(clip, m.black, -16, 0, 0, 11, 17, 13, 2);
    // The aft stud sits under the raised portion of the inner rail.
    const top = z > 0 ? 36 : 55;
    const strap = poly(
      [
        [-10, -8],
        [10, -8],
        [10, top],
        [-10, top],
      ],
      3,
    );
    hole(strap, 0, 0, 4);
    across(clip, m.dark, strap, -33, 6);
    box(clip, m.dark, -27, top - 5, 0, 14, 9, 18, 1);
    const stud = item('acBallStuds', x - 24, y, z);
    cyl(stud, m.steel, -6, 0, 0, 3.8, 18, 'x', 12);
    cyl(stud, m.light, -9, 0, 0, 6, 6, 'x', 6);
    const ball = new T.Mesh(new T.SphereGeometry(5.5, 10, 6), m.steel);
    ball.position.x = 4;
    stud.add(ball);
  }
  const stay = item('acSuctionStay', -164, 202, -352);
  ring(stay, m.black, 0, 0, 0, 15, 10.6, 17, 'x', 16);
  box(stay, m.dark, 0, -18, 8, 17, 14, 7, 1);
  const foot = poly(
    [
      [-12, 4],
      [12, 4],
      [12, 35],
      [-12, 35],
    ],
    3,
  );
  hole(foot, 0, 23, 3.3);
  shelf(stay, m.steel, foot, -27, 4);
  cyl(stay, m.steel, 0, -22, 23, 3, 14, 'y', 12);
  nut('acPlasticNut', -164, 179, -329, 'y', 11, true);
  ring(liquid, m.black, -296, 185, 292, 10, 7, 14, 'z', 14);
  const lug = poly(
    [
      [-340, 283],
      [-296, 283],
      [-296, 301],
      [-340, 301],
    ],
    3,
  );
  hole(lug, -325, 292, 3.2);
  shelf(liquid, m.dark, lug, 173, 5);
  screw(part('acTap'), [-325, 178, 292], [0, 1, 0], 6, 16);
}

// 64_2843. The lower chamber carries the evaporator and a sloping
// condensate pan. The circular side opening accepts the blower assembly.
function airHandler({
  item,
  local,
  frame,
  matrix,
  m,
  box,
  cyl,
  pipe,
  ring,
  poly,
  hole,
  across,
  face,
  shelf,
  nut,
}: ClimateTools) {
  const shell = item('hvacCase', 100, 158, -547);
  // A removable front closes the C-shaped housing. Actual pipe bores
  // keep both pairs of lines clear of the wall and the reinforcing ribs.
  const chamber = poly(
    [
      [111, 55],
      [111, 62],
      [78, 126],
      [-49, 137],
      [-109, 84],
      [-122, 20],
      [-101, -116],
      [-34, -134],
      [97, -134],
      [111, -118],
      [111, -90],
      [103, -90],
      [103, -115],
      [94, -126],
      [-32, -126],
      [-92, -109],
      [-113, 22],
      [-101, 81],
      [-48, 128],
      [71, 119],
      [103, 57],
      [103, 55],
    ],
    8,
  );
  across(shell, m.black, chamber, 0, 278);
  const front = poly(
    [
      [-138, -92],
      [138, -92],
      [138, 57],
      [-138, 57],
    ],
    4,
  );
  for (const [x, y, r] of [
    [-61, 1, 13],
    [-29, -25, 9],
    [51, -25, 13],
    [100, 5, 13],
  ]) {
    hole(front, x, y, r);
    ring(shell, m.trimEdge, x, y, 112, r + 2, r, 4, 'z', 20);
  }
  face(shell, m.black, front, 104, 7);
  const side = poly(
    [
      [-101, -116],
      [-34, -134],
      [97, -134],
      [111, -118],
      [111, 62],
      [78, 126],
      [-49, 137],
      [-109, 84],
      [-122, 20],
    ],
    23,
  );
  hole(side, 0, 57, 60, 60, 32);
  across(shell, m.black, side, -139, 6);
  across(shell, m.black, side, 139, 6);
  cyl(shell, m.dark, 143, 57, 0, 62, 7, 'x', 30);
  for (const x of [-139, -72, 0, 72, 139])
    across(shell, m.trimEdge, chamber, x, 4).scale.set(1.034, 1.034, 1);
  for (const s of [-1, 1]) {
    const panel = local(shell, 142 * s, 0, 0);
    ring(panel, m.dark, 0, 57, 0, 66, 60, 14, 'x', 32);
    for (let i = 0; i < 9; i++) {
      const rib = local(panel, 0, 57, 0);
      rib.rotation.x = (i * tau) / 9;
      box(rib, m.black, 4 * s, 74, 0, 9, 23, 4);
    }
    for (let i = -3; i <= 3; i++) box(panel, m.black, s * 6, -61, i * 25, 11, 101, 4);
    for (const y of [-96, -60, -29]) box(panel, m.black, s * 8, y, 0, 13, 4, 183);
    box(panel, m.dark, 8 * s, -90, 108, 32, 55, 14, 3);
  }
  for (const y of [-80, -53, 28, 55]) box(shell, m.trimEdge, 0, y, 112, 260, 3, 7);
  for (const y of [-65, -34, -3, 28]) box(shell, m.trimEdge, 0, y, -111, 260, 3, 8);
  const flare = local(shell, 0, 126, 0);
  shelf(flare, m.black, frame(302, 158, 9, 16), -12, 31);
  shelf(flare, m.trimEdge, frame(317, 171, 15, 16), 16, 7);
  for (const x of [-64, 64]) box(flare, m.black, x, 3, 31, 5, 39, 80);
  box(flare, m.black, 0, 5, -12, 288, 39, 5);
  for (const x of [-133, 133]) {
    const boss = local(shell, x, 131, 92);
    ring(boss, m.dark, 0, 0, 0, 14, 3.8, 27, 'y', 16);
    box(boss, m.black, 0, -6, -10, 26, 15, 19);
    const bolt = item('hvacBolts', 100 + x, 303, -455);
    cyl(bolt, m.steel, 0, -10, 0, 3, 20, 'y', 10);
    cyl(bolt, m.light, 0, 1, 0, 7, 2, 'y', 14);
    cyl(bolt, m.steel, 0, 4, 0, 6, 5, 'y', 6);
    cyl(shell, m.steel, x, -83, 111, 3, 42, 'z', 10);
    box(shell, m.black, x, -83, 113, 31, 28, 18, 3);
    nut('hvacNuts', 100 + x, 75, -425, 'z', 8);
  }
  // 01 includes both the shell and the evaporator. The line block
  // mates with the two refrigerant seals at the engine side of the cowl.
  const evaporator = item('hvacEvaporator', 100, 149, -483);
  matrix(evaporator, 222, 167, 35, 5);
  for (const [x, y, r] of [
    [-61, 10, 10],
    [-29, -16, 6],
  ]) {
    ring(evaporator, m.milled, x, y, 65, r + 3, r, 5, 'z', 18);
    pipe(
      evaporator,
      m.light,
      [
        [x, y, 75],
        [x, y, 51],
        [x, y, 24],
        [-90, y, 23],
        [-111, y, 8],
      ],
      r,
    );
  }
  const covers = item('hvacCovers', 100, 158, -547);
  box(covers, m.dark, 25, -51, 117, 203, 19, 8, 2);
  box(covers, m.black, 25, -51, 121, 193, 8, 5);
  for (const x of [-66, 116]) ring(covers, m.dark, x, -51, 124, 8, 4, 4, 'z', 14);
  box(covers, m.black, 149, -42, -35, 12, 100, 23, 2);
  for (const y of [-79, -7]) ring(covers, m.dark, 155, y, -35, 8, 4, 4, 'x', 14);
  ring(covers, m.black, 154, 57, 0, 53, 42, 18, 'x', 26);
  cyl(covers, m.black, 159, 57, 0, 42, 14, 'x', 22);
  const seal = item('hvacSeals', 100, 158, -547);
  shelf(seal, m.rubber, frame(311, 169, 10, 16), 149, 6);
  box(seal, m.rubber, 0, 152, -12, 297, 6, 9);
  box(seal, m.rubber, 0, 152, 34, 9, 6, 79);
  ring(seal, m.rubber, -147, 57, 0, 69, 60, 5, 'x', 30);
  box(seal, m.rubber, 25, -51, 113, 199, 22, 4);
  const pan = item('hvacDrain', 99, 24, -527);
  cyl(pan, m.rubber, 0, -10, 0, 23, 22, 'y', 22, 13);
  pipe(
    pan,
    m.rubber,
    [
      [0, -19, 0],
      [0, -39, 0],
      [3, -46, -22],
      [5, -46, -51],
    ],
    10,
  );
  box(pan, m.black, 5, -48, -51, 23, 11, 15, 2);
  ring(item('hvacDrainRing', 99, 24, -527), m.dark, 0, 0, 0, 28, 20, 7, 'y', 22);

  const intake = item('hvacIntake', -193, 252, -547);
  const cowl = poly(
    [
      [-100, -41],
      [-98, 63],
      [-58, 97],
      [74, 97],
      [105, 56],
      [105, -46],
      [80, -100],
      [-60, -91],
    ],
    27,
  );
  hole(cowl, 0, -37, 72, 72, 32);
  across(intake, m.black, cowl, 50, 12);
  ring(intake, m.black, 94, -37, 0, 85, 79, 99, 'x', 36);
  for (const x of [49, 111, 140]) ring(intake, m.dark, x, -37, 0, 89, 82, 6, 'x', 32);
  ring(intake, m.black, 145, -37, 0, 81, 61, 9, 'x', 32);
  const inlet = local(intake, -21, 38, 7);
  across(inlet, m.black, frame(169, 115, 9, 21), 0, 134);
  across(inlet, m.trimEdge, frame(184, 130, 13, 26), -70, 11);
  const felt = local(seal, -387, 132, 7);
  across(felt, m.rubber, frame(182, 129, 10, 21), 0, 6);
  // A coarse louvre protects the top of the inlet chamber.
  for (let i = -5; i <= 5; i++) box(inlet, m.dark, 11 * i, 60, 0, 4, 5, 144);
  for (let i = -3; i <= 3; i++) box(inlet, m.black, 0, 63, 20 * i, 118, 3, 3);
  for (const z of [-61, 61]) box(inlet, m.trimEdge, 0, 61, z, 123, 7, 7);
  for (let i = -3; i < 4; i++) box(inlet, m.trimEdge, -62, 0, 19 * i, 6, 99, 3);
  // Lower aperture feeds the circular chamber.
  const branch = local(intake, 6, -14, 0);
  shelf(branch, m.black, frame(89, 134, 8, 17), -31, 28);
  box(intake, m.black, 35, -52, 0, 33, 46, 142, 8);
  // Supporting ribs from the inlet box to the blower neck.
  for (const z of [-64, 64]) {
    const profile = poly(
      [
        [-52, -18],
        [39, -18],
        [39, -88],
        [30, -88],
      ],
      5,
    );
    face(intake, m.trimEdge, profile, z, 5);
  }
  // The field of narrow blades is visible when the blower is isolated.
  const blower = item('hvacBlower', -99, 215, -547);
  for (const x of [-33, 33]) ring(blower, m.dark, x, 0, 0, 72, x < 0 ? 30 : 62, 5, 'x', 36);
  for (let i = 0; i < 38; i++) {
    const blade = local(blower, 0, 0, 0);
    blade.rotation.x = (i * tau) / 38;
    box(blade, m.black, 0, 65, 0, 64, 14, 2.1).rotation.x = 0.38;
  }
  cyl(blower, m.dark, -33, 0, 0, 35, 63, 'x', 28, 43);
  cyl(blower, m.black, -69, 0, 0, 54, 18, 'x', 26);
  ring(blower, m.black, -59, 0, 0, 76, 45, 7, 'x', 32);
  for (let i = 0; i < 6; i++) {
    const lug = local(blower, 0, 0, 0);
    lug.rotation.x = (i * tau) / 6;
    ring(lug, m.black, -59, 73, 0, 8, 3, 11, 'x', 12);
  }
  const regulator = item('hvacRegulator', -190, 215, -547);
  cyl(regulator, m.dark, 0, 0, 0, 47, 19, 'x', 32);
  ring(regulator, m.black, -11, 0, 0, 49, 42, 8, 'x', 28);
  box(regulator, m.black, -19, 0, 0, 21, 59, 54, 6);
  box(regulator, m.dark, -32, 7, 0, 11, 28, 43, 2);
  for (let i = -3; i <= 3; i++) box(regulator, m.al, -22, -17, i * 6, 18, 18, 2);
}

function airElectrics({ m, item, box, cyl, ring, pipe, frame, face }: ClimateTools) {
  const heater = item('hvacHeater', 100, 124, -591);
  face(heater, m.black, frame(264, 117, 8), -17, 34);
  for (let x = -119; x <= 119; x += 5) box(heater, m.dark, x, 0, 0, 1.6, 104, 27);
  for (const y of [-45, -22, 0, 22, 45]) {
    box(heater, m.steel, 0, y, 0, 249, 8, 30);
    box(heater, m.al, 0, y, 15, 249, 3, 3);
  }
  box(heater, m.black, 121, 0, 0, 17, 95, 31, 2);
  box(heater, m.dark, 150, 0, 0, 39, 101, 43, 6);
  box(heater, m.black, 170, 26, 0, 15, 28, 40, 2);
  for (const z of [-11, 0, 11]) box(heater, m.brass, 177, 27, z, 6, 16, 3);

  const loom = item('hvacLoom');
  function harness(points: Point3[], r = 2.2) {
    pipe(loom, m.rubber, points, r);
    box(loom, m.dark, ...points[0], 14, 11, 15, 1);
  }
  harness(
    [
      [291, 149, -590],
      [313, 156, -597],
      [287, 205, -612],
      [217, 241, -657],
      [85, 248, -667],
      [-30, 237, -664],
      [-69, 214, -645],
      [-137, 199, -637],
      [-195, 173, -612],
      [-222, 180, -564],
      [-222, 222, -546],
    ],
    4.8,
  );
  for (const x of [-7, 63, 205]) ring(loom, m.dark, x, 244, -663, 6, 4, 13, 'x', 12);
  // Four geared flaps, each with a separate electrical spur.
  for (const [x, y, z, side] of [
    [258, 240, -621, 1],
    [259, 80, -512, 1],
    [-61, 92, -610, -1],
    [-53, 85, -490, -1],
  ]) {
    const motor = item('hvacActuators', x, y, z);
    box(motor, m.black, 0, 0, 0, 19, 33, 63, 6);
    cyl(motor, m.black, 0, 4, 21, 21, 21, 'x', 18);
    cyl(motor, m.dark, -side * 16, 4, 21, 7, 17, 'x', 12);
    box(motor, m.trimEdge, -side * 21, 11, 28, 6, 8, 29, 1).rotation.x = -0.42;
    for (const dz of [-31, 32]) ring(motor, m.dark, 0, -12, dz, 6, 3, 18, 'x', 12);
    box(motor, m.dark, side * 8, 7, -26, 12, 18, 19, 2);
    const X = x + side * 22;
    harness([
      [X, y + 7, z - 26],
      [X + side * 10, y + 19, z - 26],
      [X + side * 5, y + 46, z - 30],
      [X, 204, -622],
      [side > 0 ? 218 : -68, 237, -657],
    ]);
  }
  for (const [id, x, y, z] of [
    ['hvacEvapSensor', 167, 170, -423],
    ['hvacAirSensors', -8, 254, -435],
    ['hvacAirSensors', 212, 254, -435],
  ] as const) {
    const sensor = item(id, x, y, z);
    cyl(sensor, m.dark, 0, 0, -24, 4, 49, 'z', 12);
    ring(sensor, m.black, 0, 0, -4, 9, 4, 6, 'z', 14);
    box(sensor, m.black, 0, 0, 6, 17, 12, 16, 2);
    const s = x > 100 ? 1 : -1;
    harness(
      [
        [x, y, z + 15],
        [x + 24 * s, y + 6, z + 32],
        [100 + 166 * s, y + 17, -422],
        [100 + 180 * s, 220, -534],
        [100 + 166 * s, 220, -636],
        [s > 0 ? 216 : -42, 236, -655],
      ],
      1.6,
    );
  }
}

// 64_2800. Three independent paths leave the bottom of the unit.
// The centre outlet rises at the console while the wider floor ducts
// continue under the front seats. Their lengths are illustrative.
function distribution(api: ClimateTools) {
  const { item, part, stay, box, m, screw, nut } = api;
  for (const side of [-1, 1]) {
    const x = (distance: number) => 100 + side * distance;
    const cold = item(side > 0 ? 'ductColdLeft' : 'ductColdRight');
    duct(api, cold, [
      [x(74), 313, -513, 69, 123],
      [x(74), 340, -519, 65, 112],
      [x(112), 367, -528, 69, 71],
      [x(184), 369, -537, 62, 54],
      [x(304), 368, -544, 53, 43],
      [x(431), 352, -552, 53, 41],
      [x(514), 324, -563, 53, 39],
      [x(558), 321, -590, 64, 33],
      [x(566), 320, -629, 80, 35],
    ]);
    duct(api, cold, [
      [x(78), 342, -530, 80, 46],
      [x(78), 337, -579, 76, 45],
      [x(78), 322, -629, 92, 42],
      [x(78), 322, -671, 101, 43],
    ]);
    for (const [d, y, z, w, h] of [
      [186, 369, -537, 62, 54],
      [300, 368, -544, 53, 43],
      [428, 352, -552, 53, 41],
    ]) {
      const brace = api.local(cold, x(d), y, z);
      api.across(brace, m.trimEdge, api.frame(w + 6, h + 6, 5, 8), 0, 6);
      box(brace, m.black, 0, h / 2 + 5, 0, 18, 6, 14, 1);
    }
    const foot = item(side > 0 ? 'ductFootLeft' : 'ductFootRight');
    duct(api, foot, [
      [x(128), 99, -603, 58, 50],
      [x(171), 91, -617, 56, 50],
      [x(208), 75, -638, 60, 55],
      [x(271), 62, -656, 69, 37],
      [x(370), 52, -661, 78, 32],
      [x(452), 34, -674, 85, 31],
      [x(495), 12, -681, 93, 26],
    ]);
    for (const [d, y, z] of [
      [212, 91, -608],
      [415, 55, -627],
    ]) {
      stay(foot, x(d), y, z, 5);
      screw(part('ductFasteners'), [x(d), y + 4, z + 7], [0, 1, 0], 5, 18);
    }
    const adapter = item('ductSideAdapters');
    duct(
      api,
      adapter,
      [
        [x(77), 47, -736, 50, 45],
        [x(83), 35, -769, 50, 44],
        [x(94), 19, -785, 65, 36],
        [x(92), 6, -799, 67, 35],
        [x(89), 8, -821, 72, 29],
      ],
      true,
    );
    const floor = item(side > 0 ? 'ductFloorLeft' : 'ductFloorRight');
    duct(
      api,
      floor,
      [
        [x(89), 8, -821, 72, 29],
        [x(90), -4, -845, 74, 27],
        [x(107), -7, -932, 82, 27],
        [x(178), -12, -1004, 99, 29],
        [x(236), -14, -1087, 126, 31],
        [x(241), -13, -1220, 136, 30],
      ],
      true,
    );
    box(floor, m.trimEdge, x(235), 3, -1127, 5, 4, 126);
    box(floor, m.black, x(295), -9, -1090, 52, 7, 24, 2);
    nut('ductNuts', x(309), -5, -1090, 'y', 15, true);
    const rear = item(side > 0 ? 'ductRearLeft' : 'ductRearRight');
    duct(
      api,
      rear,
      [
        [x(241), -13, -1220, 136, 30],
        [x(241), -13, -1261, 132, 28],
        [x(246), -22, -1312, 105, 24],
        [x(247), -21, -1348, 114, 24],
        [x(247), -14, -1381, 134, 25],
      ],
      true,
    );
    for (const offset of [-39, 0, 39]) box(rear, m.trimEdge, x(247) + offset, -14, -1379, 3, 21, 10);
  }
  const distributor = item('ductDistributor');
  duct(
    api,
    distributor,
    [
      [100, 69, -640, 203, 62],
      [100, 69, -680, 202, 60],
      [100, 55, -705, 206, 56],
      [100, 47, -736, 209, 46],
    ],
    true,
  );
  for (const x of [49, 151]) box(distributor, m.trimEdge, x, 48, -720, 4, 45, 33);
  duct(
    api,
    item('ductAdapter'),
    [
      [100, 47, -736, 91, 46],
      [100, 42, -766, 90, 45],
      [100, 39, -793, 83, 42],
      [100, 36, -809, 76, 39],
      [100, 34, -844, 74, 36],
    ],
    true,
  );
  const middle = item('ductRearCentre');
  duct(
    api,
    middle,
    [
      [100, 34, -844, 74, 36],
      [100, 33, -898, 73, 34],
      [100, 32, -1008, 73, 30],
      [100, 31, -1121, 71, 31],
      [100, 32, -1260, 75, 35],
      [100, 36, -1366, 83, 36],
      [100, 49, -1415, 97, 46],
      [100, 90, -1458, 123, 58],
    ],
    true,
  );
  box(middle, m.trimEdge, 100, 48, -936, 4, 4, 139);
}

export function climate(api: ModelTools) {
  const f = fittings(api);
  refrigerant(f);
  airHandler(f);
  airElectrics(f);
  distribution(f);
  // These two subassemblies share the dashboard datum. Keep the case
  // behind the firewall while the engine-side unions stay on the front.
  for (const id of [...members.climate, ...members.airDucts]) api.part(id).position.z -= 155;
  heaterCircuit(f);
  airOutlets(f);
  freshAir(f);
}
