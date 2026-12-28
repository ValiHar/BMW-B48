import { turboControl } from './turboControl.ts';
import { turboPlumbing } from './turboPlumbing.ts';
import type { Finish, Point3 } from '../types.ts';
import type { InductionTools } from './index.ts';
import { portFlange, flangeStuds, outletX } from '../head/exhaustFlange.ts';
export function turbo(api: InductionTools) {
  const {
    T,
    poly,
    hole,
    part,
    m,
    box,
    cyl,
    ring,
    pipe,
    bolt,
    extrude,
    tau,
    sin,
    cos,
    K,
    sub,
    shaft,
    bead,
    screw,
  } = api;
  const t = part('charger');
  // Single turbine fed by the two stacked passages of the integrated manifold.
  const flange = portFlange({ poly, hole });
  for (let [mat, z, d] of [
    [m.chain, -95.6, 1.6],
    [m.iron, -105, 9.4],
  ] as const) {
    const f = extrude(mat === m.chain ? part('turbineGasket') : t, mat, flange, d);
    f.position.set(outletX, 270, z);
  }
  // One service stud and the companion threaded seat, two M7 flange
  // nuts, two M7×30 screws, and the 4×16 locating pin (11_9091).
  for (const [u, v] of flangeStuds) {
    const x = outletX + u,
      y = 270 + v;
    ring(t, m.iron, x, y, -109, 8.5, 3.9, 8, 'z', 22);
    if (v < 0) screw(t, [x, y, -113], [0, 0, -1], 7, 30);
    else {
      const length = u < 0 ? 58 : 36;
      cyl(t, m.steel, x, y, -123 + length / 2, 3.3, length, 'z', 14);
      ring(t, m.steel, x, y, -114.3, 7.6, 3.5, 2.6, 'z', 20);
      ring(t, m.light, x, y, -118.5, 6.8, 3.5, 6, 'z', 6);
      for (let j = 0; j < 4; j++) ring(t, m.dark, x, y, -122.7 + j * 0.85, 3.55, 3, 0.32, 'z', 14);
    }
  }
  cyl(t, m.milled, outletX - 13, 242, -98, 2, 16, 'z', 16);
  for (let s of [-1, 1]) {
    let z = 270 + 14 * s;
    pipe(
      t,
      m.iron,
      [
        [outletX / 1.96, z, -105],
        [outletX / 1.96, z, -121],
        [outletX / 3.92, z - 2, -148],
        [0, z - 7, -179],
        [0, z - 19, -204],
      ],
      12.7,
    ).scale.x = 1.96;
  }
  const H = 217;
  // Raised parting line along the integral twin-entry neck.
  pipe(
    t,
    m.iron,
    [
      [outletX, 270, -106],
      [outletX, 270, -121],
      [outletX / 2, 268, -148],
      [0, 263, -179],
      [0, 251, -204],
    ],
    22,
  );
  for (const s of [-1, 1])
    pipe(
      t,
      m.iron,
      [
        [outletX + 24 * s, 270, -105],
        [outletX + 24 * s, 270, -121],
        [outletX / 2 + 24 * s, 268, -148],
        [s * 22, 263, -179],
      ],
      2.6,
    );
  // Scroll centres grow away from the shaft. Each starts under its outlet.
  function scroll(x: number, mat: Finish, start: number, R: number, width: number) {
    const v = [],
      n = [],
      idx = [],
      N = 64,
      P = 22;
    for (let i = 0; i <= N; i++) {
      let u = i / N,
        b = start + tau * u,
        r = R - 5 + 10 * u,
        w = width * (0.49 + 0.53 * u);
      for (let j = 0; j < P; j++) {
        let a = (tau * j) / P,
          p = r + w * cos(a);
        v.push(x + w * sin(a), H + p * cos(b), K + p * sin(b));
        n.push(sin(a), cos(b) * cos(a), sin(b) * cos(a));
        if (i < N) {
          let f = i * P + j,
            g = i * P + ((j + 1) % P);
          idx.push(f, f + P, g, g, f + P, g + P);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    t.add(new T.Mesh(geo, mat));
  }
  scroll(0, m.iron, 0, 39, 22);
  shaft(t, m.iron, 0, H, K, 41, 38, 42);
  ring(t, m.iron, 28, H, K, 33, 24, 23, 'x');
  ring(t, m.iron, 21, H, K, 39, 24, 8, 'x');
  ring(t, m.dark, 37, H, K, 34, 28, 5, 'x');
  cyl(t, m.void, 21, H, K, 24, 1, 'x');
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10;
    box(t, m.steel, 24, H + 15 * cos(angle), K + 15 * sin(angle), 6, 17, 1.8, 0.7).rotation.set(
      angle,
      0.35,
      0,
    );
  }
  cyl(t, m.steel, 25, H, K, 7.5, 9, 'x', 16, 10);
  bolt(t, 31, H, K, 'x', 5);
  shaft(t, m.dark, -38, H, K, 38, 25);
  for (let [x, r, mat] of [
    [-23, 36, m.chain],
    [-29, 30, m.steel],
    [-48, 34, m.dark],
    [-52, 38, m.light],
  ] as const)
    shaft(t, mat, x, H, K, 5, r);
  // Centre housing V-band and bolted compressor backplate.
  ring(t, m.steel, -24, H, K, 38, 34, 8, 'x', 44);
  for (const x of [-28, -20]) bead(t, m.milled, x, H, K, 37, 0.9);
  for (const y of [H - 7, H + 7]) box(t, m.steel, -24, y, K - 39, 10, 5, 11, 1);
  screw(t, [-24, H + 10, K - 41], [0, 1, 0], 5, 25);
  scroll(-73, m.cast, Math.PI, 38, 19);
  ring(t, m.cast, -55, H, K, 46, 38, 7, 'x', 48);
  for (let i = 0; i < 7; i++) {
    const a = (tau * (i + 0.33)) / 7;
    const pad = sub(t, -55, H + 45 * cos(a), K + 45 * sin(a), a);
    box(pad, m.cast, -7, 0, 0, 23, 11, 12, 2);
    bolt(pad, 5, 0, 0, 'x', 4.5);
  }
  shaft(t, m.al, -66, H, K, 26, 38, 43);
  shaft(t, m.al, -88, H, K, 22, 30, 39);
  ring(t, m.al, -106, H, K, 30, 24, 16, 'x', 36);
  bead(t, m.steel, -111, H, K, 30);
  // Inlet elbow and the compressor outlet stub.
  const inlet: Point3[] = [
    [-113, H, K],
    [-130, H, K],
    [-151, 224, K],
    [-160, 246, K],
    [-160, 275, K],
  ];
  pipe(t, m.cast, inlet, 28);
  api.liner(t, m.dark, inlet, 24.8);
  ring(t, m.al, -160, 279, K, 31, 25, 11, 'y', 40);
  ring(t, m.light, -160, 286, K, 33, 25, 5, 'y', 40);
  ring(t, m.rubber, -160, 289, K, 29, 25, 2, 'y', 36);
  const outlet: Point3[] = [
    [-73, 181, -199],
    [-80, 166, -193],
    [-103, 157, K],
    [-157, 157, K],
  ];
  pipe(t, m.cast, outlet, 19);
  api.liner(t, m.dark, outlet, 16.9);
  ring(t, m.light, -155, 157, K, 22, 17, 9, 'x', 32);
  ring(t, m.milled, -143, 157, K, 20.5, 17, 14, 'x', 30);
  bead(t, m.steel, -144, 157, K, 20.5);
  // Raised casting seam along the bent inlet. Keep the top ring open.
  pipe(
    t,
    m.cast,
    [
      [-113, H, K - 27],
      [-130, H, K - 27],
      [-151, 224, K - 27],
      [-160, 246, K - 27],
      [-160, 273, K - 27],
    ],
    2,
  );
  ring(t, m.milled, -160, 276, K, 32, 26, 2.5, 'y', 36);
  ring(t, m.dark, -160, 282, K, 31.8, 25.5, 2, 'y', 36);
  turboControl(api);
  turboPlumbing(api);
}
