import type { Group } from 'three';
import type { Finish, Point3 } from '../types.ts';
import type { MeshId } from '../../catalog/index.ts';
import type { InductionTools } from './index.ts';

// 13_2530. Seen from the front of the U11, the cleaner sits on the
// viewer's right, above the gearbox. Its rear edge bridges the DME plugs.
export function airbox(api: InductionTools) {
  const { T, part, m, box, cyl, bolt, sub } = api;
  const section = (id: MeshId) => sub(part(id), 355, 435, 104);
  const base = section('airBase'),
    lid = section('airLid'),
    element = section('airElement');
  const outline = [
    [-121, -88],
    [-107, -111],
    [62, -111],
    [88, -100],
    [119, -63],
    [122, 39],
    [122, 58],
    [61, 110],
    [-108, 110],
    [-122, 97],
    [-122, 39],
  ];
  // Loft several asymmetric plan views. The open faces at the filter joint
  // are filled by the two lips and the rubber rim of the filter element.
  function loft(
    f: Group,
    mat: Finish,
    levels: [height: number, scale: number, x?: number, z?: number][],
    cap = 0,
  ) {
    const verts: number[] = [],
      idx = [],
      N = outline.length;
    for (let j = 0; j < levels.length; j++) {
      let [y, k, u = 0, v = 0] = levels[j];
      outline.forEach(([x, z], i) => {
        // The shallow aft pocket clears the loom. The front well
        // drops below the filter to meet the fresh-air duct.
        const drop = f === base && y < -16 ? Math.max(0, z - 39) * 0.75 : 0;
        verts.push(x * k + u, y - drop, z * k + v);
        let a = j * N + i,
          b = j * N + ((i + 1) % N);
        if (j) idx.push(a - N, a, b, b, b - N, a - N);
      });
    }
    if (cap !== 0) {
      // Fan the two planes of the base from the right end of its crease.
      const start = cap > 0 ? (levels.length - 1) * N : 0;
      const origin = cap > 0 ? 0 : outline.findIndex(([, z]) => z === 39);
      const vertex = (i: number) => start + ((origin + i) % N);
      for (let i = 1; i < N - 1; i++)
        idx.push(vertex(0), vertex(i + (cap > 0 ? 1 : 0)), vertex(i + (cap < 0 ? 1 : 0)));
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3)); // The shells can now be viewed from inside, with the filter removed.
    const inside = [];
    for (let i = 0; i < idx.length; i += 3) inside.push(idx[i], idx[i + 2], idx[i + 1]);
    geo.setIndex(idx.concat(inside));
    geo = geo.toNonIndexed();
    geo.computeVertexNormals();
    f.add(new T.Mesh(geo, mat));
  }

  loft(
    base,
    m.trimEdge,
    [
      [-19, 0.79],
      [-17, 0.88],
      [-13, 0.97],
      [-7, 0.99],
    ],
    -1,
  );
  loft(base, m.black, [
    [-10, 0.985],
    [-9, 1.029],
    [-4, 1.029],
    [-3, 1],
  ]);
  loft(element, m.rubber, [
    [-4, 1],
    [3, 1],
  ]);
  loft(lid, m.trimEdge, [
    [2, 1],
    [3, 1.029],
    [8, 1.029],
    [9, 0.992],
  ]);
  // The wide, nearly flat top steps down across the clipped front corner.
  loft(
    lid,
    m.trim,
    [
      [8, 0.992],
      [12, 0.986],
      [24, 0.931, -2, -3],
      [36, 0.81, -7, -7],
      [38, 0.785, -8, -8],
      [39, 0.748, -9, -9],
    ],
    1,
  );

  // The two folds of each pleat terminate at the same polygonal gasket.
  for (let i = -29; i <= 29; i++) {
    const x = i * 3.5;
    const rear = -98 + Math.max(0, x - 72) * 1.17;
    const front = 97 - Math.max(0, x - 53) * 0.95;
    box(element, m.paper, x, -5, (front + rear) / 2, 1.3, 16, front - rear).rotation.z =
      i % 2 ? 0.103 : -0.103;
  }
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % outline.length];
    box(
      element,
      m.black,
      (x + u) * 0.47,
      0,
      (z + v) * 0.47,
      Math.hypot(u - x, v - z) * 0.952,
      8,
      16,
      1,
    ).rotation.y = -Math.atan2(v - z, u - x);
  }
  for (const z of [-114, 114]) {
    for (const x of [z < 0 ? -14 : -90, 43]) {
      box(base, m.trimEdge, x, 0, z, 18, 23, 7, 1.8);
      box(base, m.black, x, 4, z * 1.034, 14, 9, 3, 1);
      box(base, m.dark, x, 1, z * 1.05, 10, 2, 1);
    }
  }
  for (const x of [-83, -56, -29, -2, 25]) {
    box(base, m.black, x, -43, 101, 3, 56, 8, 1).rotation.x = 0.2;
  }
  for (const [x, z, height] of [
    [-98, 73, -59],
    [77, 58, -48],
    [94, -60, -17],
  ]) {
    box(base, m.trimEdge, x, height, z, 34, 13, 28, 4);
    cyl(base, m.rubber, x, height - 11, z, 10.5, 18, 'y', 22);
    cyl(base, m.steel, x, height - 19, z, 4.2, 8, 'y', 16);
    bolt(base, x, height + 8, z, 'y', 5);
  }
  freshAir(api);
  cleanAir(api);
}

// Wide flattened scoop across the upper front carrier. Its asymmetric
// shoulders narrow into a short neck at the lower half of the box.
function freshAir({ T, part, m, box, cyl, ring, poly, shelf, hole, face, pipe }: InductionTools) {
  const duct = part('snorkel');
  const sections = [
    // z, centre x, centre y, width, height
    [192, 336, 389, 126, 37],
    [216, 336, 389, 126, 37],
    [258, 326, 391, 142, 40],
    [315, 254, 394, 220, 43],
    [344, 159, 399, 371, 46],
    [371, 96, 405, 456, 51],
    [416, 53, 421, 424, 65],
    [457, 33, 434, 392, 66],
    [495, 37, 442, 326, 57],
    [530, 52, 446, 257, 50],
    [552, 52, 446, 257, 50],
  ];
  const points: number[] = [],
    indices: number[] = [];
  for (const [j, [z, x, y, w, h]] of sections.entries()) {
    const a = w / 2,
      b = h / 2;
    const profile = [
      [-a, -b + 7],
      [-a + 9, -b],
      [a - 9, -b],
      [a, -b + 7],
      [a, b - 14],
      [a - 16, b - 3],
      [a - 32, b],
      [-a + 32, b],
      [-a + 16, b - 3],
      [-a, b - 14],
    ];
    for (const [i, [u, v]] of profile.entries()) {
      points.push(x + u, y + v, z);
      const n = profile.length,
        p = j * n + i,
        q = j * n + ((i + 1) % n);
      if (j) indices.push(p - n, q - n, q, p - n, q, p);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  duct.add(new T.Mesh(geo, m.trim));
  // Rolled mouth with recessed grille and dividers.
  const lip = poly(
    [
      [-81, 417],
      [185, 417],
      [185, 458],
      [165, 475],
      [-61, 475],
      [-81, 458],
    ],
    9,
  );
  lip.holes.push(
    poly(
      [
        [-73, 424],
        [177, 424],
        [177, 454],
        [161, 467],
        [-57, 467],
        [-73, 454],
      ],
      6,
      true,
    ),
  );
  face(duct, m.trimEdge, lip, 550, 6, 1);
  box(duct, m.void, 52, 444, 534, 250, 42, 3, 1);
  for (let i = -6; i <= 6; i++) box(duct, m.trimEdge, 52 + i * 18, 445, 543, 2, 43, 20);
  box(duct, m.trimEdge, 52, 445, 545, 250, 2, 20);
  for (const [x, z, ax, az] of [
    [-130, 565, -37, 482],
    [222, 578, 150, 470],
    [343, 541, 325, 332],
  ]) {
    const lug = poly(
      [
        [x - 18, z + 12],
        [x + 18, z + 12],
        [ax + 21, az],
        [ax - 21, az],
      ],
      10,
    );
    hole(lug, x, z, 7);
    shelf(duct, m.trimEdge, lug, 416, 6, 1);
    ring(duct, m.rubber, x, 420, z, 17, 7, 12, 'y', 22);
    cyl(duct, m.black, x, 424, z, 11, 8, 'y', 12);
    cyl(duct, m.dark, x, 429, z, 5, 4, 'y', 8);
  }
  // Seams run diagonally across the changing section.
  for (const k of [-1, 1]) {
    const path: Point3[] = sections
      .slice(4, 9)
      .map(([z, , y, , h]) => [224 - (z - 344) * 0.71 + k * 9, y + h / 2, z]);
    pipe(duct, m.trimEdge, path, 2);
  }
}

function cleanAir({ part, m, box, cyl, ring, pipe, liner, bolt, K, sub, plug }: InductionTools) {
  const filter = part('cleanAir');
  // 13_2529. Probe on the engine side of the outlet, ahead of the bellows.
  const C = 287,
    CY = 452;
  ring(filter, m.trim, C, CY, -38, 30, 26, 24, 'z', 36);
  // Blend the circular sensor housing into a low oval mouth above the
  // paper element. The axial coordinate of a ring is its local Y.
  const neck = ring(filter, m.trim, C, CY, -17, 30, 26, 18, 'z', 36);
  const position = neck.geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) <= 0) continue;
    position.setX(i, position.getX(i) * 1.24);
    position.setZ(i, position.getZ(i) * 0.43 - 2);
  }
  neck.geometry.computeVertexNormals();
  ring(filter, m.trim, C, CY + 2, 0, 30, 26, 16, 'z', 36).scale.set(1.24, 1, 0.43);
  box(filter, m.black, C - 28, CY, -35, 11, 37, 17, 2);
  for (const u of [-12, 12]) bolt(part('airTemperature'), C - 35, CY + u, -35, 'x', 3.6, -1);
  const probe = sub(part('airTemperature'), C - 40, CY, -35);
  probe.rotation.y = -Math.PI / 2;
  cyl(probe, m.black, 0, 0, -17, 4, 29, 'z', 16);
  box(probe, m.dark, 0, 0, -6, 16, 32, 4, 2);
  plug('iat', probe, 0, 0, 0, 17);
  ring(filter, m.rubber, C, CY, -75, 29.3, 25, 50, 'z', 36);
  for (let i = 0; i < 7; i++) ring(filter, m.trimEdge, C, CY, -57 - i * 5.7, 31.3, 27, 2.8, 'z', 32);
  for (const z of [-51, -98]) {
    ring(filter, m.steel, C, CY, z, 31, 27, 4, 'z', 36);
    box(filter, m.dark, C - 31, CY, z, 6, 14, 8, 2);
  }
  const elbow: Point3[] = [
    [C, CY, -100],
    [C, CY, -110],
    [278, 451, -132],
    [245, 448, -152],
    [182, 424, -176],
    [126, 405, -204],
    [66, 398, -212],
    [-40, 396, -212],
    [-108, 391, -209],
    [-145, 370, -197],
    [-160, 335, K],
    [-160, 301, K],
  ];
  pipe(filter, m.trimEdge, elbow, 29.4);
  liner(filter, m.rubber, elbow, 25);
  box(filter, m.trimEdge, 32, 397, -212, 154, 64, 64, 17);
  box(filter, m.black, 32, 397, -212, 159, 4, 68, 1.9);
  for (const x of [-39, -23, 86, 102]) box(filter, m.trimEdge, x, 397, -212, 4, 65, 67, 1.9);
  for (const x of [-10, 77]) {
    box(filter, m.trimEdge, x, 383, -181, 22, 17, 19, 3);
    bolt(filter, x, 394, -178, 'y', 5);
  }
  ring(filter, m.black, -160, 297, K, 32, 26, 14, 'y', 36);
  ring(filter, m.steel, -160, 295, K, 33, 31, 3, 'y', 36);
  box(filter, m.steel, -160, 295, K + 33, 17, 5, 5, 1);
}
