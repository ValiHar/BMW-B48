import type { InductionTools } from './index.ts';

// Plate 18_1953. A folded upper bracket bolts to the two studs on the
// canister. The second bracket carries the reaction down to the block.
// The bends and support locations are estimates from the exploded view.
export function exhaustMounts({
  part,
  m,
  sub,
  box,
  cyl,
  pipe,
  ring,
  poly,
  hole,
  slot,
  face,
  shelf,
  screw,
  K,
}: InductionTools) {
  const upper = sub(part('catSupportUpper'), 0, 0, 0);
  const lower = sub(part('catSupportLower'), 0, 0, 0);
  const cat = part('catalyst');
  const lugs = poly(
    [
      [127, 188],
      [133, 173],
      [182, 166],
      [193, 181],
      [183, 212],
      [157, 211],
      [131, 207],
    ],
    4,
  );
  const studs = [
    [142, 194],
    [174, 195],
  ];
  for (const [x, y] of studs) hole(lugs, x, y, 4.4);
  face(upper, m.steel, lugs, -131, 4, 0.65);
  for (const [x, y] of studs) {
    cyl(cat, m.steel, x, y, -138, 7.5, 14, 'z', 20);
    cyl(cat, m.dark, x, y, -127, 3.8, 23, 'z', 16);
    const nut = sub(part('catNuts'), x, y, -127);
    ring(nut, m.light, 0, 0, 1.1, 8.5, 4, 2.2, 'z', 24);
    ring(nut, m.steel, 0, 0, 5.5, 7.5, 4, 7, 'z', 6);
  }
  const pad = poly(
    [
      [127, 169],
      [135, 161],
      [184, 161],
      [192, 167],
      [192, 188],
      [129, 188],
    ],
    5,
  );
  for (const x of [138, 181]) {
    hole(pad, x, 174, 4.4);
    screw(part('catBolts'), [x, 174, -90], [0, 0, -1], 8, 20);
  }
  face(upper, m.steel, pad, -90, 5, 0.65);
  const tab = poly(
    [
      [128, -132],
      [187, -132],
      [192, -117],
      [190, -88],
      [129, -88],
    ],
    3,
  );
  slot(tab, 158, -108, 24, 17, 7);
  shelf(upper, m.steel, tab, 180, 4, 0.65);
  for (const x of [133, 185]) {
    box(upper, m.steel, x, 182, -111, 3, 14, 41, 1);
  }
  // Joint and angled strengthening flanges on the lower support.
  const brace = poly(
    [
      [178, 173],
      [191, 173],
      [214, 132],
      [213, 110],
      [186, 92],
      [158, 112],
      [160, 128],
      [185, 135],
    ],
    4,
  );
  slot(brace, 187, 120, 23, 11, 5);
  for (const x of [167, 204]) {
    hole(brace, x, 115, 4.45);
    screw(part('catTappingBolts'), [x, 115, -99], [0, 0, -1], 8, 33);
    ring(lower, m.steel, x, 115, -92, 8, 4.45, 7, 'z', 18);
  }
  face(lower, m.steel, brace, -99, 4, 0.6);
  box(lower, m.steel, 186, 159, -114, 12, 30, 34, 2).rotation.z = 0.22;
  box(lower, m.steel, 186, 142, -108, 12, 13, 22, 2);
  box(lower, m.steel, 186, 176, -124, 15, 14, 7, 2);
  screw(part('catBolts'), [186, 177, -120], [0, 0, 1], 8, 20);
  pipe(
    lower,
    m.steel,
    [
      [189, 162, -113],
      [194, 140, -101],
      [209, 130, -100],
      [209, 113, -100],
    ],
    2,
  );
  // Two rubber bearings on the hanger, each with a pressed-in tube.
  box(cat, m.steel, 270, 185, K, 45, 5, 21, 2);
  for (const x of [258, 283]) {
    pipe(
      cat,
      m.steel,
      [
        [x, 185, K],
        [x, 172, K],
        [x, 156, K],
        [x, 150, K + 7],
        [x, 150, K + 31],
      ],
      3.8,
    );
    const bush = sub(part('catBushes'), x, 150, K + 19);
    const profile = poly(
      [
        [-11, -10],
        [11, -10],
        [11, 8],
        [6, 14],
        [-6, 14],
        [-11, 8],
      ],
      3,
    );
    hole(profile, 0, 0, 5.5);
    face(bush, m.rubber, profile, -8, 16, 0.65);
    ring(bush, m.dark, 0, 0, 0, 5.4, 4, 18, 'z', 20);
    for (const y of [-7, 8]) box(bush, m.trimEdge, 0, y, 8, 18, 2, 1.5, 0.4);
  }
}

// Plate 11_9090. Eighteen individual fasteners fix the folded side lips,
// upper cover and lower saddle. Keep them out of the hot canister wall.
export function shieldMounts({ part, sub, m, box, poly, face, ring, screw, K }: InductionTools) {
  const screws = part('shieldScrews');
  for (const sign of [-1, 1]) {
    const shell = part(sign > 0 ? 'upperShield' : 'lowerShield');
    const y = 217 + sign * 17;
    for (const side of [-1, 1]) {
      const z = K + side * 59;
      const relieved = sign < 0 && side > 0;
      const lips = relieved
        ? [
            [39, 126],
            [189, 203],
          ]
        : [[39, 203]];
      for (const [start, end] of lips) {
        const x = (start + end) / 2;
        box(shell, m.light, x, y, z - side * 4, end - start, 10, 3, 1.3);
        box(shell, m.steel, x, y, z, end - start, 14, 2, 1.1);
      }
      for (const x of [48, 95, relieved ? 116 : 141, 195]) {
        ring(shell, m.light, x, y, z + side * 1.6, 6.1, 3.25, 2, 'z', 18);
        screw(screws, [x, y, z + side * 2.7], [0, 0, side], 6, 9);
      }
    }
    const x = sign > 0 ? 134 : 95;
    ring(shell, m.light, x, 217 + sign * 62, K, 8, 3.25, 3, 'y', 18);
    screw(screws, [x, 217 + sign * 64, K], [0, sign, 0], 6, 10);
  }
  const support = sub(part('shieldBracket'), 48, 200, K - 59);
  const lug = poly(
    [
      [-10, -6],
      [8, -6],
      [8, 6],
      [1, 13],
      [-5, 13],
      [-10, 9],
    ],
    2,
  );
  face(support, m.steel, lug, 0.5, 2, 0.4);
  box(support, m.steel, 0, -5, 9, 16, 2, 14, 0.7);
  box(support, m.steel, 0, -7, 16, 16, 8, 2, 0.7);
  const saddle = part('lowerShield');
  for (const z of [K - 7, K + 7]) box(saddle, m.light, 108, 151, z, 127, 7, 2, 0.7);
  for (const x of [57, 166]) {
    box(saddle, m.steel, x, 151, K + 14, 13, 4, 20, 1);
    ring(saddle, m.light, x, 151, K + 24, 6, 3, 4, 'y', 16);
  }
}
