import { cylinderCenters, mainBearings } from './dimensions.js';
// Nominal dimensions are in mm. Each casting stays local to its assembly.
export function castings({ T, part, m, box, cyl, ring, bolt, extrude, socket, screw }) {
  const b = part('crankcase'),
    g = part('gasket'),
    p = part('sump');
  const centers = cylinderCenters,
    webs = mainBearings,
    sides = [-1, 1];
  function contour(arr, r = 3, hole = false) {
    const obj = hole ? new T.Path() : new T.Shape();
    const pts = arr.map(([x, z]) => new T.Vector2(x, z)),
      n = pts.length;
    // ExtrudeGeometry needs counter-clockwise voids in clockwise outlines.
    if (hole && T.ShapeUtils.isClockWise(pts)) pts.reverse();
    const inset = (a, b) => a.clone().lerp(b, Math.min(0.45, r / a.distanceTo(b)));
    pts.forEach((v, i) => {
      const a = inset(v, pts[(i + n - 1) % n]),
        c = inset(v, pts[(i + 1) % n]);
      if (i) obj.lineTo(a.x, a.y);
      else obj.moveTo(a.x, a.y);
      obj.quadraticCurveTo(v.x, v.y, c.x, c.y);
    });
    obj.closePath();
    return obj;
  }
  function hole(shape, x, z, r, n = 28) {
    const c = new T.Path();
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), z + r * Math.sin(a));
    }
    c.closePath();
    shape.holes.push(c);
  }
  const plate = (o, mat, q, top, d, bevel = 0) => {
    const mesh = extrude(o, mat, q, d, bevel);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = top;
    return mesh;
  };
  const mir = (top) =>
    top.concat(
      top
        .slice()
        .reverse()
        .map(([x, z]) => [x, -z]),
    );
  const deckPoints = mir([
    [-196, 63],
    [-185, 74],
    [-154, 74],
    [-145, 69],
    [-118, 69],
    [-109, 74],
    [-73, 74],
    [-65, 69],
    [-25, 69],
    [-17, 74],
    [16, 74],
    [24, 69],
    [62, 69],
    [72, 74],
    [106, 74],
    [114, 69],
    [149, 69],
    [158, 74],
    [185, 74],
    [197, 62],
  ]);
  function deck(d = 43.2) {
    let a = contour(
      d === 43.2
        ? deckPoints
        : mir(
            deckPoints.slice(0, 19).concat([
              [196, 85],
              [199, 96],
              [210, 96],
              [216, 86],
              [235, 86],
              [242, 78],
              [242, 54],
              [248, 50],
              [248, 39],
              [242, 35],
              [242, 7],
              [248, 5],
            ]),
          ),
      4,
    );
    if (d !== 43.2) {
      a.holes.push(
        contour(
          [
            [199, -76],
            [232, -76],
            [232, 76],
            [199, 76],
          ],
          4,
          true,
        ),
      );
      for (const s of sides) hole(a, 204, s * 89, 3.8, 14);
      for (const z of [-44, 0, 44]) hole(a, 241, z, 3.7, 14);
    }
    for (const x of centers) {
      hole(a, x, 0, d, 64);
      for (const s of sides) {
        // Water passages, in pairs beside each cylinder.
        for (const v of sides) {
          const q = [
            [7, 51],
            [30, 42],
            [33, 46],
            [27, 52],
            [8, 58],
          ].map(([u, w]) => [x + v * u, w * s]);
          a.holes.push(contour(q, 2.4, true));
        }
      }
    }
    for (const x of webs)
      for (const s of sides) {
        hole(a, x, s * 56, 6.2, 18);
        hole(a, x, s * 33, 3.8, 14);
      }
    for (const s of sides) hole(a, s * 187, 0, 4.4, 16);
    return a;
  }
  plate(b, m.light, deck(), 225, 8);
  const barrel = contour(
    mir([
      [-192, 65],
      [-175, 65],
      [-118, 65],
      [-105, 65],
      [-77, 65],
      [-66, 65],
      [-25, 65],
      [-13, 65],
      [13, 65],
      [25, 65],
      [65, 65],
      [80, 65],
      [105, 65],
      [116, 65],
      [175, 65],
      [192, 65],
    ]),
    6,
  );
  for (const x of centers) hole(barrel, x, 0, 43.2, 64);
  for (const x of webs) for (const d of sides) hole(barrel, x, d * 56, 6.2, 20);
  plate(b, m.al, barrel, 217, 138);
  for (const x of centers) {
    ring(b, m.steel, x, 152, 0, 43.2, 41, 146, 'y', 64);
    ring(b, m.chrome, x, 224.85, 0, 43.55, 41.05, 0.42, 'y', 64);
  }
  for (const s of sides) {
    for (const x of webs) {
      ring(b, m.al, x, 137, s * 56, 13.2, 6.2, 161, 'y', 24);
      cyl(b, m.steel, x, 117.2, s * 56, 6.16, 0.5, 'y', 18);
      ring(b, m.steel, x, 224.9, s * 56, 8, 6.2, 0.35, 'y', 24);
    }
    // Crankcase side walls and the ledge between upper and lower castings.
    const za = s < 0 ? -88 : 93;
    box(b, m.al, 0, 8, s * 65, 385, 132, 11, 3);
    box(b, m.al, 0, 65, s * 71, 383, 22, 18, 4);
    box(b, m.light, 0, 78, s * 65, 386, 5, 23, 1);
    box(b, m.al, 0, -13, s * 75, 383, 5, 16, 1.1);
    ring(b, m.al, 0, 31, za, 23, 17.4, 385, 'x');
    for (const x of [-178, -99, 99, 178]) {
      ring(b, m.al, x, 31, za, 26.5, 17.5, 25, 'x');
      ring(b, m.steel, x, 31, za, 26.9, 25.9, 3, 'x');
      box(b, m.al, x, -8, za, 12, 43, 9, 2);
      box(b, m.al, x, 60, za, 10, 20, 7, 2);
      box(b, m.al, x, 69, za * 0.86, 11, 9, 33, 2);
    }
    for (const x of centers) {
      box(b, m.al, x, 139, s * 65, 3, 121, 7, 0.6);
      // The thin X-bracing and stepped freeze plugs catch grazing light.
      for (const d of sides) {
        const rib = box(b, m.al, x + 18 * d, 149, s * 65.6, 4.2, 140, 8, 1);
        rib.rotation.z = -d * 0.24;
        const lower = box(b, m.al, x + 13 * d, -25, s * 71, 5.3, 64, 12, 1);
        lower.rotation.z = d * 0.34;
      }
      const plug = (y, z, r) => {
        cyl(b, m.al, x, y, s * (z - 2), r + 4, 10, 'z', 28);
        cyl(b, m.dark, x, y, s * (z + 3), r + 0.7, 2, 'z', 32);
        ring(b, m.steel, x, y, s * (z + 4), r, r - 2.2, 2.8, 'z', 32);
        cyl(b, m.steel, x, y, s * (z + 4), r - 2, 1.2, 'z', 32);
      };
      plug(151, 70, 15);

      box(b, m.al, x, 200, s * 66, 54, 4, 10, 1);
      box(b, m.al, x, 109, s * 66, 50, 4, 12, 1);
    }
    for (const x of webs) {
      box(b, m.al, x, 138, s * 68, 8, 147, 10, 2);
      box(b, m.al, x, -22, s * 73, 13, 74, 16, 2);
      for (const y of [187, 91, -34]) {
        const z = y > 80 ? 75 : 82;
        cyl(b, m.al, x, y, s * (z - 3), 9, 12, 'z', 20);
        ring(b, m.light, x, y, s * (z + 3), 8.6, 5.2, 1.4, 'z', 20);
        bolt(b, x, y, s * (z + 5), 'z', 5.3, s);
      }
    }
    if (s < 0) {
      ring(b, m.al, -192, 0, 0, 54, 27, 3, 'x', 48);
      ring(b, m.dark, -194, 0, 0, 35, 15.2, 2, 'x', 48);
      ring(b, m.light, -195, 0, 0, 42, 34, 2.3, 'x', 48);
    }
    for (const d of sides) {
      box(b, m.al, s * 191, 143, d * 45, 9, 142, 8, 2);
      for (const y of [95, 183]) {
        cyl(b, m.al, s * 191, y, d * 54, 9, 9, 'x', 20);
        bolt(b, s * 197, y, d * 54, 'x', 5, s);
      }
    }
    for (const y of [106, 176]) {
      cyl(b, m.al, s * 192, y, 0, 24, 7, 'x');
      ring(b, m.light, s * 196, y, 0, 22, 18, 3, 'x');
      cyl(b, m.dark, s * 196, y, 0, 17.8, 1.3, 'x');
    }
    const ridge = box(b, m.al, s * 191, 139, 0, 8, 105, 6, 1);
    ridge.rotation.x = -0.8 * s;
  }
  // Narrow timing aperture in the multi-layer gasket.
  plate(g, m.dark, deck(41.8), 226.34, 0.68);
  for (const x of centers) {
    ring(g, m.light, x, 226, 0, 44.7, 41.35, 0.76, 'y', 64);
    ring(g, m.steel, x, 226, 0, 43.6, 42.85, 0.8, 'y', 64);
  }
  for (const x of webs) for (const s of sides) ring(g, m.light, x, 226, s * 56, 8.7, 6.2, 0.8, 'y', 20);
  // Sump with scalloped side walls, cast ribs, level sender and drain.
  const fast = [-172, -120, -65, -10, 45, 100, 155, 209];
  function pan(o, mat, y, d, z, t, open = true) {
    const q = contour(
      mir([
        [-197, 45],
        [-190, z - 5],
        ...fast.flatMap((x) => [
          [x - 9, z - 2],
          [x, z + 4],
          [x + 10, z - 2],
        ]),
        [234, z - 1],
        [234, 39],
      ]),
      8,
    );
    if (!open) hole(q, -81, 0, 18, 36);
    if (open) {
      const scallops = fast.slice(0, -1).flatMap((x) => [
        [x - 9, t],
        [x, t - 5],
        [x + 9, t],
      ]);
      q.holes.push(contour(mir([[-184, t - 16], ...scallops, [195, t], [220, t - 15]]), 5, true));
    }
    plate(o, mat, q, y, d);
  }
  pan(b, m.al, -64, 3, 91, 63);
  for (const s of sides) box(b, m.al, 0, -60, s * 71, 383, 10, 16, 1.4);
  pan(p, m.dark, -67, 1, 90, 63);
  pan(p, m.light, -68, 9, 91, 63);
  pan(p, m.al, -77, 42, 81, 65);
  pan(p, m.al, -119, 35, 77, 65);
  pan(p, m.al, -154, 7, 77, 65, false);
  for (const s of sides)
    for (const x of fast) {
      cyl(p, m.al, x, -84, s * 83, 9, 19, 'y', 18);
      screw(part('sumpBolts'), [x, -93.5, s * 83], [0, -1, 0], 8, 30);
      if (x < 205) {
        box(p, m.al, x, -115, s * 80, 6, 74, 12, 1);
        const rib = box(p, m.al, x + 24, -118, s * 80, 4, 79, 10, 0.7);
        rib.rotation.z = -0.58;
      }
    }
  for (const z of [-42, 0, 42]) bolt(p, -188, -81, z, 'y', 5, -1);
  for (const z of [-52, 52]) {
    box(p, m.al, 231, -116, z, 12, 78, 6, 1);
    bolt(p, 237, -125, z, 'x', 6);
  }
  for (const y of [-97, -134]) box(p, m.al, 234, y, 0, 5, 5, 144, 0.8);
  for (let i = -3; i <= 3; i++) box(p, m.al, 235, -115, i * 16, 5, 75, 3, 0.6);
  for (const x of [-162, -127, -50, -15, 81, 103, 143, 180]) {
    box(p, m.al, x, -147, 0, 3.5, 16, 140, 1);
    box(p, m.al, x, -161, 0, 4, 5, 130, 1);
  }
  // 11_9079 and 12_2894. The probe passes through the opening in the floor.
  const level = part('level'),
    drain = part('drain');
  ring(p, m.al, -81, -160, 0, 31, 18, 4);
  ring(part('levelSeal'), m.rubber, -81, -163, 0, 21, 17.8, 2.5);
  const flange = contour(
    [
      [-115, -12],
      [-98, -31],
      [-57, -22],
      [-47, 7],
      [-87, 34],
      [-113, 22],
    ],
    7,
  );
  const studs = [
    [-104, -12],
    [-58, -8],
    [-87, 24],
  ];
  for (const [x, z] of studs) {
    hole(flange, x, z, 3.3, 14);
    cyl(part('senderStuds'), m.steel, x, -159, z, 3, 30, 'y', 14);
    bolt(part('senderStuds'), x, -172, z, 'y', 5.3, -1);
  }
  plate(level, m.black, flange, -164, 6);
  cyl(level, m.dark, -81, -159, 0, 16.9, 11);
  cyl(level, m.black, -81, -143, 0, 9, 25, 'y', 20, 13);
  cyl(level, m.dark, -81, -111, 0, 6, 43, 'y', 16, 9);
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * i) / 4;
    const fin = box(level, m.black, -81 + 9 * Math.sin(angle), -120, 9 * Math.cos(angle), 2, 50, 5, 0.65);
    fin.rotation.y = angle;
    fin.rotateX(-0.105);
  }
  cyl(level, m.black, -81, -94, 0, 8, 12, 'y', 12);
  ring(level, m.dark, -81, -169, 0, 23, 20, 4);
  box(level, m.black, -102, -172, 0, 48, 13, 22, 3);
  box(level, m.void, -126, -172, 0, 1.5, 9, 17, 1);
  socket('level', level, -126, -172, 0, 0, -Math.PI / 2);
  for (const z of [-5, 0, 5]) box(level, m.brass, -126, -172, z, 3, 2, 1.6);
  for (const x of [-130, -4, 69]) {
    for (const side of sides) {
      const wall = box(p, m.al, x, -131, side * 46, 4, 58, 6, 1);
      wall.rotation.x = side * 0.7;
    }
  }
  cyl(drain, m.steel, -147, -139, 71, 6, 16, 'z', 20);
  for (let i = 0; i < 7; i++) cyl(drain, m.steel, -147, -139, 68 + 2 * i, 6.6, 0.7, 'z', 16);
  cyl(p, m.al, -147, -139, 76, 15, 12, 'z');
  ring(part('drainSeal'), m.copper, -147, -139, 83, 8, 6, 2, 'z');
  bolt(drain, -147, -139, 87, 'z', 9);
}
