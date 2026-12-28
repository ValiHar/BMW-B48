import { exhaustMounts, shieldMounts } from './exhaustMounts.ts';
import type { Point3 } from '../types.ts';
import type { InductionTools } from './index.ts';
import { outletX } from '../head/exhaustFlange.ts';
// RealOEM 18_1953, 11_9090, 18_1484 and 18_1952. Line routing and
// sensor locations are inferred from the two views of the filter housing.
export function exhaust(api: InductionTools) {
  const { T, part, m, ring, box, bolt, pipe, extrude, sub, shaft, bead, sin, cos, K } = api;
  const H = 217;
  const cat = part('catalyst');

  // Exhaust-side canister with two separate formed heat shields (11_9090).
  for (let [x, d, r, s, mat] of [
    [43, 8, 34, 34, m.steel],
    [56, 20, 30, 51, m.iron],
    [124, 116, 51, 51, m.steel],
    [195, 26, 51, 25, m.iron],
    [214, 12, 25, 25, m.steel],
  ] as const)
    shaft(cat, mat, x, H, K, d, r, s, 48);
  for (let [x, r] of [
    [42, 35],
    [69, 51],
    [132, 51],
    [180, 51],
    [215, 25],
  ])
    bead(cat, m.light, x, H, K, r, 2.1);

  const clamps = part('clampSet');
  ring(clamps, m.steel, 41, H, K, 39, 34, 6, 'x');
  ring(clamps, m.copper, 45, H, K, 34, 30, 2, 'x');
  box(clamps, m.steel, 41, H - 40, K, 10, 12, 17, 2);
  bolt(clamps, 41, H - 41, K + 10, 'z', 4);
  // Corrugated flex joint and the clamp at the end of the modeled outlet.
  ring(cat, m.dark, 261, H, K, 29, 22, 82, 'x', 36);
  for (let i = 0; i < 13; i++)
    ring(cat, i % 3 === 0 ? m.steel : m.iron, 225 + i * 5, H, K, 32, 28, 2.7, 'x', 32);
  ring(clamps, m.light, 294, H, K, 36, 29, 11, 'x', 36);
  box(clamps, m.steel, 294, H - 34, K, 12, 9, 23, 2);
  bolt(clamps, 294, H - 34, K + 12, 'z', 4);
  // The cut-outs in the upper shell clear both probes and pressure taps.
  for (const sign of [-1, 1]) {
    const guard = part(sign > 0 ? 'upperShield' : 'lowerShield');
    const body = sub(guard, 121, H, K, sign < 0 ? Math.PI : 0);
    const holes =
      sign > 0
        ? [
            [-44, 14],
            [-9, 7],
            [32, 7],
            [58, 14],
          ]
        : [];
    // Both ends neck down onto the short pipe collars. Leave clearance
    // around the pair of threaded mounting bosses on the inboard side.
    const edges = [-94, -82, ...(sign > 0 ? holes.flatMap(([x, r]) => [x - r, x + r]) : [5, 68]), 82, 99];
    for (let i = 0; i + 1 < edges.length; i++) {
      const left = edges[i],
        right = edges[i + 1];
      const opening =
        sign > 0 && i > 0 && i % 2 === 0 && i <= 2 * holes.length ? holes[i / 2 - 1][1] / 60 : 0;
      for (const side of [-1, 1]) {
        const sheet = new T.Shape();
        const sweep = sign < 0 && side < 0 && left === 5 ? 0.79 : 1.27;
        const [start, end] = side > 0 ? [opening, sweep] : [-sweep, -opening];
        sheet.absarc(0, 0, 61, start, end, false);
        sheet.absarc(0, 0, 58, end, start, true);
        sheet.closePath();
        const panel = extrude(body, m.al, sheet, right - left);
        if (left < -82 || right > 82) {
          const vertices = panel.geometry.attributes.position;
          for (let j = 0; j < vertices.count; j++) {
            const x = left + vertices.getZ(j);
            const scale = x < -82 ? 51 / 61 : x > 82 ? 39 / 61 : 1;
            vertices.setXY(j, vertices.getX(j) * scale, vertices.getY(j) * scale);
          }
          panel.geometry.computeVertexNormals();
        }
        panel.rotation.set(0, Math.PI / 2, Math.PI / 2);
        panel.position.x = left;
      }
    }
    for (const [x, r] of [
      [-94, 51],
      [-70, 61],
      [-61, 61],
      [-23, 61],
      [14, 61],
      [76, 61],
      [99, 39],
    ]) {
      const rib: Point3[] = [];
      const first = sign < 0 && x === 14 ? -4 : -7;
      for (let i = first; i <= 7; i++) rib.push([x, r * cos(i * 0.18), r * sin(i * 0.18)]);
      pipe(body, m.light, rib, 1.5);
    }
    if (sign > 0) ring(body, m.steel, -44, 61, 0, 13, 10, 18, 'y', 20);
    else box(body, m.steel, -13, 62, 0, 133, 4, 16, 2);
  }
  ring(part('upperShield'), m.dark, 77, 270, K, 13, 9, 4, 'y', 22);
  manifoldShield(api);
  part('manifoldShield').position.x = outletX;
  exhaustSensors(api);
  exhaustMounts(api);
  shieldMounts(api);
}

// Folded strip above the turbine inlet and two mounting lugs at the head.
function manifoldShield({ T, part, m, extrude, box, ring, screw }: InductionTools) {
  const guard = part('manifoldShield');
  const points = [
    [-60, 291],
    [-60, 303],
    [-25, 303],
    [-17, 310],
    [22, 310],
    [36, 299],
    [65, 299],
    [65, 295],
    [35, 295],
    [21, 306],
    [-16, 306],
    [-24, 299],
    [-56, 299],
    [-56, 291],
  ];
  const profile = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  const folded = extrude(guard, m.light, profile, 42, 0.8);
  folded.position.z = -151;
  for (const [x, y] of [
    [-45, 301],
    [51, 297],
  ]) {
    box(guard, m.steel, x, y - 7, -109, 22, 22, 4, 2);
    ring(guard, m.al, x, y - 9, -112, 8, 4.2, 3, 'z', 22);
    screw(guard, [x, y - 9, -113.5], [0, 0, -1], 8, 16);
  }
  for (const z of [-143, -117]) box(guard, m.al, 2, 311, z, 35, 3, 4, 1);
}

function exhaustSensors({ part, m, ring, cyl, box, bolt, pipe, socket, K }: InductionTools) {
  const clip = part('probeClip');
  box(clip, m.steel, 98, 345, -103, 92, 5, 39, 2);
  box(clip, m.steel, 98, 332, -85, 91, 26, 4, 1);
  bolt(clip, 97, 331, -88, 'z', 5, -1);
  for (const [id, x, end] of [
    ['regulatingProbe', 77, 72],
    ['monitorProbe', 179, 122],
  ] as const) {
    const probe = part(id);
    cyl(probe, m.steel, x, 270, K, 8, 26, 'y', 18);
    cyl(probe, m.light, x, 285, K, 10, 7, 'y', 6);
    for (let j = 0; j < 4; j++) cyl(probe, m.steel, x, 290 + j * 2, K, 6.2 - (j % 2), 2, 'y', 18);
    cyl(probe, m.black, x, 301, K, 4.2, 12, 'y', 14);
    pipe(
      probe,
      m.rubber,
      [
        [x, 306, K],
        [x, 320, K],
        [x, 332, -175],
        [end, 352, -146],
        [end, 356, -125],
      ],
      2.8,
    );
    box(clip, m.black, end, 348, -109, 24, 6, 23, 1);
    for (const s of [-1, 1]) box(clip, m.dark, end + 10 * s, 356, -109, 3, 14, 24, 1);
    box(probe, m.black, end, 356, -113, 16, 11, 26, 2);
    box(probe, m.dark, end, 356, -102, 18, 12, 5, 1.5);
    socket(id, probe, end, 356, -99.5);
  }
  const sensor = part('filterPressure');
  box(sensor, m.steel, 222, 308, -153, 56, 41, 4, 3);
  box(sensor, m.black, 219, 308, -166, 39, 28, 23, 4);
  box(sensor, m.steel, 219, 324, -167, 52, 3, 32, 1);
  bolt(sensor, 244, 308, -158, 'z', 4, -1);
  box(sensor, m.dark, 214, 312, -183, 17, 13, 16, 2);
  socket('filterPressure', sensor, 214, 312, -191, 0, Math.PI);
  for (const [x, port] of [
    [112, 211],
    [153, 227],
  ]) {
    const lines = part('pressurePipes');
    cyl(lines, m.steel, x, 272, K, 4.9, 17, 'y', 14);
    cyl(lines, m.light, x, 282, K, 6.2, 5, 'y', 6);
    const y = x === 112 ? 300 : 288;
    pipe(
      lines,
      m.steel,
      [
        [x, 282, K],
        [x, y, K],
        [x, y + 3, -201],
        [x + 8, y, -219],
        [port - 7, 281, -222],
      ],
      3,
    );
    pipe(
      lines,
      m.rubber,
      [
        [port - 7, 281, -222],
        [port, 277, -211],
        [port, 277, -180],
        [port, 282, -166],
        [port, 296, -166],
      ],
      4.8,
    );
    ring(lines, m.light, port, 290, -166, 5.6, 4.6, 5, 'y', 18);
  }
}
