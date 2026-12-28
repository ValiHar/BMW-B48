import type { Group } from 'three';
import type { Finish, Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';

// The under-bonnet view shows a hollow double seal over the plenum
// and a separate, much thinner tie bar. Both bow around the intake.
// Dimensions and clearances are estimated from the surrounding hardware.
export function cowlTrim(api: ModelTools) {
  const { m, part, pipe, ring, box, bolt, poly, shelf } = api;
  const cowl = part('bayCowl'),
    brace = part('bayFirewallBrace');
  grille(api, cowl);
  bulkhead(api, cowl);
  jumpPoint(api);

  // Stations run from the centre of the scuttle to one suspension tower.
  // Reflect them about the X=100 vehicle centreline.
  function bow(stations: Point3[]): Point3[] {
    return [
      ...stations
        .slice(1)
        .reverse()
        .map<Point3>(([x, y, z]) => [100 - x, y, z]),
      ...stations.map<Point3>(([x, y, z]) => [100 + x, y, z]),
    ];
  }
  const rim = bow([
    [0, 560, -263],
    [211, 559, -252],
    [351, 554, -232],
    [420, 547, -205],
    [502, 537, -140],
    [606, 535, -58],
    [665, 531, -12],
  ]);
  rail(api, cowl, m.trimEdge, rim, 34, 52);
  for (const [dy, dz, r] of [
    [6, -10, 11],
    [0, 10, 12],
    [-16, 15, 4],
    [-44, 16, 3],
  ]) {
    pipe(
      cowl,
      m.rubber,
      rim.map(([x, y, z]) => [x, y + dy, z + dz]),
      r,
    );
  }
  for (const x of [-120, 100, 320]) {
    box(cowl, m.trim, x, 518, -244 + Math.abs(x - 100) * 0.05, 28, 58, 9, 3);
  }

  const tie = bow([
    [0, 504, -98],
    [248, 502, -94],
    [418, 498, -88],
    [495, 491, -78],
    [561, 476, -59],
  ]);
  rail(api, brace, m.trim, tie, 40, 16);
  pipe(
    brace,
    m.trimEdge,
    tie.map(([x, y, z]) => [x, y - 14, z + 19]),
    2.5,
  );
  for (const sign of [-1, 1]) {
    const x = 100 + sign * 561;
    const foot = poly(
      [
        [x - 28 * sign, -48],
        [x + 28 * sign, -48],
        [x + 78 * sign, -110],
        [x + 67 * sign, -134],
        [x + 30 * sign, -134],
        [x - 28 * sign, -84],
      ],
      10,
    );
    shelf(brace, m.trim, foot, 460, 6, 1);
    const pin = x + sign * 47;
    ring(brace, m.black, pin, 469, -117, 17, 5, 8);
    bolt(brace, pin, 473, -117, 'y', 8);
    ring(brace, m.rubber, x, 469, -58, 17, 8, 7);
    bolt(brace, x, 475, -58, 'y', 7);
  }
  const tag = box(brace, m.white, 553, 496, -84, 67, 1, 18);
  tag.rotation.z = -0.09;
  tag.rotation.y = -0.12;
  for (let i = 0; i < 8; i++) box(brace, m.trimEdge, 533 + i * 3, 499 - i * 0.27, -86 + i * 0.36, 1.2, 1, 11);

  for (const s of [-1, 1]) {
    const x = 100 + s * 534;
    for (const z of [-257, -212]) {
      const dx = x + (z + 257) * s * 0.36;
      ring(cowl, m.black, dx, 503, z, 15, 5, 9);
      bolt(cowl, dx, 509, z, 'y', 6);
    }
  }
}

// A constant folded section swept along X avoids the roll a round tube
// would introduce near the ends of the bar.
function rail({ T }: ModelTools, g: Group, finish: Finish, path: Point3[], width: number, height: number) {
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
  const points = curve.getPoints(48);
  const corners = [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, -height],
    [-width / 2, -height],
  ];
  const positions: number[] = [],
    triangles: number[] = [];
  for (const [i, p] of points.entries()) {
    for (const [dz, dy] of corners) positions.push(p.x, p.y + dy, p.z + dz);
    if (!i) continue;
    for (let edge = 0; edge < 4; edge++) {
      const a = (i - 1) * 4 + edge,
        b = (i - 1) * 4 + ((edge + 1) % 4);
      triangles.push(a, b, b + 4, a, b + 4, a + 4);
    }
  }
  const end = (points.length - 1) * 4;
  triangles.push(0, 2, 1, 0, 3, 2, end, end + 1, end + 2, end, end + 2, end + 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(triangles);
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  g.add(new T.Mesh(flat, finish));
}

function grille({ T, m, shelf, poly, slot, box, pipe }: ModelTools, cowl: Group) {
  const grille = new T.Group();
  grille.position.set(100, 528, -427);
  grille.rotation.x = -0.5;
  cowl.add(grille);
  const contour = () =>
    poly(
      [
        [-464, -58],
        [-271, -65],
        [0, -68],
        [271, -65],
        [464, -58],
        [482, 15],
        [459, 63],
        [181, 70],
        [0, 75],
        [-181, 70],
        [-459, 63],
        [-482, 15],
      ],
      20,
    );
  const grilleTop = contour();
  for (let i = -38; i <= 38; i++) {
    const taper = 1 - (Math.abs(i) / 38) ** 1.8;
    const depth = 25 + 69 * taper;
    slot(grilleTop, i * 11, -42 + depth / 2, 6.6, depth, 3);
  }
  shelf(grille, m.trimEdge, grilleTop, -4, 5);
  shelf(grille, m.void, contour(), -11, 3);
  for (const z of [-25, -7, 11, 29, 47]) box(grille, m.black, 0, -6, z, 882, 3, 4);
  pipe(
    grille,
    m.rubber,
    [
      [-454, 5, -54],
      [-217, 5, -58],
      [0, 5, -59],
      [217, 5, -58],
      [454, 5, -54],
    ],
    7,
  );
  for (const s of [-1, 1]) {
    pipe(
      grille,
      m.black,
      [
        [s * 133, 4, 58],
        [s * 255, 4, 39],
        [s * 357, 4, 7],
        [s * 438, 4, -21],
      ],
      5,
    );
  }
  // The ledge is raised over the 12 V distribution box. Its outboard
  // ends fall away below the hinge hardware and the damper seats.
  const ledge = poly(
    [
      [-356, -388],
      [541, -388],
      [562, -303],
      [524, -208],
      [430, -231],
      [296, -244],
      [100, -255],
      [-96, -244],
      [-247, -230],
      [-338, -207],
    ],
    26,
  );
  shelf(cowl, m.trimEdge, ledge, 539, 6, 1);
  for (const s of [-1, 1]) {
    const edge = (x: number) => 100 + s * x;
    const wing = poly(
      [
        [edge(418), -339],
        [edge(547), -360],
        [edge(638), -310],
        [edge(662), -240],
        [edge(642), -40],
        [edge(565), -83],
        [edge(435), -182],
      ],
      35,
    );
    shelf(cowl, m.trim, wing, 490, 9, 1);
    const cheek = poly(
      [
        [edge(394), -380],
        [edge(460), -347],
        [edge(458), -226],
        [edge(423), -204],
      ],
      17,
    );
    shelf(cowl, m.trimEdge, cheek, 491, 51, 2);
    for (let i = 0; i < 6; i++) box(cowl, m.black, edge(580), 502, -312 + i * 8, 67, 6, 3, 1);
    pipe(
      cowl,
      m.trim,
      [
        [edge(599), 499, -325],
        [edge(639), 499, -258],
        [edge(636), 499, -134],
        [edge(630), 499, -44],
      ],
      5,
    );
  }
}

function bulkhead(api: ModelTools, cowl: Group) {
  const { m, pipe, ring, bolt } = api;
  // The recessed acoustic liner turns back behind the pair of supply
  // leads on the way to the battery. Keep the aluminium wall behind it.
  const liner: Point3[] = [
    [-393, 488, -331],
    [-352, 503, -383],
    [-286, 506, -383],
    [-228, 507, -334],
    [-24, 510, -299],
    [126, 510, -288],
    [167, 510, -308],
    [181, 510, -393],
    [215, 510, -457],
    [293, 510, -475],
  ];
  rail(api, cowl, m.rubber, liner, 13, 184);
  for (const dy of [39, 163]) {
    pipe(
      cowl,
      m.trimEdge,
      liner.map(([x, y, z]) => [x, y - dy, z + 7]),
      4,
    );
  }
  for (const [x, y, z] of liner.slice(1, 5)) {
    ring(cowl, m.black, x, y - 64, z + 8, 15, 5, 5, 'z');
    bolt(cowl, x, y - 64, z + 11, 'z', 6);
  }
}

function jumpPoint({ m, part, poly, shelf, hole, face, box, cyl, ring, pipe }: ModelTools) {
  const cowl = part('bayCowl');
  // The service post projects through the front shelf. The AGM clamp,
  // fused distribution block and separator remain intact underneath.
  const lid = poly(
    [
      [296, -255],
      [575, -255],
      [596, -197],
      [567, -133],
      [490, -125],
      [471, -76],
      [390, -59],
      [346, -76],
      [337, -133],
      [296, -180],
    ],
    20,
  );
  const post = part('batteryBox');
  const x = 354,
    z = -184;
  hole(lid, x, z, 20);
  shelf(cowl, m.trimEdge, lid, 461, 7, 1);
  const shield = poly(
    [
      [292, 276],
      [611, 276],
      [611, 391],
      [625, 408],
      [625, 498],
      [545, 498],
      [545, 540],
      [292, 540],
    ],
    7,
  );
  hole(shield, x, 442, 16);
  face(cowl, m.trim, shield, -257, 8, 1);
  ring(cowl, m.rubber, x, 442, -253, 19, 14, 14, 'z');
  box(cowl, m.trim, 622, 447, -362, 6, 104, 215, 2);
  box(cowl, m.trim, 609, 350, -362, 6, 90, 215, 2);
  box(cowl, m.trimEdge, 615, 395, -362, 19, 5, 215, 2);
  // A sealed cable passage in the rear battery screen carries the
  // fused feed and the battery monitor lead to the left-hand breakout.
  const rear = poly(
    [
      [292, 277],
      [618, 277],
      [618, 515],
      [292, 515],
    ],
    4,
  );
  hole(rear, 592, 426, 15);
  face(cowl, m.rubber, rear, -477.5, 7);
  ring(cowl, m.trimEdge, 592, 426, -474, 20, 14, 10, 'z');
  for (const [px, pz] of [
    [312, -218],
    [421, -111],
    [539, -173],
  ]) {
    cyl(cowl, m.black, px, 470, pz, 14, 5);
    ring(cowl, m.trim, px, 473, pz, 10, 8, 3);
    box(cowl, m.foam, px, 473, pz, 11, 2, 2);
  }
  pipe(
    post,
    m.rubber,
    [
      [354, 490, -281],
      [354, 484, -266],
      [354, 464, -266],
      [354, 448, -265],
      [354, 442, -254],
      [354, 438, -235],
      [354, 438, -193],
      [354, 452, -184],
    ],
    6,
  );
  ring(cowl, m.black, x, 469, z, 32, 19, 7);
  cyl(post, m.black, x, 474, z, 17, 51);
  ring(post, m.trim, x, 489, z, 21, 17, 9);
  cyl(post, m.servoRed, x, 504, z, 20, 24, 'y', 28, 18);
  box(post, m.servoRed, x + 19, 503, z, 12, 16, 17, 3);
  cyl(post, m.servoRed, x, 516, z, 22, 6);
  for (const turn of [0, Math.PI / 2]) box(post, m.servoRed, x, 520, z, 22, 3, 4, 1).rotation.y = turn;
}
