import type { Point2, Point3 } from '../types.ts';
import type { HeadTools } from './index.ts';
// Molded shell 11147935407. The rear bevel, dropped front apron and
// diagonal field are traced in plan. Section heights are approximate.
const outline: Point2[] = [
  [-241, -28],
  [-235, -62],
  [-203, -110],
  [-170, -128],
  [88, -126],
  [137, -108],
  [195, 21],
  [196, 61],
  [184, 137],
  [169, 140],
  [106, 197],
  [87, 209],
  [-134, 210],
  [-168, 202],
  [-222, 161],
  [-237, 135],
];
function scaled(f: number): Point2[] {
  return outline.map(([x, z]) => [(x + 25) * f - 25, (z - 40) * f + 40]);
}

// Join rounded sections into a continuous shell, including the return
// on the underside. Lower the front edge to clear the oil filler on top.
function skirt({ T, poly, shroud, m }: HeadTools) {
  const path = poly(outline, 27).getPoints(6);
  if (path[0].distanceTo(path[path.length - 1]) < 0.001) path.pop();
  const n = path.length,
    vertices = [],
    indices = [];
  const sections = [
    [0.881, 441.7, 0],
    [0.905, 441.7, 0],
    [0.924, 440.9, 0],
    [0.968, 435, 0.15],
    [0.993, 428, 0.34],
    [1, 422, 0.48],
    [1, 414, 1],
    [0.98, 414, 1],
    [0.976, 424, 0.35],
    [0.9, 434, 0],
    [0.881, 434, 0],
  ];
  for (const [j, [size, height, drop]] of sections.entries()) {
    for (const [i, { x, y: z }] of path.entries()) {
      const front = Math.max(0, (z - 127) / 83);
      const lip = height - drop * (front * 15 + Math.max(0, (-x - 161) / 80) * 6);
      vertices.push((x + 25) * size - 25, lip, (z - 40) * size + 40);
      if (!j) continue;
      const a = (j - 1) * n + i,
        b = (j - 1) * n + ((i + 1) % n);
      indices.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  shroud.add(new T.Mesh(geo, m.trim));
}

export function acousticCover(api: HeadTools) {
  const { T, m, box, cyl, pipe, ring, capX, capZ, part, shroud, poly, hole, shelf } = api;
  skirt(api);
  const roof = poly(scaled(0.89), 24);
  hole(roof, capX, capZ, 44, 44, 64);
  shelf(shroud, m.trim, roof, 434, 7.7);
  const field = poly(
    [
      [-219, -21],
      [-209, -62],
      [-167, -108],
      [-124, -52],
      [149, 30],
      [160, 44],
      [150, 142],
      [132, 150],
      [-214, 147],
    ],
    14,
  );
  hole(field, capX, capZ, 44, 44, 64);
  shelf(shroud, m.trimEdge, field, 441.75, 1.3, 0.46);
  // Low pentagonal ridge on the insert, beside the embossed stripe.
  const ridge: Point2[] = [
    [-169, -71],
    [-131, -36],
    [92, 28],
    [108, 64],
    [91, 82],
    [-122, 89],
    [-147, 58],
  ];
  const panel = poly(ridge, 10);
  hole(panel, capX, capZ, 43, 43, 64);
  shelf(shroud, m.trimEdge, panel, 443.45, 0.65, 0.51);
  // Funnel around the cap is open through every layer of the cover.
  const funnel = new T.LatheGeometry(
    [
      [32, 419],
      [32, 432],
      [34, 437],
      [38, 442],
      [42, 444.6],
      [45, 444.6],
      [45, 434],
      [36, 428],
      [35, 419],
      [32, 419],
    ]
      .reverse()
      .map(([r, y]) => new T.Vector2(r, y)),
    64,
  );
  const lip = new T.Mesh(funnel, m.trimEdge);
  lip.position.set(capX, 0, capZ);
  shroud.add(lip);

  // Five parallel strips. The middle three stop at the wordmark.
  for (let i = 0; i < 5; i++) {
    const paths =
      i === 0 || i === 4
        ? [[-207, 143]]
        : [
            [-207, -129],
            [-56, 143],
          ];
    for (const [a, b] of paths) box(shroud, m.light, (a + b) / 2, 444, 96 + i * 7.7, b - a, 1.1, 5.4, 0.4);
  }
  // The foam follows the two cam banks, with grooves for the harness.
  const pad = poly(scaled(0.93), 23);
  hole(pad, capX, capZ, 37, 37, 56);
  shelf(shroud, m.foam, pad, 424, 9, 1);
  for (const z of [-58, 85, 121]) {
    const path: Point3[] = [
      [-196, 424, z],
      [-151, 424, z + 8],
      [-82, 424, z + 6],
      [-24, 424, z + 12],
      [38, 424, z + 2],
      [115, 424, z],
      [135, 424, z + 8],
    ];
    pipe(shroud, m.foam, path, 5);
  }
  for (const x of [-183, -98, 0, 87, 137]) {
    box(shroud, m.foam, x, 421, -29, 16, 6, 56, 2);
    box(shroud, m.foam, x, 421, 144, x > 110 ? 13 : 22, 6, x > 110 ? 15 : 31, 2);
  }
  const studs = part('ballStuds');
  for (const [x, z] of [
    [-176, -59],
    [115, -52],
    [-176, 65],
    [132, 73],
  ]) {
    cyl(studs, m.steel, x, 405, z, 3.4, 22, 'y', 14);
    cyl(studs, m.dark, x, 398, z, 7, 5, 'y', 6);
    cyl(studs, m.light, x, 414, z, 5.5, 4, 'y', 20);
    cyl(studs, m.light, x, 417, z, 3.2, 2, 'y', 18, 5.5);
    ring(part('bushings'), m.rubber, x, 417, z, 10, 5.4, 12, 'y', 24);
    ring(shroud, m.trimEdge, x, 421, z, 14, 10.2, 8, 'y', 28);
  }
  // Letterforms drawn as closed contours, independent of external fonts.
  function letter(x: number, points: Point2[], holes: Point2[][] = []) {
    const shift = (p: Point2[]): Point2[] => p.map(([u, v]) => [x + u, 122 - v]);
    const q = poly(shift(points));
    for (const p of holes) q.holes.push(poly(shift(p), 0, true));
    shelf(shroud, m.light, q, 443.47, 0.92);
  }
  letter(
    -125,
    [
      [0, 0],
      [0, 22],
      [10, 22],
      [13, 21.5],
      [15, 20],
      [16, 17],
      [15.6, 14],
      [13, 11.8],
      [16, 9.6],
      [16.8, 6.6],
      [16, 3],
      [14, 1],
      [10, 0],
    ],
    [
      [
        [4.6, 4],
        [10, 4],
        [12, 5],
        [12, 8],
        [10, 9.5],
        [4.6, 9.5],
      ],
      [
        [4.6, 13],
        [9, 13],
        [11, 14],
        [11, 17],
        [9, 18],
        [4.6, 18],
      ],
    ],
  );
  letter(-106, [
    [0, 0],
    [0, 22],
    [6, 22],
    [10.5, 9],
    [15, 22],
    [21, 22],
    [21, 0],
    [16.7, 0],
    [16.7, 14],
    [12, 1],
    [9, 1],
    [4.3, 14],
    [4.3, 0],
  ]);
  letter(-83, [
    [0, 22],
    [4.5, 22],
    [7, 7],
    [10, 22],
    [14, 22],
    [17, 7],
    [19.5, 22],
    [24, 22],
    [19.6, 0],
    [14.5, 0],
    [12, 13],
    [9.5, 0],
    [4.5, 0],
  ]);
}
