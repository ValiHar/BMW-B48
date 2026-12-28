import { coverWindows } from './coverSurface.ts';
import type { HeadTools } from './index.ts';
export function coverAndSensors({
  T,
  part,
  m,
  box,
  cyl,
  pipe,
  ring,
  bolt,
  extrude,
  screw,
  socket,
  pi,
  tau,
  X,
  capX,
  capZ,
  cover,
  seal,
  sides,
  webs,
  local,
  disk,
  band,
  poly,
  hole,
  slot,
  shelf,
  face,
  across,
  mirrored,
}: HeadTools) {
  // Multi-piece molded cover and perimeter seal, open around both cam ends.
  for (const s of sides) {
    const wall = poly(
      [
        [-192, 316],
        [192, 316],
        [192, 365],
        [174, 389],
        [-176, 389],
        [-192, 365],
      ],
      6,
    );
    if (s > 0) {
      hole(wall, -15, 347.8, 15.2);
      hole(wall, -140, 358, 13.2, 24.5);
    }
    face(cover, m.black, wall, s > 0 ? 78 : -84, 6);
    const perimeter = [
      [-190, 0],
      [-190, 69],
      [-181, 79],
    ];
    for (const x of [-136, -45, 45, 136])
      perimeter.push([x - 30, 79], [x - 19, 74], [x + 19, 74], [x + 30, 79]);
    perimeter.push([181, 79], [190, 69], [190, 0]);
    pipe(
      seal,
      m.rubber,
      perimeter.map(([x, z]) => [x, 316, s * z]),
      2.6,
    );

    box(cover, m.dark, 0, 321, 79 * s, 388, 6, 11, 1);
    const end = poly(
      [
        [-83, 318],
        [-83, 363],
        [-71, 380],
        [-48, 391],
        [49, 391],
        [76, 378],
        [83, 364],
        [83, 318],
      ],
      9,
    );
    for (const z of [-44, 44]) hole(end, z, 350, 18, 18, 32);
    across(cover, m.black, end, s * 193, 6);
    for (const z of [-44, 44]) {
      ring(cover, m.dark, 196 * s, 350, z, 23, 17, 5, 'x', 28);
      if (s < 0) cyl(cover, m.black, -199, 350, z, 18, 2.5, 'x', 28);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * tau;
        box(
          cover,
          m.black,
          197 * s,
          350 + 26.5 * Math.sin(a),
          z + 26.5 * Math.cos(a),
          3,
          3,
          13,
          1,
        ).rotation.x = -a;
      }
    }
    for (const x of webs) {
      const u = x === 0 && s > 0 ? 13 : x;
      box(cover, m.black, u, 353, 83 * s, 5, 55, 8, 1);
      ring(cover, m.black, u, 340, 85 * s, 7.5, 3.8, 35, 'y', 16);
      screw(part('lidBolts'), [u, 357.5, 85 * s], [0, 1, 0], 6, 29);
    }
    for (const x of X) {
      if (s > 0 && x < -100) continue;
      const w = box(cover, m.black, x, 354, s * 81, s > 0 && x < 0 ? 30 : 46, 54, 10, 3);
      w.rotation.x = -s * 0.12;
      for (const dx of [-12, 12]) {
        const brace = box(cover, m.black, x + dx, 346, 87 * s, 3, 43, 9, 1);
        brace.rotation.z = -dx * 0.019;
      }
    }
  }

  for (let i = 0; i < 2; i++) {
    const q = poly(
      mirrored([
        [-193, 54],
        [-176, 81],
        [-71, 81],
        [-60, 78],
        [118, 78],
        [132, 83],
        [166, 83],
        [192, 61],
      ]),
      10,
    );
    for (const x of X) hole(q, x, 0, 17);
    hole(q, capX, capZ, 20);
    for (const [x, w] of coverWindows) slot(q, x, 28.5, w, 13, 3);
    for (const s of sides) hole(q, -161, s * 41, 9.3);
    for (const x of [-176, -91, 0, 91, 176]) hole(q, x, 0, 3.8, 3.8, 14);
    shelf(cover, i ? m.black : m.dark, q, i ? 390 : 385, i ? 4 : 5, 1);
  }
  for (const x of [-176, -91, 0, 91, 176]) {
    box(cover, m.black, x, 396, -39, 3.2, 6, 66, 0.7);
    ring(cover, m.black, x, 396, 0, 9, 3.8, 10, 'y', 18);
    screw(part('lidBolts'), [x, 401, 0], [0, 1, 0], 6, x === 0 ? 59 : 29);
  }
  for (const s of sides) {
    const sensor = local(part('camSensors'), -161, 393, s * 41);
    disk(sensor, m.black, -8, 8.6, 20);
    band(sensor, m.rubber, -1, 11.6, 8.5, 2.5);
    disk(sensor, m.steel, -17, 7.5, 3);
    if (s > 0) sensor.rotation.y = pi;
    disk(sensor, m.black, 4, 10, 11, 16);
    disk(sensor, m.dark, 10.5, 11, 3, 20);
    box(sensor, m.rubber, 0, 15, -9, 16, 10, 24, 1.3);
    box(sensor, m.void, 0, 15, -21, 12, 6, 1);
    socket('cam' + s, sensor, 0, 15, -21, 0, pi);
    for (const d of [-4, 0, 4]) box(sensor, m.brass, d, 15, -22, 1.3, 1.5, 3);
    box(sensor, m.black, 12, 4, 0, 20, 7, 13, 2);
    bolt(sensor, 17, 10, 0, 'y', 4);
  }
  // Flanged seats for the pump and Valvetronic servo.
  ring(cover, m.dark, -15, 347.8, 85, 19, 15.2, 6, 'z');
  ring(cover, m.dark, -140, 358, 85, 17, 13.2, 6, 'z').scale.y = 1.86;
  for (const x of [-110, -56, 58, 112]) {
    cyl(cover, m.black, x, 335, -85, 7, 30, 'y', 18);
    box(cover, m.black, x, 350, -85, 8, 2, 9, 1);
  }
  // Oil fill neck projects through the removable acoustic shroud.
  const cap = local(cover, capX, 427, capZ);
  band(cap, m.black, -18, 24, 20, 36, 32);
  band(cap, m.dark, -30, 29, 20, 6, 32);
  for (let i = 0; i < 12; i++) {
    const angle = (i * tau) / 12;
    const brace = box(cap, m.black, 25 * Math.cos(angle), -22, 25 * Math.sin(angle), 7, 19, 2.4, 0.7);
    brace.rotation.y = -angle;
    brace.rotateZ(0.18);
  }
  const capTop = local(part('filler'), capX, 427, capZ);
  disk(capTop, m.dark, 1, 28, 5, 36);
  disk(capTop, m.black, 5.5, 24.5, 6, 36);
  disk(capTop, m.rubber, 8, 25.9, 2, 36);
  disk(capTop, m.black, 13, 24.75, 8, 36);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    const grip = box(capTop, m.black, 24.65 * Math.sin(a), 12.8, 24.65 * Math.cos(a), 4.3, 8.5, 4.1, 0.7);
    grip.rotation.y = a;
  }
  disk(capTop, m.dark, 17, 20, 1.8, 36);
  disk(capTop, m.black, 18.1, 18.6, 1.2, 36);
  box(capTop, m.black, 0, 19.5, 0, 43, 5.6, 14, 2);
  const icon = new T.Shape();
  icon.moveTo(-8, -4);
  for (const [x, y] of [
    [4, -4],
    [8, 0],
    [12, 3],
    [13, 1],
    [14, 2],
    [13, 5],
    [4, 2],
    [-1, 2],
    [-1, 5],
    [2, 5],
    [2, 6.8],
    [-6, 6.8],
    [-6, 5],
    [-3, 5],
    [-3, 2],
    [-7, 2],
    [-11, 5],
    [-14, 3],
    [-13, 0],
    [-8, -2],
  ])
    icon.lineTo(x, y);
  icon.closePath();
  const badge = extrude(capTop, m.brass, icon, 0.45, 0);
  badge.rotation.x = -pi / 2;
  badge.position.y = 22.3;

  // Crankcase ventilation dome, molded elbow and fittings.
  const vent = local(cover, 139, 393, -49);
  disk(vent, m.black, 1.9, 30, 6, 36);
  disk(vent, m.dark, 5.2, 30.5, 1.5, 36);
  disk(vent, m.black, 7.5, 29.8, 3.3, 36);
  disk(vent, m.black, 11, 22.5, 5, 36, 29);
  disk(vent, m.rubber, 14, 16, 1.6, 30);
  cyl(vent, m.black, -26, 5, 0, 8, 31, 'x', 20);
  ring(vent, m.dark, -42, 5, 0, 9.5, 5.9, 4, 'x', 20);
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14;
    box(vent, m.black, 31 * Math.sin(a), 3, 31 * Math.cos(a), 3.4, 8, 11, 1).rotation.y = a;
  }
}
