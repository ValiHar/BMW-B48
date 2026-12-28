import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point2 } from '../types.ts';

// 41_3870. The strut seat lies normal to the damper, not to the chassis.
// The five positions use the bolt circle in frontStruts.ts. Form the
// surrounding crown with a short rolled edge and a flared skirt.
export function tower(
  { T, m, poly, hole, slot, shelf, ring, box, face, across }: ModelTools,
  g: Group,
  side: number,
) {
  const strut = new T.Group();
  g.add(strut);
  const axis = new T.Vector3(-85 * side, 420, -40).normalize();
  strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis);
  const seat = poly(
    Array.from({ length: 36 }, (_, i) => [
      94 * Math.cos((Math.PI * i) / 18),
      94 * Math.sin((Math.PI * i) / 18),
    ]),
  );
  hole(seat, 0, 0, 51, 51, 36);
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5;
    const x = 62 * Math.cos(a),
      z = 62 * Math.sin(a);
    hole(seat, x, z, 8.2, 8.2, 16);
    ring(strut, m.milled, x, 3, z, 10.5, 8.2, 3, 'y', 16);
    const v = a + Math.PI / 5;
    hole(seat, 80 * Math.cos(v), 80 * Math.sin(v), 4, 4, 10);
  }
  shelf(strut, m.al, seat, 0, 3);
  ring(strut, m.steel, 0, 4, 0, 54, 51, 5, 'y', 36);
  ring(strut, m.milled, 0, 2, 0, 95, 89, 6, 'y', 36);
  const sections: Point2[] = [
    [0, 89],
    [-6, 98],
    [-31, 107],
    [-88, 111],
    [-141, 123],
    [-153, 127],
  ];
  const points: number[] = [],
    triangles: number[] = [];
  const steps = 40;
  for (const [j, [height, radius]] of sections.entries()) {
    for (let i = 0; i < steps; i++) {
      const angle = (2 * Math.PI * i) / steps;
      // The side facing the wheel is relieved for spring travel.
      const k = Math.max(0, side * Math.cos(angle));
      const y = height + Math.max(0, -height - 59) * k;
      points.push(radius * Math.cos(angle), y, radius * Math.sin(angle));
      if (j === 0) continue;
      const p = (j - 1) * steps + i,
        q = (j - 1) * steps + ((i + 1) % steps);
      triangles.push(p, q, p + steps, p + steps, q, q + steps);
    }
  }
  const skirt = new T.BufferGeometry();
  skirt.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  skirt.setIndex(triangles);
  skirt.computeVertexNormals();
  strut.add(new T.Mesh(skirt, m.al));
  const returnWall = skirt.clone();
  returnWall.scale(0.977, 1, 0.977);
  returnWall.setIndex(triangles.slice().reverse());
  returnWall.computeVertexNormals();
  strut.add(new T.Mesh(returnWall, m.steel));
  for (const y of [-32, -72]) ring(strut, m.al, 0, y, 0, y === -32 ? 109 : 113, 106, 5, 'y', 34);

  // Two boxed supports sit fore and aft of the cup. Their punched webs
  // run out into narrow feet instead of crossing the air box or AGM tray.
  for (const end of [-1, 1]) {
    const aft = end < 0;
    const upright = poly(
      [
        [-56, 3],
        [59, 2],
        [77, -185],
        [-77, -185],
        [-77, -93],
      ].map(([x, y]) => [x * side, y]),
      8,
    );
    slot(upright, 31 * side, -75, 29, 79, 11);
    slot(upright, -18 * side, -56, 31, 43, 12);
    hole(upright, -37 * side, -149, 13);
    const z = 119 * end;
    face(g, m.al, upright, z, 5);
    box(g, m.steel, 65 * side, -94, z - 8 * end, 8, 183, 22, 1).rotation.z = side * 0.09;
    box(g, m.steel, 1, -182, z, 149, 13, 28, 2);
    if (!aft && side < 0) {
      // The air cleaner sits inboard of the right-hand foot.
      box(g, m.al, 76, -215, z, 22, 72, 41, 3).rotation.z = 0.34;
      box(g, m.steel, 93, -250, z, 44, 12, 39, 2);
    }
    const wing = poly(
      [
        [-134, -180],
        [-124, -120],
        [-45, -23],
        [26, -4],
        [56, -5],
        [62, -179],
      ],
      11,
    );
    slot(wing, -78, -133, 36, 51, 9);
    if (aft) across(g, m.al, wing, -55 * side, 6).position.z = -109;
    if (aft || side > 0) {
      const offset = side > 0 && aft ? 86 : 98;
      box(g, m.al, -offset * side, -193, z, 61, 24, 52, 4);
    }
  }
  // Tie the rear shoulder of the arch to the elevated hinge plate.
  const back = poly(
    [
      [-315, 21],
      [-111, 8],
      [-82, -31],
      [-102, -89],
      [-178, -71],
      [-302, -13],
    ],
    12,
  );
  for (const [z, y, r] of [
    [-262, 0, 8],
    [-197, -16, 11],
    [-134, -41, 18],
  ])
    hole(back, z, y, r);
  for (const x of [-12, 48]) across(g, m.al, back, x * side, 7);
  const hinge = poly(
    [
      [-26, -304],
      [54, -304],
      [64, -111],
      [-29, -109],
    ].map(([x, z]) => [x * side, z]),
    9,
  );
  for (const z of [-269, -165]) hole(hinge, 5 * side, z, 4.6);
  slot(hinge, 17 * side, -216, 29, 49, 11);
  shelf(g, m.steel, hinge, 14, 7);
  for (const z of [-269, -165]) ring(g, m.al, 5 * side, 27, z, 12, 4.5, 14, 'y', 16);
}

export function rail(
  { m, poly, across, shelf, ring, slot, hole, box }: ModelTools,
  outer: Group,
  inner: Group,
  s: number,
) {
  // Separate tooling for the two engine mounts. Leave an open saddle
  // under the gearbox mount and a lower shelf under the right-hand foot.
  const motor = s < 0;
  const wall: Point2[] = motor
    ? [
        [-515, 44],
        [-225, 42],
        [-180, 6],
        [-46, -1],
        [273, 2],
        [333, 48],
        [483, 42],
        [483, -38],
        [292, -44],
        [70, -33],
        [-57, -31],
        [-121, -36],
        [-171, -35],
        [-181, -10],
        [-224, -9],
        [-238, -35],
        [-518, -35],
      ]
    : [
        [-518, 42],
        [-139, 43],
        [-112, 51],
        [65, 51],
        [170, 39],
        [484, 41],
        [484, -39],
        [145, -39],
        [88, -12],
        [65, -12],
        [54, 25],
        [-117, 25],
        [-142, -34],
        [-171, -35],
        [-181, -8],
        [-225, -8],
        [-240, -34],
        [-514, -33],
      ];
  const panel = poly(wall, 6);
  for (const z of [-425, -302, 334, 367]) hole(panel, z, 0, 10, 10, 12);
  for (const y of [-25, 22]) hole(panel, 427, y, 6.6);
  if (motor) slot(panel, 423, -4, 40, 23, 9);
  if (!motor) {
    for (const z of [203, 260]) slot(panel, z, 3, 33, 18, 7);
  }
  across(outer, m.steel, panel, 42 * s, 6);
  across(inner, m.al, panel, -42 * s, 6);
  // Upper and lower returns stop at the two service recesses.
  for (const [a, b, y] of [
    [-500, -215, 40],
    [-500, -212, -32],
    [333, 477, 39],
    [330, 477, -37],
  ]) {
    box(inner, m.al, 0, y, (a + b) / 2, 85, 6, b - a, 1);
  }
  for (const [a, b] of [
    [-489, -241],
    [334, 393],
  ]) {
    box(outer, m.light, 46 * s, 23, (a + b) / 2, 4, 8, b - a);
    box(outer, m.steel, 47 * s, -22, (a + b) / 2, 3, 6, b - a);
  }
  for (const y of [-25, 22]) ring(inner, m.steel, 0, y, 427, 9.2, 6.6, 78, 'x', 18);
  if (motor) {
    const support = poly(
      [
        [-43, -185],
        [37, -185],
        [38, -42],
        [-43, -42],
      ],
      6,
    );
    for (const z of [-152, -65]) {
      hole(support, -9, z, 6.5);
      ring(inner, m.steel, -9, -5, z, 11, 6.4, 11, 'y', 18);
    }
    shelf(inner, m.al, support, 1, 6);
    box(inner, m.al, 0, -12, 141, 87, 6, 88);
    const ledge = poly(
      [
        [-42, 21],
        [42, 21],
        [42, 96],
        [-42, 96],
      ],
      4,
    );
    hole(ledge, -7, 59, 9);
    shelf(inner, m.al, ledge, -7.5, 2.5);
  } else {
    const bridge = poly(
      [
        [-45, -125],
        [46, -125],
        [46, 83],
        [-45, 83],
      ],
      8,
    );
    hole(bridge, 7, 59, 8);
    slot(bridge, 8, -54, 23, 36, 10);
    hole(bridge, 8, -5, 11);
    shelf(inner, m.al, bridge, 25, 6);
    for (const x of [-30, 31]) box(inner, m.milled, x, 33, -29, 6, 7, 159);
    box(inner, m.al, 0, 38, 235, 86, 6, 185);
  }
}
