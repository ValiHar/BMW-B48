import type { Group, Shape } from 'three';
import type { Point2, Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';

// The underside of the U11 aluminium bonnet has a pierced inner sheet,
// with a large opening between the latch pads. Form each pressing in
// plan, then drape its vertices over the same surface as the outer skin.
export function bonnetInner(
  { T, m, poly, hole, slot, extrude }: ModelTools,
  hood: Group,
  skin: (u: number, t: number) => Point3,
) {
  function stamp(q: Shape, drop: number, depth: number, finish = m.trimEdge) {
    const panel = extrude(hood, finish, q, depth);
    const input = panel.geometry.attributes.position;
    const points: number[] = [],
      normals: number[] = [];
    const p = (index: number): Point3 => [input.getX(index), input.getY(index), input.getZ(index)];
    function point([a, b, d]: Point3, sign: number) {
      const [x, y, z] = skin(a / 700, b / 1200);
      points.push(x, y - drop - d, z);
      if (!sign) {
        normals.push(0, 0, 0);
        return;
      }
      const u = a / 700,
        v = b / 1200;
      const du = new T.Vector3(...skin(u + 0.002, v)).sub(new T.Vector3(...skin(u - 0.002, v)));
      const dv = new T.Vector3(...skin(u, v + 0.002)).sub(new T.Vector3(...skin(u, v - 0.002)));
      const normal = du.cross(dv).normalize().multiplyScalar(sign);
      normals.push(normal.x, normal.y, normal.z);
    }
    // Long edges need intermediate points to follow both bonnet creases.
    function triangle(a: Point3, b: Point3, c: Point3, level = 0) {
      const span = (u: Point3, v: Point3) => Math.hypot(u[0] - v[0], u[1] - v[1]);
      const longest = Math.max(span(a, b), span(b, c), span(c, a));
      if (level === 8 || longest < 115) {
        const sign =
          a[2] === b[2] && b[2] === c[2]
            ? Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))
            : 0;
        point(a, sign);
        point(b, sign);
        point(c, sign);
        return;
      }
      if (span(b, c) === longest) [a, b, c] = [b, c, a];
      else if (span(c, a) === longest) [a, b, c] = [c, a, b];
      const mid: Point3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      triangle(a, mid, c, level + 1);
      triangle(mid, b, c, level + 1);
    }
    for (let i = 0; i < input.count; i += 3) triangle(p(i), p(i + 1), p(i + 2));
    const formed = new T.BufferGeometry();
    formed.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    formed.computeVertexNormals();
    const n = formed.attributes.normal;
    for (let i = 0; i < n.count; i++) {
      const j = i * 3;
      if (normals[j + 1]) n.setXYZ(i, normals[j], normals[j + 1], normals[j + 2]);
    }
    panel.geometry = formed;
  }
  const pressing = poly(
    [
      [-656, 38],
      [-480, 59],
      [0, 70],
      [480, 59],
      [656, 38],
      [683, 321],
      [679, 757],
      [619, 951],
      [553, 1100],
      [315, 1158],
      [0, 1178],
      [-315, 1158],
      [-553, 1100],
      [-619, 951],
      [-679, 757],
      [-683, 321],
    ],
    34,
  );
  const window: Point2[] = [
    [-486, 380],
    [-350, 294],
    [350, 294],
    [486, 380],
    [490, 562],
    [337, 619],
    [291, 744],
    [236, 799],
    [-236, 799],
    [-291, 744],
    [-337, 619],
    [-490, 562],
  ];
  pressing.holes.push(poly(window, 38, true));
  for (const s of [-1, 1]) {
    for (const [x, z, r] of [
      [585, 124, 13],
      [633, 165, 14],
      [514, 244, 11],
      [602, 486, 12],
      [547, 515, 11],
      [579, 679, 20],
      [540, 629, 13],
      [429, 882, 23],
      [359, 846, 20],
      [454, 713, 8],
      [503, 712, 7],
      [443, 691, 7],
      [592, 930, 8],
    ]) {
      hole(pressing, x * s, z, r, r, 12);
    }
    slot(pressing, s * 243, 182, 251, 48, 18);
    slot(pressing, s * 544, 438, 48, 67, 13);
  }
  for (const x of [-235, 0, 235]) hole(pressing, x, 916, 16, 16, 14);
  stamp(pressing, 14, 9);
  // Raised returns surround the aperture, the nose and the hinge pads.
  const roll = poly(
    window.map(([x, z]) => [x * 1.082, 535 + (z - 535) * 1.14]),
    39,
  );
  roll.holes.push(poly(window, 38, true));
  stamp(roll, 23, 13, m.black);
  const rim = poly(
    [
      [-673, 119],
      [-680, 638],
      [-638, 850],
      [-480, 1055],
      [0, 1113],
      [480, 1055],
      [638, 850],
      [680, 638],
      [673, 119],
      [634, 137],
      [631, 595],
      [577, 801],
      [451, 985],
      [0, 1032],
      [-451, 985],
      [-577, 801],
      [-631, 595],
      [-634, 137],
    ],
    24,
  );
  stamp(rim, 11, 15, m.black);
  for (const s of [-1, 1]) {
    const anchor = poly(
      [
        [460, 35],
        [658, 36],
        [652, 234],
        [527, 221],
        [457, 154],
      ].map(([x, y]) => [x * s, y]),
      22,
    );
    for (const [x, y, r] of [
      [585, 124, 13],
      [633, 165, 14],
      [534, 112, 7],
    ])
      hole(anchor, s * x, y, r, r, 12);
    stamp(anchor, 22, 10, m.black);
    // Stiffening stampings visible through the central opening.
    const rib = poly(
      [
        [15, 430],
        [177, 420],
        [217, 490],
        [190, 540],
        [221, 590],
        [175, 714],
        [16, 725],
        [17, 628],
        [49, 595],
        [16, 560],
      ].map(([x, y]) => [s * x, y]),
      20,
    );
    stamp(rib, 8, 7, m.trim);
    const tab = poly(
      [
        [229, 425],
        [365, 467],
        [382, 519],
        [257, 505],
      ].map(([x, y]) => [s * x, y]),
      21,
    );
    stamp(tab, 8, 8, m.milled);
  }
}
