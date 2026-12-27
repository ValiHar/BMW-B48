import type { Group } from 'three';
import type { Finish } from '../types.ts';
import type { MeshId } from '../../catalog/index.ts';
import type { InductionTools } from './index.ts';
export function airbox({ T, part, m, box, cyl, ring, pipe, bolt, K, sub, plug }: InductionTools) {
  // 13_2530: moulded two-piece air cleaner, filter, fresh-air duct and
  // temperature sensor. Part locations are representative of the transverse package.
  const filter = part('cleanAir');
  const section = (id: MeshId) => sub(part(id), -350, 304, 16);
  const base = section('airBase'),
    lid = section('airLid'),
    element = section('airElement'),
    snorkel = section('snorkel');
  const outline = [
    [-93, -60],
    [-82, -78],
    [36, -78],
    [89, -30],
    [89, 50],
    [58, 80],
    [-76, 80],
    [-93, 65],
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
        verts.push(x * k + u, y, z * k + v);
        let a = j * N + i,
          b = j * N + ((i + 1) % N);
        if (j) idx.push(a - N, a, b, b, b - N, a - N);
      });
    }
    if (cap !== 0) {
      let start = cap > 0 ? (levels.length - 1) * N : 0;
      for (let i = 1; i < N - 1; i++)
        idx.push(start, start + i + (cap > 0 ? 1 : 0), start + i + (cap < 0 ? 1 : 0));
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
    m.black,
    [
      [-85, 0.67],
      [-81, 0.74],
      [-55, 0.84],
      [-11, 0.985],
      [-7, 0.993],
    ],
    -1,
  );
  loft(base, m.dark, [
    [-10, 0.985],
    [-9, 1.032],
    [-4, 1.032],
    [-3, 1],
  ]);
  loft(element, m.rubber, [
    [-4, 1],
    [3, 1],
  ]);
  loft(element, m.copper, [
    [-1.3, 1.001],
    [0.5, 1.001],
  ]);
  loft(lid, m.dark, [
    [2, 1],
    [3, 1.032],
    [8, 1.032],
    [9, 0.992],
  ]);
  loft(
    lid,
    m.black,
    [
      [8, 0.992],
      [31, 0.968, -1, -1],
      [49, 0.89, -5, -5],
      [64, 0.64, -15, -18],
      [71, 0.4, -22, -27],
      [72, 0.32, -23, -29],
    ],
    1,
  );
  // Pleated insert with a closed rim that follows the polygonal airbox.
  for (let i = -22; i <= 22; i++) {
    const x = i * 3.48;
    const rear = -66 + Math.max(0, x - 27) * 0.9;
    const front = 68 - Math.max(0, x - 50) * 0.9;
    box(element, m.paper, x, -10, (front + rear) / 2, 1.8, 24, front - rear).rotation.z =
      i % 2 ? 0.085 : -0.085;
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
      Math.hypot(u - x, v - z) * 0.95,
      8,
      13,
      1,
    ).rotation.y = -Math.atan2(v - z, u - x);
  }
  for (let q of [-1, 1]) {
    for (let x of [-55, -35, -15, 5, 25]) {
      box(base, m.black, x, -33, 71 * q, 3, 48, 9, 1).rotation.x = 0.228 * q;
    }
    for (let z of [-17, 3, 23, 43]) box(base, m.black, 86 * q, -30, z, 11, 45, 3, 1).rotation.z = -q * 0.22;
    for (let z of [1, 17, 33]) box(lid, m.black, 84 * q, 23, z, 9, 31, 3, 1).rotation.z = q * 0.2;
    for (let x of [-65, 19]) {
      box(base, m.black, x, 0, 82 * q, 20, 23, 9, 1.7);
      box(base, m.dark, x, 4, 87 * q, 14, 9, 3, 1);
      box(base, m.steel, x, 1, 89 * q, 10, 2, 1);
    }
  }
  for (let [x, z] of [
    [-89, 53],
    [88, 29],
    [-62, -79],
  ]) {
    box(base, m.black, x * 0.92, -50, z * 0.92, 27, 15, 27, 4);
    cyl(base, m.rubber, x, -58, z, 10.5, 18, 'y', 22);
    cyl(base, m.steel, x, -67, z, 4.2, 8, 'y', 16);
    bolt(base, x, -47, z, 'y', 5);
  }
  for (const x of [-55, -25, 5, 35]) {
    box(base, m.dark, x, -64, 0, 3, 20, 114, 1);
  }
  // Front intake snorkel with an inset grille, three pinned mounting points.
  box(snorkel, m.black, -3, -40, 117, 105, 47, 105, 10);
  box(snorkel, m.black, -2, -37, 171, 153, 49, 65, 11);
  box(snorkel, m.dark, -2, -41, 205, 151, 43, 9, 4);
  box(snorkel, m.void, -2, -41, 210, 142, 35, 3, 3);
  for (let i = -10; i <= 10; i++) box(snorkel, m.black, -2 + i * 6.7, -41, 212, 1.6, 36, 5);
  for (let i = -2; i <= 2; i++) box(snorkel, m.black, -2, -41 + i * 7, 212, 142, 1.6, 5);
  for (let [x, z] of [
    [-83, 187],
    [80, 190],
    [78, 157],
  ]) {
    box(snorkel, m.black, x, -36, z, 34, 10, 22, 3);
    cyl(snorkel, m.dark, x, -30, z, 7, 4, 'y', 14);
    cyl(snorkel, m.rubber, x, -27, z, 4, 4, 'y', 12);
  }
  // 13_2529: flexible bellows, resonator and filtered-air elbow at the compressor.
  const C = -377,
    CY = 339;
  ring(filter, m.black, C, CY, -62, 29, 25, 53, 'z', 36);
  ring(filter, m.dark, C, CY, -84, 31.5, 25, 6, 'z', 36);
  box(filter, m.black, C + 28, CY, -73, 11, 37, 17, 2);
  for (let u of [-12, 12]) bolt(part('airTemperature'), C + 35, CY + u, -73, 'x', 3.6);
  const probe = sub(part('airTemperature'), C + 40, CY, -73);
  probe.rotation.y = Math.PI / 2;
  cyl(probe, m.black, 0, 0, -17, 4, 29, 'z', 16);
  box(probe, m.dark, 0, 0, -6, 16, 32, 4, 2);
  plug('iat', probe, 0, 0, 0, 17);
  ring(filter, m.rubber, C, CY, -112, 29.3, 25, 51, 'z', 36);
  for (let i = 0; i < 8; i++) ring(filter, m.black, C, CY, -91 - i * 5.7, 31.3, 27, 2.8, 'z', 32);
  for (let z of [-87, -136]) ring(filter, m.steel, C, CY, z, 31, 27, 4, 'z', 36);
  pipe(
    filter,
    m.black,
    [
      [C, CY, -138],
      [C, CY, -147],
      [-365, 340, -173],
      [-340, 342, -184],
      [-285, 342, -185],
      [-213, 342, -185],
      [-183, 340, -185],
      [-163, 324, -185],
      [-160, 299, -185],
    ],
    29.4,
  );
  box(filter, m.black, -254, 340, -185, 154, 64, 64, 17);
  box(filter, m.dark, -254, 337, -185, 159, 4, 68, 1.9);
  for (let x of [-325, -309, -199, -184]) box(filter, m.black, x, 338, -185, 4, 65, 67, 1.9);
  for (let x of [-296, -209]) {
    box(filter, m.black, x, 329, -150, 22, 17, 19, 3);
    bolt(filter, x, 340, -147, 'y', 5);
  }
  ring(filter, m.black, -160, 297, K, 32, 26, 14, 'y', 36);
  ring(filter, m.steel, -160, 295, K, 33, 31, 3, 'y', 36);
  box(filter, m.steel, -160, 295, K + 33, 17, 5, 5, 1);
}
