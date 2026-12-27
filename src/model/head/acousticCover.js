export function acousticCover({ m, box, cyl, ring, capX, capZ, part, shroud, poly, hole, shelf }) {
  // Removable acoustic trim with a real filler aperture and recessed reveal.
  const contour = [
    [-214, -72],
    [-185, -123],
    [162, -123],
    [211, -94],
    [217, 46],
    [185, 110],
    [147, 127],
    [-160, 127],
    [-206, 91],
  ];
  for (let i = 0; i < 2; i++) {
    const q = poly(
      contour.map(([x, z]) => [x * (1 - i * 0.034), z * (1 - i * 0.045)]),
      30,
    );
    hole(q, capX, capZ, i ? 35 : 32, i ? 35 : 32, 40);
    shelf(shroud, i ? m.black : m.rubber, q, i ? 428 : 422, i ? 7 : 4, i ? 3.5 : 2);
  }
  ring(shroud, m.dark, capX, 431, capZ, 32, 31.2, 12, 'y', 40);
  const crown = poly(
    [
      [-195, -78],
      [-168, -111],
      [162, -111],
      [194, -83],
      [193, 35],
      [176, 59],
      [159, 58],
      [-144, -66],
    ],
    14,
  );
  shelf(shroud, m.black, crown, 438.4, 1.1, 1);
  const plinth = poly(
    [
      [-179, 74],
      [179, 74],
      [173, 106],
      [-170, 106],
    ],
    4,
  );
  shelf(shroud, m.rubber, plinth, 438.45, 0.75, 0.3);
  for (let k = 0; k < 4; k++) {
    const edge = 176 - 1.6 * k;
    for (const [a, b] of [
      [-edge, -94],
      [-22, edge],
    ])
      box(shroud, m.light, (a + b) / 2, 439.8, 80.8 + 6.05 * k, b - a, 1, 4.35, 0.35);
  }
  // Four ball studs and rubber sockets under the acoustic cover (11_9080).
  const studs = part('ballStuds');
  for (const x of [-176, 174])
    for (const z of [-59, 57]) {
      cyl(studs, m.steel, x, 405, z, 3.4, 22, 'y', 12);
      cyl(studs, m.dark, x, 398, z, 7, 5, 'y', 6);
      cyl(studs, m.light, x, 414, z, 5.5, 4, 'y', 16);
      cyl(studs, m.light, x, 417, z, 3.2, 2, 'y', 16, 5.5);
      ring(part('bushings'), m.rubber, x, 417, z, 10, 5.4, 12, 'y', 20);
    }
  // Letterforms drawn as closed contours, independent of external fonts.
  function letter(x, points, holes = []) {
    const shift = (p) => p.map(([u, v]) => [x + u, 100.8 - v]);
    const q = poly(shift(points));
    for (const p of holes) q.holes.push(poly(shift(p), 0, true));
    shelf(shroud, m.light, q, 439.5, 0.9);
  }
  letter(
    -91,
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
  letter(-72, [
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
  letter(-49, [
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
