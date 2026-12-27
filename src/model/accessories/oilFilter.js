export function oilFilter({ part, m, box, cyl, ring, pipe, bolt, s, c, filter, circ }) {
  // 11_9065. Four galleries, plate cooler, inclined housing and replaceable cartridge.
  const fx = 110;
  box(filter, m.al, fx, 103, 127, 94, 76, 23, 9);
  for (let x of [80, 100, 120, 140]) {
    const seals = part('gallerySeals');
    for (const side of [-1, 1]) {
      box(seals, m.rubber, x + side * 7.7, 102, 113, 3, 32, 4, 1);
      box(seals, m.rubber, x, 102 + side * 16, 113, 16, 3, 4, 1);
    }
    if (x < 140) box(seals, m.rubber, x + 10, 102, 113, 4, 3, 4);

    box(filter, m.dark, x, 102, 112, 13, 29, 5, 4);
  }
  for (let sgn of [-1, 1]) {
    pipe(
      filter,
      m.steel,
      [
        [fx + sgn * 35, 118, 132],
        [fx + sgn * 35, 68, 143],
        [fx + sgn * 22, 51, 162],
        [fx + sgn * 20, 24, 166],
      ],
      12,
    );
    for (let y of [73, 132]) bolt(filter, fx + sgn * 41, y, 141, 'z', 5.4);
  }
  box(filter, m.steel, fx, 99, 166, 76, 88, 37, 8);
  for (let i = 0; i < 11; i++) box(filter, m.al, fx, 99, 147 + 3.68 * i, 80, 92, 2.8, 1.32);
  box(filter, m.light, fx, 99, 188, 77, 89, 6, 3);
  box(filter, m.steel, fx, 99, 191, 70, 82, 2, 1.1);
  pipe(
    filter,
    m.al,
    [
      [83, 131, 193],
      [105, 108, 194],
      [138, 67, 193],
    ],
    3,
  );
  for (let x of [94, 121]) {
    cyl(filter, m.al, x, 103, 196, 11, 9, 'z');
    bolt(filter, x, 103, 203, 'z', 6);
  }
  ring(filter, m.dark, fx, 20, 164, 37, 30, 68, 'y', 48);
  ring(filter, m.al, fx, -10, 164, 39, 30, 10);
  for (let y of [41, 25, -2, -13]) ring(filter, m.steel, fx, y, 164, 38, 32, 3);
  const clip = part('oilClip');
  box(clip, m.dark, 65, 57, 148, 19, 4, 24, 1);
  bolt(clip, 70, 61, 143, 'y', 4);
  const loop = [];
  for (let i = 0; i <= 16; i++) loop.push([56 + 9 * c(i * 0.32), 49 + 9 * s(i * 0.32), 156]);
  pipe(clip, m.black, loop, 2.1);
  const elem = part('element'),
    cap = part('oilCap'),
    plug = part('capPlug');
  ring(elem, m.dark, fx, 9, 164, 15, 13, 73, 'y');
  circ(52, (a) => (box(elem, m.paper, fx + 20 * c(a), 9, 164 + 20 * s(a), 11.5, 70, 1.35).rotation.y = -a));
  for (let y of [46, -28]) ring(elem, m.dark, fx, y, 164, 27, 13, 4);
  ring(part('capSeal'), m.rubber, fx, -20, 164, 33, 29.5, 3.5);
  ring(cap, m.black, fx, -29, 164, 36, 33, 27, 'y', 36);
  for (let y of [-18, -22, -26]) ring(cap, m.dark, fx, y, 164, 37, 34, 2);
  ring(cap, m.black, fx, -44, 164, 35, 6.2, 8, 'y', 32);
  ring(cap, m.dark, fx, -50, 164, 16, 6.2, 7, 'y', 6);
  cyl(plug, m.steel, fx, -48, 164, 6, 14);
  ring(plug, m.copper, fx, -54, 164, 8.5, 6, 1.4);
  bolt(plug, fx, -57, 164, 'y', 8, -1);
}
