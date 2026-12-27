import type { Group, Shape } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { flywheel } from './flywheel.ts';
import { balancers } from './balancers.ts';
import { oilPump } from './oilPump.ts';
import { lubrication } from './lubrication.ts';
import { boreSpacing, crankRadius, rodLength } from '../dimensions.ts';
// Nominal sizes in millimetres. Four throws, paired outer and inner pistons.
// Piston pin heights follow the slider-crank geometry. Web outlines,
// gear tooth counts, rod shape and piston crown are illustrative.
function buildCrankshaftAndPistons(api: ModelTools) {
  const { T, part, m, box, cyl, ring, pipe, bolt, extrude, screw } = api;
  const shaft = part('crank'),
    set = part('crowns'),
    pi = Math.PI;
  const radius = crankRadius,
    theta = 0;
  const throwHeight = radius * Math.cos(theta),
    throwOffset = radius * Math.sin(theta);
  const rodRise = Math.sqrt(rodLength ** 2 - throwOffset ** 2);
  const group = (parent: Group, x: number, y: number, z: number, a = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.x = a;
    parent.add(g);
    return g;
  };
  // Extrude the outline in the crankshaft direction.
  function cheek(g: Group, mat: Finish, s: Shape, x: number, w: number, b: number) {
    const obj = extrude(g, mat, s, w - 2 * b, b);
    obj.rotation.y = pi / 2;
    obj.position.x = x - w / 2 + b;
    return obj;
  }
  function turned(g: Group, mat: Finish, profile: Point2[], sides = 48, start = 0, arc = 2 * pi) {
    const geo = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      sides,
      start,
      arc,
    );
    const mesh = new T.Mesh(geo, mat);
    g.add(mesh);
    return mesh;
  }
  const web = new T.Shape();
  web.moveTo(-24, 47.3);
  web.bezierCurveTo(-24, 78, 24, 78, 24, 47.3);
  web.lineTo(24, 18);
  web.quadraticCurveTo(25, 2, 46, -19);
  web.lineTo(49, -32);
  web.quadraticCurveTo(51, -39, 43, -45.5);
  web.bezierCurveTo(19, -68.5, -19, -68.5, -43, -45.5);
  web.quadraticCurveTo(-51, -39, -49, -32);
  web.lineTo(-46, -19);
  web.quadraticCurveTo(-25, 2, -24, 18);
  web.closePath();
  const arm = new T.Shape();
  arm.moveTo(-19, 24);
  arm.quadraticCurveTo(-11.5, 26, -11.2, 38);
  arm.lineTo(-8.1, 126);
  arm.quadraticCurveTo(-7.9, 133, -13.6, 139.5);
  arm.lineTo(13.6, 139.5);
  arm.quadraticCurveTo(7.9, 133, 8.1, 126);
  arm.lineTo(11.2, 38);
  arm.quadraticCurveTo(11.5, 26, 19, 24);
  arm.closePath();
  const channel = new T.Shape();
  channel.moveTo(-5.4, 39);
  channel.lineTo(-3.4, 122);
  channel.bezierCurveTo(-3.4, 130, 3.4, 130, 3.4, 122);
  channel.lineTo(5.4, 39);
  channel.bezierCurveTo(5.4, 31, -5.4, 31, -5.4, 39);
  arm.holes.push(channel);
  const caps = part('rodCaps'),
    mains = part('bearingCaps'),
    block = part('crankcase');
  function half(g: Group, mat: Finish, r: number, R: number, w: number, x = 0) {
    const q = new T.Shape();
    for (let i = 0; i <= 36; i++) {
      const a = (i * pi) / 36;
      if (!i) q.moveTo(R, 0);
      else q.lineTo(R * Math.cos(a), R * Math.sin(a));
    }
    for (let i = 36; i >= 0; i--) q.lineTo(r * Math.cos((i * pi) / 36), r * Math.sin((i * pi) / 36));
    q.closePath();
    cheek(g, mat, q, x, w, 0);
  }
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * boreSpacing;
    cyl(shaft, m.chrome, x, 0, 0, 25, 26, 'x', 56);
    for (const s of [-1, 1]) {
      const seat = group(s > 0 ? block : mains, x, 0, 0, s > 0 ? 0 : pi);
      const shell = group(part(i === 2 ? 'thrustShells' : 'mainShells'), x, 0, 0, s > 0 ? 0 : pi);
      half(shell, m.steel, 25.15, 27, 19.5);
      half(seat, s > 0 ? m.al : m.iron, 27, 38, 19);
      half(shell, m.dark, 25.08, 25.3, 1.9);
      if (i === 2) for (const d of [-1, 1]) half(shell, m.brass, 25.25, 33, 1.5, d * 10.6);
      if (s > 0) box(seat, m.al, 0, 56, 0, 18, 45, 68, 2);
      for (const d of [-1, 1]) {
        box(seat, s > 0 ? m.al : m.iron, 0, s > 0 ? 19 : 16, d * 41, 19, s > 0 ? 38 : 32, 28, 2);
        cyl(seat, m.steel, 0, 1.6, d * 45, 9, 3, 'y', 18);
        if (s < 0) {
          cyl(seat, m.iron, 0, 22, d * 45, 10, 26);
          screw(part('mainScrews'), [x, -35, d * 45], [0, -1, 0], 10, 85);
        } else {
          box(seat, m.al, 0, 34, d * 55, 20, 68, 26, 2);
          box(seat, m.al, 0, 54, d * 31, 19, 52, 22, 1.7);
        }
      }
    }
    cyl(shaft, m.void, x, 0, 24.8, 2.5, 0.65, 'z', 14);
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * boreSpacing,
      phase = i === 0 || i === 3 ? 1 : -1;
    const y = phase * throwHeight,
      z = phase * throwOffset;
    const crank = group(shaft, x, 0, 0, theta + (phase === 1 ? 0 : pi));
    for (const s of [-1, 1]) {
      cheek(crank, m.steel, web, s * 22.6, 19.5, 1.8);
      cyl(crank, m.dark, s * 12.6, radius, 0, 25.8, 1.6, 'x');
      // Bored ends on the crank cheeks, offset balancing drillings.
      cyl(crank, m.dark, s * 32.1, radius, 0, 14.2, 1.25, 'x');
      cyl(crank, m.void, s * 32.8, radius, 0, 9.5, 0.45, 'x');
      ring(crank, m.al, s * 32.9, radius, 0, 13.7, 10.6, 0.5, 'x', 24);
      for (const u of [-1, 1]) {
        cyl(crank, m.void, s * 32.4, -32, 23 * u, 6.6, 0.65, 'x', 20);
        ring(crank, m.al, s * 32.65, -32, 23 * u, 7.3, 6.5, 0.6, 'x', 20);
      }
    }
    cyl(crank, m.chrome, 0, radius, 0, 25, 25, 'x', 40);
    cyl(crank, m.void, 0, radius, 24.8, 2.8, 0.65, 'z', 16);
    const rod = group(part('rods'), x, y, z, Math.atan2(-z, rodRise));
    cheek(rod, m.al, arm, 0, 16, 1.1);
    // Recesses in the connecting-rod forging.
    cheek(rod, m.steel, channel, 0, 5.5, 0.45);
    const cap = group(caps, x, y, z, pi);
    for (const piece of [rod, cap]) {
      half(piece, m.light, 26.8, 31.9, 20.5);
      half(group(part('rodShells'), x, y, 0, piece === cap ? pi : 0), m.steel, 25.12, 26.81, 21);
      half(piece, m.al, 31.7, 33.2, 10);
      for (const d of [-1, 1]) {
        cyl(piece, m.al, 0, 9.5, 33 * d, 7.3, 19, 'y', 20);
        box(piece, m.al, 0, 7, 30.7 * d, 15, 14, 7, 1);
        cyl(piece, m.dark, 0, 0.4, 33 * d, 7.45, 0.8, 'y', 20);
        if (piece === cap) screw(part('rodBolts'), [x, y - 19, d * 33], [0, -1, 0], 9, 47, 1.25);
        else cyl(piece, m.steel, 0, 19, 33 * d, 4.35, 1, 'y', 16);
      }
    }
    ring(rod, m.light, 0, rodLength, 0, 15.6, 11.9, 20.6, 'x', 32);
    ring(rod, m.brass, 0, rodLength, 0, 12, 11.05, 21, 'x', 32);
    const piston = group(set, x, y + rodRise, 0);
    // Central bowl and four machined reliefs following the parts drawing.
    turned(
      piston,
      m.light,
      [
        [0, 11.8],
        [36, 11.8],
        [39.9, 11],
        [40.6, 11.6],
        [40.6, 28.7],
        [39.8, 29.5],
      ],
      72,
    );
    const crown = new T.PlaneGeometry(1, 1, 72, 16),
      pos = crown.attributes.position;
    for (let j = 0; j <= 16; j++)
      for (let k = 0; k <= 72; k++) {
        const a = (-k * pi) / 36,
          r = (j * 39.8) / 16,
          x = r * Math.cos(a),
          z = r * Math.sin(a);
        const bowl = 3.9 * Math.max(0, 1 - (r / 26) ** 4);
        const cut = Math.min(1, Math.max(0, 15.2 - Math.hypot(Math.abs(x) - 16.8, Math.abs(z) - 15.3)));
        pos.setXYZ(73 * j + k, x, 29.5 - Math.max(bowl, cut * (4.4 - Math.abs(z) * 0.12)), z);
      }
    crown.computeVertexNormals();
    piston.add(new T.Mesh(crown, m.light));
    const rings = group(part('rings'), x, y + rodRise, 0);
    const pins = group(part('pins'), x, y + rodRise, 0);
    // Crown land, upper and lower compression rings and three-piece oil ring.
    for (const [h, t] of [
      [24.3, 1.55],
      [19.9, 1.75],
      [14.5, 3.1],
    ]) {
      cyl(piston, m.dark, 0, h, 0, 40.79, t + 0.65, 'y', 56);
      if (h > 15) ring(rings, m.steel, 0, h, 0, 40.93, 38.2, t - 0.18, 'y', 56);
      else {
        for (const v of [-1, 1]) ring(rings, m.chrome, 0, h + v * 1.14, 0, 40.89, 38.2, 0.5, 'y', 56);
        ring(rings, m.iron, 0, h, 0, 40.85, 38.3, 1.85);
        for (let k = 0; k < 24; k++) {
          const a = (k * pi) / 12;
          const slot = box(rings, m.void, 40.76 * Math.sin(a), h, 40.76 * Math.cos(a), 4.6, 1.15, 0.38, 0);
          slot.rotation.y = a;
        }
      }
    }
    // Piston skirt is open at both sides so the wrist pin is visible.
    for (const s of [-1, 1]) {
      const start = (s === 1 ? 0 : pi) - 0.765;
      const profile: Point2[] = [
        [36.7, 12.7],
        [36.7, -16],
        [37.6, -17],
        [39.6, -17.25],
        [40.3, -16.3],
        [40.75, 2],
        [40.5, 12.75],
        [36.7, 12.7],
      ];
      turned(piston, m.al, profile, 22, start, 1.53);
      turned(
        piston,
        m.steel,
        [
          [40.51, -12.5],
          [40.87, 2],
          [40.71, 5.9],
        ],
        20,
        start + 0.13,
        1.27,
      );
      for (const angle of [start, start + 1.53]) {
        const wall = box(
          piston,
          m.al,
          38.67 * Math.sin(angle),
          -4.1,
          38.67 * Math.cos(angle),
          1.25,
          24.8,
          3.8,
          0.4,
        );
        wall.rotation.y = angle;
      }
      ring(piston, m.al, s * 23, 0, 0, 15.35, 11.05, 21.9, 'x', 32);
      ring(piston, m.dark, s * 33.9, 0, 0, 12.6, 11.05, 0.85, 'x', 32);
      ring(pins, m.chrome, s * 34.7, 0, 0, 11.94, 10.34, 0.86, 'x', 32);
      for (const v of [-1, 1]) {
        box(piston, m.al, 20.9 * s, 0, 17 * v, 15, 19, 12, 3);
        box(piston, m.al, 22.9 * s, -1, 25 * v, 7.5, 21, 13.2, 2);
      }
    }
    ring(pins, m.chrome, 0, 0, 0, 10.95, 6.1, 68.3, 'x', 32);
  }
  // Spur gear outline. Teeth and web details inferred from assembly illustrations.
  function gear(g: Group, r: number, count: number, w: number, bore: number, holes = 0, mat = m.steel) {
    const body = new T.Shape();
    for (let i = 0; i < count; i++)
      for (const [u, d] of [
        [0, -1.25],
        [0.16, -1.25],
        [0.31, 1.15],
        [0.59, 1.15],
        [0.74, -1.25],
      ]) {
        const a = (2 * pi * (i + u)) / count;
        body[i || u ? 'lineTo' : 'moveTo']((r + d) * Math.cos(a), (r + d) * Math.sin(a));
      }
    body.closePath();
    function cut(y: number, z: number, v: number) {
      const h = new T.Path();
      h.absarc(-z, y, v, 0, 2 * pi, true);
      body.holes.push(h);
    }
    cut(0, 0, bore);
    for (let i = 0; i < holes; i++)
      cut(0.66 * r * Math.cos((i * 2 * pi) / holes), 0.66 * r * Math.sin((i * 2 * pi) / holes), 0.149 * r);
    cheek(g, mat, body, 0, w, 0);
  }
  cyl(shaft, m.chrome, -213.5, 0, 0, 15, 37, 'x');
  ring(shaft, m.steel, -196, 0, 0, 27.45, 15, 8, 'x', 40);
  box(shaft, m.steel, -219, 15.75, 0, 19, 3, 5, 0.5);
  cyl(shaft, m.chrome, 217.5, 0, 0, 13, 45, 'x');
  ring(shaft, m.chrome, 235.25, 0, 0, 44.95, 13, 9.5, 'x', 56);
  ring(shaft, m.steel, 246, 0, 0, 24, 16, 12, 'x', 48);
  return { T, part, m, box, cyl, ring, pipe, bolt, screw, pi, shaft, group, cheek, half, gear };
}

export type CrankTools = ReturnType<typeof buildCrankshaftAndPistons>;

export function buildCrankDrive(api: ModelTools) {
  const tools = buildCrankshaftAndPistons(api);
  flywheel(tools);
  balancers(tools);
  oilPump(tools);
  lubrication(api);
}
