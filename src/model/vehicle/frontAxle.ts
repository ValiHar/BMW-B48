import { heightSensor } from './frontHeight.ts';
import type { Point2 } from '../types.ts';
import type { FrontTools } from './suspension.ts';

export function frontAxle(api: FrontTools) {
  const frontSeats = crossMember(api);
  stabilizer(api);
  heightSensor(api, frontSeats);
}

// 31_2285. Pressed cross member with an opening behind the torque arm,
// raised horns at the front and pierced, overlapping lower control arms.
function crossMember({
  item,
  part,
  across,
  poly,
  slot,
  shelf,
  hole,
  ring,
  box,
  screw,
  cyl,
  rod,
  m,
}: FrontTools) {
  const frame = item('axleCarrier');
  const arms = [item('lowerArms'), item('lowerArms')];
  const cross = poly(
    [
      [-320, -459],
      [-190, -484],
      [45, -468],
      [137, -462],
      [407, -486],
      [524, -455],
      [519, -312],
      [409, -288],
      [256, -286],
      [203, -249],
      [112, -248],
      [39, -271],
      [-201, -267],
      [-320, -293],
    ],
    23,
  );
  for (const x of [-202, 398]) slot(cross, x, -373, 78, 111, 19);
  for (const x of [-71, 49, 275]) hole(cross, x, -335, 12);
  hole(cross, 162, -285, 6.7);
  for (const s of [-1, 1]) {
    hole(cross, 100 + s * 384, -367, 5.3);
    hole(cross, 100 + s * 402, -334, 6.3);
  }
  shelf(frame, m.black, cross, -211, 52);
  shelf(frame, m.trim, cross, -215, 5);
  for (const z of [-453, -423, -365, -302]) {
    box(frame, m.trim, 102, -156, z, 506, 8, 11, 3);
  }
  for (const x of [-120, 100, 320]) {
    ring(frame, m.dark, x, -171, -493, 20, 6.5, 24, 'y', 16);
    const seat = poly(
      [
        [x - 33, -485],
        [x - 33, -421],
        [x + 33, -421],
        [x + 33, -485],
        [x + 23, -511],
        [x - 23, -511],
      ],
      6,
    );
    hole(seat, x, -493, 6.6);
    shelf(frame, m.black, seat, -189, 27);
  }
  for (const sign of [-1, 1]) {
    const x = (d: number) => 100 + sign * d;
    const outline = (points: Point2[], r = 10) =>
      poly(
        points.map(([d, z]) => [x(d), z]),
        r,
      );
    const side = outline(
      [
        [317, -436],
        [420, -535],
        [473, -513],
        [451, -425],
        [462, -280],
        [503, -121],
        [500, -9],
        [412, -10],
        [386, -110],
        [364, -239],
        [297, -298],
      ],
      18,
    );
    hole(side, x(426), -445, 7.3);
    hole(side, x(402), -334, 6.3);
    hole(side, x(384), -367, 5.3);
    slot(side, x(407), -242, 37, 96, 10);
    shelf(frame, m.black, side, -192, 36);
    shelf(frame, m.trim, side, -156, 5);
    for (const z of [-203, -284, -407]) ring(frame, m.dark, x(421), -147, z, 15, 7, 9, 'y', 16);
    // The upper return clears both powertrain mounts. Keep the
    // bolt channel open between two pressed cheek plates.
    const horn = poly(
      [
        [-88, -147],
        [-88, -22],
        [-47, 73],
        [16, 185],
        [38, 194],
        [92, 194],
        [42, 108],
        [-5, 37],
        [-37, -31],
        [-37, -147],
      ],
      13,
    );
    for (const d of [474, 498]) across(frame, m.dark, horn, x(d), 7);
    for (const d of [474, 498]) rod(frame, [x(d), -134, -65], [x(d), 145, 35], 7, m.black);
    box(frame, m.black, x(487), -128, -61, 47, 63, 38, 5);
    ring(frame, m.dark, x(487), 184, 59, 27, 6.4, 37, 'y', 20);
    const frameFix = part('carrierFix');
    screw(frameFix, [x(487), 165, 59], [0, -1, 0], 12, 100);
    screw(frameFix, [x(426), -192, -445], [0, -1, 0], 14, 61);
    ring(frameFix, m.steel, x(426), -140, -445, 10, 7, 21, 'y', 12);
    ring(frameFix, m.dark, x(487), 213, 59, 8, 6.2, 18, 'y', 12);

    const arm = arms[sign === 1 ? 1 : 0],
      bush = item('armBushes');
    const wishbone = outline(
      [
        [415, -318],
        [463, -330],
        [543, -244],
        [587, -218],
        [671, -192],
        [727, -176],
        [734, -141],
        [684, -118],
        [581, -84],
        [502, -74],
        [502, -129],
        [503, -144],
        [494, -188],
        [443, -266],
      ],
      17,
    );
    hole(wishbone, x(610), -154, 28, 21);
    hole(wishbone, x(542), -167, 24, 29);
    slot(wishbone, x(475), -261, 18, 24, 6);
    shelf(arm, m.dark, wishbone, -161, 22);
    for (const [d, z] of [
      [568, -100],
      [671, -148],
    ])
      ring(arm, m.steel, x(d), -138, z, 12, 6, 6, 'y', 14);
    rod(arm, [x(449), -141, -303], [x(503), -141, -230], 13, m.dark);
    rod(arm, [x(657), -140, -139], [x(481), -140, -89], 6, m.steel);
    cyl(arm, m.rubber, x(714), -135, -163, 21, 22, 'y', 18, 24);
    cyl(arm, m.steel, x(714), -119, -163, 9, 38, 'y', 16);
    // The front pivot is through-bolted along X. The other end slides
    // into the hydro bushing along the length of the car.
    const fixes = part('armFix');
    for (const [r, ri, mat] of [
      [26, 21, m.dark],
      [21, 10, m.rubber],
      [10, 6.4, m.light],
    ] as const)
      ring(arm, mat, x(459), -144, -101, r, ri, 53, 'x', 16);
    const ear = poly(
      [
        [-131, -183],
        [-71, -183],
        [-71, -126],
        [-131, -126],
      ],
      5,
    );
    hole(ear, -101, -144, 6.4);
    for (const d of [426, 491]) across(frame, m.dark, ear, x(d), 10);
    for (const h of [-130, -158]) box(arm, m.dark, x(496), h, -105, 48, 9, 25, 3);
    screw(frameFix, [x(497), -144, -101], [sign, 0, 0], 12, 100);
    const nut = poly(
      [
        [-112, -155],
        [-90, -155],
        [-90, -133],
        [-112, -133],
      ],
      2,
    );
    hole(nut, -101, -144, 6.2);
    across(item('armFix'), m.steel, nut, x(415), 12);
    cyl(arm, m.steel, x(439), -149, -351, 12, 95, 'z', 16);
    for (const [r, ri, mat] of [
      [38, 31, m.al],
      [31, 17, m.rubber],
      [17, 12, m.steel],
    ] as const)
      ring(bush, mat, x(439), -149, -368, r, ri, 50, 'z', 18);
    for (const d of [384, 494]) {
      box(bush, m.al, x((439 + d) / 2), -134, -367, 37, 16, 30, 4);
      ring(bush, m.al, x(d), -133, -367, 17, 5.3, 18, 'y', 16);
      screw(fixes, [x(d), -124, -367], [0, 1, 0], 10, 40);
    }
    const brace = outline(
      [
        [438, -386],
        [512, -386],
        [512, -348],
        [438, -348],
      ],
      5,
    );
    hole(brace, x(494), -367, 5.3);
    shelf(frame, m.black, brace, -176, 32);
    screw(fixes, [x(402), -193, -334], [0, -1, 0], 12, 79);
  }
  return { frame, arm: arms[1] };
}

function stabilizer({ m, item, part, box, pipe, ring, cyl, rod, screw, nut }: FrontTools) {
  // 31_2287. The lever ends curl forward to clear the drive shafts.
  const bar = item('rollBar');
  const half: Point2[] = [
    [0, -327],
    [174, -327],
    [263, -292],
    [371, -292],
    [491, -286],
    [557, -263],
    [591, -204],
    [615, -129],
    [618, -95],
  ];
  const path = half
    .slice(1)
    .reverse()
    .map(([d, z]): Point2 => [-d, z])
    .concat(half);
  pipe(
    bar,
    m.trim,
    path.map(([d, z]) => [100 + d, -118, z]),
    12,
  );
  for (const sign of [-1, 1]) {
    const pivot = 100 + sign * 351,
      end = 100 + sign * 618;
    ring(bar, m.rubber, pivot, -118, -292, 23, 12, 42, 'x', 16);
    const clamp = item('rollClamps');
    ring(clamp, m.dark, pivot, -118, -292, 28, 23, 36, 'x', 16);
    for (const z of [-328, -256]) {
      box(clamp, m.dark, pivot, -139, (z - 292) / 2, 36, 9, 57, 3);
      box(bar, m.trim, pivot, -157, z, 35, 27, 30, 4);
      screw(part('rollClamps'), [pivot, -170, z], [0, -1, 0], 8, 50);
    }
    const link = item('dropLinks');
    const x = 100 + sign * 646;
    rod(link, [x, -118, -95], [x, 117, -111], 6, m.steel);
    for (const [y, z] of [
      [-118, -95],
      [117, -111],
    ]) {
      const offset = y < 0 ? -sign : sign;
      const mount = y < 0 ? end : 100 + sign * 674;
      cyl(link, m.rubber, x, y, z, 16, 21, 'x', 14);
      cyl(link, m.dark, x + offset * 9, y, z, 17, 4, 'x', 16);
      cyl(link, m.steel, x + offset * 29, y, z, 5, 50, 'x', 12);
      if (y < 0) ring(bar, m.dark, mount, y, z, 15, 5.3, 15, 'x', 16);
      nut(part('dropLinkNuts'), [mount + offset * 8, y, z], 'x', 10, offset);
    }
  }
}
