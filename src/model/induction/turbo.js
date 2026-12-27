export function turbo({
  T,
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
  hex,
  plug,
}) {
  const t = part('charger');
  // Single turbine fed by the two stacked passages of the integrated manifold.
  const flange = new T.Shape(
    [
      [-42, -8],
      [-34, -31],
      [-24, -33],
      [24, -33],
      [34, -31],
      [42, -8],
      [42, 8],
      [34, 31],
      [24, 33],
      [-24, 33],
      [-34, 31],
      [-42, 8],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  for (let s of [-1, 1]) {
    const hole = new T.Path();
    hole.absellipse(0, 14 * s, 23, 9.7, 0, tau, true, 0);
    flange.holes.push(hole);
  }
  for (let [mat, z, d] of [
    [m.chain, -95.6, 1.6],
    [m.iron, -105, 9.4],
  ]) {
    const f = extrude(t, mat, flange, d);
    f.position.set(0, 270, z);
  }
  for (let s of [-1, 1])
    for (let q of [-1, 1]) {
      cyl(t, m.steel, 30 * s, 270 + 20 * q, -103, 3.8, 20, 'z', 12);
      bolt(t, 30 * s, 270 + 20 * q, -108, 'z', 6, -1);
    }
  for (let s of [-1, 1]) {
    let z = 270 + 14 * s;
    pipe(
      t,
      m.iron,
      [
        [0, z, -105],
        [0, z, -125],
        [0, z - 2, -152],
        [0, z - 7, -179],
        [0, z - 19, -204],
      ],
      12.7,
    ).scale.x = 1.96;
  }
  const H = 217;
  // Scroll centres grow away from the shaft. Each starts under its outlet.
  function scroll(x, mat, start, R, width) {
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
  ])
    shaft(t, mat, x, H, K, 5, r);
  scroll(-73, m.al, Math.PI, 38, 19);
  shaft(t, m.al, -66, H, K, 26, 38, 43);
  shaft(t, m.al, -88, H, K, 22, 30, 39);
  ring(t, m.al, -106, H, K, 30, 24, 16, 'x', 36);
  bead(t, m.steel, -111, H, K, 30);
  // Inlet elbow and the compressor outlet stub.
  pipe(
    t,
    m.al,
    [
      [-113, H, K],
      [-130, H, K],
      [-151, 224, K],
      [-160, 246, K],
      [-160, 275, K],
    ],
    28,
  );
  ring(t, m.al, -160, 279, K, 31, 25, 11, 'y', 40);
  ring(t, m.light, -160, 286, K, 33, 25, 5, 'y', 40);
  ring(t, m.rubber, -160, 289, K, 29, 25, 2, 'y', 36);
  pipe(
    t,
    m.al,
    [
      [-73, 181, -199],
      [-80, 166, -193],
      [-103, 157, K],
      [-157, 157, K],
    ],
    19,
  );
  ring(t, m.light, -155, 157, K, 22, 17, 9, 'x', 32);
  // Compressor bypass valve, electric wastegate actuator, lever and rod.
  const bypass = sub(part('recirculation'), -85, 209, -231);
  bypass.rotation.y = Math.PI;
  cyl(bypass, m.al, 0, 0, 0, 20, 15, 'z', 24);
  cyl(bypass, m.black, 0, 0, 14, 16, 19, 'z', 24);
  for (let i = 0; i < 3; i++) bolt(bypass, 18 * cos((i * tau) / 3), 18 * sin((i * tau) / 3), 10, 'z', 3.3);
  plug('bypass', bypass, 0, 0, 28);
  const actuator = part('wastegate');
  const control = sub(actuator, -80, 278, -251);
  control.rotation.y = Math.PI;
  plug('wastegate', control, 0, 0, 0, 16);
  box(actuator, m.steel, -56, 262, -226, 75, 7, 32, 3);
  box(actuator, m.black, -59, 278, -232, 60, 28, 32, 7);
  shaft(actuator, m.dark, -61, 277, -244, 51, 13);
  shaft(actuator, m.steel, -30, 277, -244, 10, 9);
  for (let i = 0; i < 4; i++) box(actuator, m.black, -79 + 11 * i, 277, -247, 2, 23, 16, 1);
  shaft(actuator, m.chrome, 1, 277, -244, 54, 3);
  hex(actuator, 9, 277, -244, 'x', 5);
  box(actuator, m.steel, 27, 263, -244, 10, 38, 5, 2).rotation.z = -0.16;
  cyl(actuator, m.dark, 24, 248, -234, 5, 25, 'z', 16);
  bolt(actuator, 24, 248, -249, 'z', 4, -1);
  bolt(actuator, 29, 277, -249, 'z', 4, -1);
  // Oil supply, return and water hoses.
  const oil = part('turboOil'),
    water = part('turboWater');
  pipe(
    oil,
    m.steel,
    [
      [-36, 238, K],
      [-36, 258, K],
      [-46, 275, -158],
      [-60, 279, -130],
      [-60, 300, -77],
    ],
    3.8,
  );
  hex(oil, -36, 246, K, 'y');
  pipe(
    oil,
    m.dark,
    [
      [-36, 193, K],
      [-36, 165, K],
      [-27, 141, -164],
      [-24, 125, -105],
      [-24, 125, -76],
    ],
    8,
  );
  for (let j = 0; j < 5; j++) cyl(oil, m.steel, -36, 187 - j * 4, K, 9.5, 2, 'y', 16);
  for (let j = 0; j < 5; j++) ring(oil, m.light, -36, 182 - j * 3, K, 10, 8, 1.2, 'y', 18);
  ring(oil, m.dark, -24, 125, -79, 11, 8, 4, 'z', 18);
  pipe(
    water,
    m.steel,
    [
      [-38, 217, -162],
      [-42, 217, -131],
      [-74, 213, -119],
      [-93, 177, -103],
      [-93, 177, -75],
    ],
    5,
  );
  pipe(
    water,
    m.steel,
    [
      [-38, 217, -207],
      [-38, 187, -219],
      [-21, 158, -208],
      [2, 151, -161],
      [15, 164, -109],
      [48, 171, -79],
    ],
    5,
  );
  for (let z of [-158, -211]) hex(water, -38, 217, z, 'z');
  pipe(
    water,
    m.rubber,
    [
      [-21, 158, -208],
      [2, 151, -161],
      [15, 164, -109],
    ],
    7,
  );
  pipe(
    water,
    m.rubber,
    [
      [-74, 213, -119],
      [-93, 177, -103],
      [-93, 177, -81],
    ],
    7,
  );
  ring(water, m.steel, -93, 177, -81, 8, 4, 8, 'z', 16);
  ring(water, m.steel, 48, 171, -79, 7, 4, 9, 'z', 16);
  ring(water, m.steel, -38, 217, -162, 7, 3, 8, 'z', 16);
  const cat = part('catalyst');
  // Exhaust-side canister with two separate formed heat shields (11_9090).
  for (let [x, d, r, s, mat] of [
    [43, 8, 34, 34, m.steel],
    [56, 20, 30, 51, m.iron],
    [124, 116, 51, 51, m.steel],
    [195, 26, 51, 25, m.iron],
    [214, 12, 25, 25, m.steel],
  ])
    shaft(cat, mat, x, H, K, d, r, s, 48);
  for (let [x, r] of [
    [42, 35],
    [69, 51],
    [132, 51],
    [180, 51],
    [215, 25],
  ])
    bead(cat, m.light, x, H, K, r, 2.1);
  cyl(cat, m.void, 220.4, H, K, 21, 1, 'x');
  cyl(cat, m.steel, 179, 255, -219, 8, 23, 'y', 18);
  hex(cat, 179, 270, -219, 'y');
  cyl(cat, m.dark, 179, 280, -219, 5, 17, 'y', 14);
  ring(cat, m.steel, 41, H, K, 39, 34, 6, 'x');
  box(cat, m.steel, 41, H - 40, K, 10, 12, 17, 2);
  bolt(cat, 41, H - 41, K + 10, 'z', 4);
  for (let s of [-1, 1]) {
    const shield = sub(part(s < 0 ? 'lowerShield' : 'upperShield'), 121, H, K, s < 0 ? Math.PI : 0);
    const sh = new T.Shape();
    sh.absarc(0, 0, 61, -1.27, 1.27, false);
    sh.absarc(0, 0, 58, 1.27, -1.27, true);
    sh.closePath();
    const shell = extrude(shield, m.al, sh, 164, 0.8);
    shell.rotation.set(0, Math.PI / 2, Math.PI / 2);
    shell.position.x = -82;
    for (let z of [-55, 55]) box(shield, m.light, 0, 18, z, 166, 10, 3, 1.3);
    for (let x of [-66, -55, 23, 34, 65]) {
      const rib = [];
      for (let i = -6; i <= 6; i++) rib.push([x, 61 * cos(i * 0.18), 61 * sin(i * 0.18)]);
      pipe(shield, m.light, rib, 1.5);
    }
    for (let x of [-33, 48]) bolt(shield, x, 63, 0, 'y', 5);
    if (s > 0) ring(shield, m.steel, 58, 50, -34, 11, 7, 19, 'y', 20);
    else box(shield, m.steel, -13, 62, 0, 133, 4, 16, 2);
  }
}
