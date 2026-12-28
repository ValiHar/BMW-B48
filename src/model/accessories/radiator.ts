import type { Group } from 'three';
import type { ModelTools } from '../model.ts';

// 17_1816 and 17_1817. The envelope and pipe bends are reconstructed for
// this installation. The radiator alternatives share this representation.
export function radiator(api: ModelTools) {
  cooler(api);
  frame(api);
  fan(api);
}

function cooler({ T, part, box, cyl, m, ring, pipe }: ModelTools) {
  const core = new T.Group();
  part('radiatorCore').add(core);
  // Flat coolant passages cross the fine vertical folds on both faces.
  box(core, m.dark, 0, 140, 550, 574, 320, 27);
  for (const side of [-1, 1]) {
    for (let i = -69; i <= 69; i++) box(core, m.steel, 4.1 * i, 140, 550 + side * 14, 0.8, 320, 1.3);
    box(core, m.al, 0, 140 + 161 * side, 550, 577, 4, 36);
    const x = 303 * side;
    box(core, m.black, x, 140, 550, 32, 325, 42, 12);
    box(core, m.steel, 286 * side, 140, 550, 7, 324, 39, 2);
    for (let i = 0; i < 16; i++) {
      const y = -10 + 20 * i;
      box(core, m.dark, x, y, 550, 36, 3.8, 46, 1.8);
      box(core, m.light, 286 * side, y, 550, 9, 8, 42);
    }
    for (const z of [530, 570]) box(core, m.dark, 301 * side, 140, z, 3, 308, 4);
  }
  for (let i = 0; i < 40; i++) box(core, m.al, 0, -16 + 8 * i, 550, 572, 2, 31);

  // The two engine-side quick couplings terminate at different depths.
  // Route the extensions around the lower edge of the charge-air cooler.
  pipe(
    core,
    m.rubber,
    [
      [17, -40, 423],
      [17, -40, 442],
      [53, -55, 459],
      [212, -55, 464],
      [295, -43, 461],
      [328, 6, 456],
      [330, 209, 458],
      [317, 263, 474],
      [303, 265, 515],
    ],
    16,
  );
  pipe(
    core,
    m.rubber,
    [
      [-183, 50, 354],
      [-183, 50, 359],
      [-183, 46, 363],
      [-183, 35, 362],
      [-181, -23, 357],
      [-183, -53, 385],
      [-213, -54, 446],
      [-265, -38, 472],
      [-303, 0, 496],
      [-303, 1, 515],
    ],
    15,
  );
  // The male ends remain visible when the two supply hoses are hidden.
  for (const [x, y, z] of [
    [17, -40, 423],
    [-183, 50, 354],
  ]) {
    ring(core, m.black, x, y, z - 3, 12.6, 9, 13, 'z', 20);
    ring(core, m.trim, x, y, z + 1, 16, 10, 4, 'z', 20);
    cyl(core, m.void, x, y, z, 10.2, 1, 'z', 16);
  }
  for (const [x, y] of [
    [303, 265],
    [-303, 1],
  ]) {
    ring(core, m.black, x, y, 522, 20, 14, 34, 'z', 20);
    for (const z of [507, 516, 532]) ring(core, z === 516 ? m.steel : m.trim, x, y, z, 22, 17, 4, 'z', 20);
  }
  ring(core, m.black, 303, 292, 522, 9, 6, 28, 'z', 16);
  ring(core, m.dark, 303, 292, 509, 11, 7, 5, 'z', 16);
}

// Each mirrored part has its own root for selection and quantity checks.
function frame({ T, part, m, box, poly, shelf, ring, screw, hole, across }: ModelTools) {
  const item = (parent: Group) => {
    const root = new T.Group();
    parent.add(root);
    return root;
  };
  const top = item(part('radiatorTop'));
  const cover = poly(
    [
      [-330, 572],
      [-330, 527],
      [-165, 527],
      [-124, 500],
      [124, 500],
      [165, 527],
      [330, 527],
      [330, 572],
    ],
    6,
  );
  for (const s of [-1, 1]) hole(cover, 303 * s, 550, 10, 10, 16);
  shelf(top, m.black, cover, 303, 8);
  box(top, m.trimEdge, 0, 304, 571, 657, 12, 4, 1);
  box(top, m.dark, 0, 310, 504, 241, 5, 4, 1);
  const seal = item(part('radiatorSeal'));
  box(seal, m.rubber, 0, -26, 554, 568, 5, 30);
  box(seal, m.black, 0, -37, 568, 568, 22, 4).rotation.x = 0.19;

  for (const s of [-1, 1]) {
    const x = 303 * s;
    const bearing = item(part('radiatorBearings'));
    ring(bearing, m.rubber, x, 315, 550, 16, 8, 8, 'y', 16);
    ring(bearing, m.rubber, x, 307, 550, 10, 8, 10, 'y', 16);
    const clip = item(part('radiatorClips'));
    ring(clip, m.black, x, 313, 550, 7.8, 4, 22, 'y', 16);
    ring(clip, m.trim, x, 323, 550, 16, 11, 7, 'y', 16);
    for (const d of [-1, 1]) box(clip, m.dark, x, 322, 550 + 9 * d, 32, 4, 4);
    box(part('radiatorFoam'), m.foam, 320 * s, 140, 574, 12, 319, 11, 2);

    const upper = item(part('radiatorUpperSides'));
    const lower = item(part('radiatorLowerSides'));
    for (const [panel, lo, hi] of [
      [upper, 179, 303],
      [lower, -62, 177],
    ] as const) {
      const shape = poly(
        [
          [520, lo],
          [575, lo],
          [575, hi],
          [518, hi],
          [515, hi - 20],
          [523, hi - 35],
        ],
        4,
      );
      for (const y of [0, 140, 281]) if (y > lo && y < hi) hole(shape, 546, y, 3.4, 3.4, 12);
      if (panel === lower) hole(shape, 550, -23, 3.4, 3.4, 12);
      across(panel, m.black, shape, 325 * s, 6);
      box(panel, m.trim, 335 * s, (hi + lo) / 2, 574, 25, hi - lo, 4, 1);
      box(panel, m.black, 334 * s, (hi + lo) / 2, 523, 20, hi - lo, 4, 1);
      for (let y = lo + 12; y < hi - 10; y += 29) {
        if ([-23, 0, 140, 281].some((seat) => Math.abs(seat - y) < 10)) continue;
        box(panel, m.dark, 333 * s, y, 548, 11, 3, 47).rotation.x = s * 0.24;
      }
    }
    for (const y of [0, 140, 281]) {
      ring(y > 177 ? upper : lower, m.black, 335 * s, y, 546, 9, 3.3, 14, 'x', 16);
      screw(part('radiatorScrews'), [342 * s, y, 546], [s, 0, 0], 6, 18);
    }

    const mount = item(part('radiatorMounts'));
    const plate = poly(
      [
        [528, 17],
        [570, 17],
        [570, -43],
        [528, -43],
      ],
      8,
    );
    hole(plate, 550, -23, 8, 8, 16);
    hole(plate, 546, 0, 11, 11, 16);
    across(mount, m.rubber, plate, 348 * s, 12);
    ring(mount, m.steel, 347 * s, -23, 550, 8, 3.3, 15, 'x', 16);
    ring(lower, m.black, 334 * s, -23, 550, 11, 3.4, 16, 'x', 16);
    screw(part('radiatorMountBolts'), [354.5 * s, -23, 550], [s, 0, 0], 6, 30);
  }
}

// In the dealer view the impeller and the bare shroud are two drawings
// of one module. Model the motor and impeller once, inside the open shroud.
function fan({ part, T, m, box, cyl, ring, poly, hole, face, pipe, screw }: ModelTools) {
  const shroud = new T.Group();
  part('fanShroud').add(shroud);
  const cx = 90,
    cy = 140;
  const panel = poly(
    [
      [-287, 300],
      [288, 300],
      [288, 13],
      [267, 13],
      [267, -19],
      [-257, -19],
      [-257, 64],
      [-287, 84],
    ],
    7,
  );
  hole(panel, cx, cy, 151, 151, 64);
  face(shroud, m.black, panel, 511, 8);
  ring(shroud, m.trimEdge, cx, cy, 499, 154, 150, 49, 'z', 64);
  ring(shroud, m.black, cx, cy, 474, 157, 150, 6, 'z', 64);
  for (const y of [-15, 295]) box(shroud, m.black, 0, y, 513, 561, 8, 36, 2);
  for (const x of [-282, 282]) box(shroud, m.black, x, 190, 514, 8, 219, 36, 2);
  for (const [x, y, w] of [
    [-201, 240, 119],
    [-149, 50, 136],
    [-188, 162, 183],
  ]) {
    box(shroud, m.trim, x, y, 508, w, 83, 7, 3);
    for (const dy of [-26, 0, 26]) {
      box(shroud, m.rubber, x, y + dy, 502, w - 6, 20, 5, 1.8);
      box(shroud, m.dark, x, y + dy + 6, 500, w - 8, 5, 7).rotation.x = 0.29;
    }
  }
  for (const x of [-269, -129]) box(shroud, m.trimEdge, x, 241, 502, 6, 102, 17);
  for (const y of [106, 113, 274, 282]) box(shroud, m.dark, -179, y, 505, 178, 2, 11);
  // A five-spoke support sits behind the running clearance of the rotor.
  const motorFrame = new T.Group();
  motorFrame.position.set(cx, cy, 468);
  shroud.add(motorFrame);
  ring(motorFrame, m.black, 0, 0, 0, 59, 48, 17, 'z', 40);
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5 + 0.33;
    const spoke = new T.Group();
    motorFrame.add(spoke);
    spoke.rotation.z = a;
    box(spoke, m.trim, 104, 0, 2, 102, 13, 14, 2).rotation.y = -0.09;
    box(spoke, m.dark, 104, 0, -5, 98, 4, 4).rotation.y = -0.09;
  }
  // Position 03 is listed as a single kit. Its screw count and angular
  // spacing are inferred from the three fixing ears in the drawing.
  const kit = new T.Group();
  part('fanScrewSet').add(kit);
  const impeller = new T.Group();
  part('radiatorFan').add(impeller);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.12;
    const x = cx + 65 * Math.cos(a),
      y = cy + 65 * Math.sin(a);
    ring(shroud, m.black, x, y, 468, 9, 3.3, 17, 'z', 16);
    ring(impeller, m.dark, x, y, 480, 9, 3.3, 7, 'z', 16);
    box(impeller, m.dark, cx + 50 * Math.cos(a), cy + 50 * Math.sin(a), 480, 20, 11, 7).rotation.z = a;
    screw(kit, [x, y, 459.5], [0, 0, -1], 6, 20);
  }
  box(shroud, m.black, 282, 296, 517, 11, 12, 22);
  ring(shroud, m.trim, 294, 298, 517, 10, 3.3, 23, 'z', 16);
  screw(part('fanScrew'), [294, 298, 505.5], [0, 0, -1], 6, 18);

  const rotor = new T.Group();
  impeller.add(rotor);
  rotor.position.set(cx, cy, 503);
  ring(rotor, m.trimEdge, 0, 0, 0, 147, 143, 30, 'z', 64);
  cyl(rotor, m.black, 0, 0, 1, 55, 34, 'z', 40);
  cyl(rotor, m.dark, 0, 0, -32, 45, 34, 'z', 36);
  ring(rotor, m.black, 0, 0, -49, 39, 35, 3, 'z', 32);
  cyl(rotor, m.trim, 0, 0, -50, 13, 4, 'z', 20);
  cyl(rotor, m.steel, 0, 0, -52, 6, 2, 'z', 8);
  for (let i = 0; i < 9; i++) {
    const a = (2 * Math.PI * i) / 9;
    box(rotor, m.trimEdge, 25 * Math.cos(a), 25 * Math.sin(a), -49.5, 15, 4, 2).rotation.z = a + 0.18;
  }
  cyl(rotor, m.trim, 0, 0, 19, 51, 5, 'z', 36);
  cyl(rotor, m.steel, 0, 0, 22, 10, 3, 'z', 16);
  // The blade root leads the tip. Pitch each section about its radial
  // axis and capture the swept outer chord in the running ring.
  const blade = poly(
    [
      [48, -9],
      [64, -14],
      [86, -12],
      [113, 1],
      [144, 13],
      [142, 25],
      [138, 44],
      [131, 63],
      [113, 53],
      [97, 36],
      [79, 24],
      [63, 18],
      [49, 15],
    ],
    0,
  );
  for (let i = 0; i < 11; i++) {
    const offset = new T.Group();
    rotor.add(offset);
    offset.rotation.z = (i * Math.PI * 2) / 11;
    face(offset, m.black, blade, -8, 3).rotation.x = 0.315;
    box(offset, m.rubber, 30, 0, 21.8, 19, 5, 1.2).rotation.z = 0.28;
  }
  pipe(
    impeller,
    m.rubber,
    [
      [cx - 34, cy, 454],
      [44, 136, 449],
      [-8, 131, 457],
      [-64, 157, 476],
      [-103, 231, 476],
      [-120, 275, 480],
      [-154, 276, 477],
    ],
    4,
  );
  box(impeller, m.black, cx - 35, cy, 453, 16, 14, 10, 1.5);
  box(impeller, m.trim, -169, 276, 477, 32, 21, 24, 4);
  box(impeller, m.void, -185, 276, 477, 3, 14, 18, 1);
  box(impeller, m.black, -164, 289, 477, 19, 5, 8, 1);
}
