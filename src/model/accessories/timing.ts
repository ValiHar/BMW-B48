import type { Point2 } from '../types.ts';
import type { AccessoryTools } from './index.ts';
export function timing({
  T,
  part,
  unit,
  m,
  box,
  cyl,
  ring,
  bolt,
  screw,
  socket,
  pi,
  s,
  c,
  chain,
  van,
  point,
  yz,
  shape,
  bore,
  rib,
  circ,
}: AccessoryTools) {
  // 11_9063. The adjuster hubs, guide shoes and chain are separated in the viewer.
  for (const side of [-1, 1]) {
    let z = side * 44;
    ring(van, m.steel, 206, 350, z, 31, 10, 16, 'x');
    ring(van, m.dark, 215, 350, z, 32, 10, 2, 'x');
    ring(van, m.light, 222, 350, z, 30.5, 10, 12, 'x');
    ring(van, m.chrome, 228, 350, z, 30, 27, 1.8, 'x');
    ring(van, m.iron, 222, 350, z, 35.8, 30.7, 6, 'x');
    ring(van, m.steel, 228, 350, z, 15.2, 10, 3, 'x');
    circ(6, (a) => bolt(van, 229, 350 + 21 * c(a), z + 21 * s(a), 'x', 3.3));
    const valve = unit('centralValves');
    cyl(valve, m.iron, 215, 350, z, 9.9, 35, 'x');
    cyl(valve, m.steel, 231, 350, z, 12, 4, 'x', 12);
    for (let i = 0; i < 3; i++) ring(valve, m.dark, 236 + 3 * i, 350, z, 9, 7.9, 1.6, 'x', 24);
    cyl(valve, m.steel, 239, 350, z, 8, 13, 'x');
    for (let i = 0; i < 7; i++) ring(valve, m.dark, 203 + 2 * i, 350, z, 10.15, 9.5, 0.9, 'x', 20);
    cyl(valve, m.chrome, 246, 350, z, 3.8, 5, 'x', 16);
    // External central-valve actuator with stepped socket and two mounting lugs
    const actuator = unit('vanosMotors');
    ring(part('vanosSeals'), m.rubber, 244, 350, z, 23, 10, 3.8, 'x');
    cyl(actuator, m.dark, 251, 350, z, 20, 10, 'x');
    cyl(actuator, m.black, 258, 350, z, 17.5, 7, 'x');
    cyl(actuator, m.dark, 262, 350, z, 11, 2, 'x');
    box(actuator, m.black, 253, 370, z + side * 7, 16, 19, 15, 2);
    box(actuator, m.void, 253, 380, z + side * 7, 11, 2, 10, 1);
    socket('vanos' + side, actuator, 253, 380, z + side * 7, -pi / 2);
    for (let u of [-1, 1]) {
      rib(actuator, m.steel, 248, [350 + u * 12, z - u * 6], [350 + u * 23, z - u * 14], 6, 13, 2);
      screw(part('vanosBolts'), [251, 350 + u * 23, z - u * 14], [1, 0, 0], 6, 18);
    }
  }
  ring(chain, m.steel, 222, 0, 0, 17.4, 13.2, 8, 'x');
  for (let [g, y, z, r, n] of [
    [chain, 0, 0, 18.3, 15],
    [van, 350, 44, 37.2, 30],
    [van, 350, -44, 37.2, 30],
  ] as const) {
    circ(n, (a) => {
      box(g, m.steel, 222, y + r * c(a), z + r * s(a), 5.4, 4.4, 3.25, 0.5).rotation.x = a;
    });
  }
  // Link plate positions follow the length of one continuous loop.
  let path = [];
  function arc(y: number, z: number, r: number, a: number, b: number, n: number) {
    for (let i = 0; i <= n; i++) {
      let t = a + ((b - a) * i) / n;
      path.push(point(222, y + r * c(t), z + r * s(t)));
    }
  }
  arc(350, 44, 38, 0, 2.01, 12);
  path.push(point(222, 275, 51), point(222, 224, 31), point(222, 156, 20), point(222, 80, 18));
  arc(0, 0, 19, pi / 2, 1.5 * pi, 13);
  path.push(point(222, 80, -18), point(222, 156, -20), point(222, 224, -31), point(222, 275, -51));
  arc(350, -44, 38, -2.01, 0, 12);
  path.push(point(222, 388, 0));
  let curve = new T.CatmullRomCurve3(path, true);
  curve.arcLengthDivisions = 1200;
  const num = 2 * Math.round(curve.getLength() / 16);
  for (let i = 0; i < num; i++) {
    let p = curve.getPointAt(i / num),
      q = curve.getPointAt((i + 1) / num);
    let a = Math.atan2(q.z - p.z, q.y - p.y);
    cyl(chain, m.iron, p.x, p.y, p.z, 2.22, 10, 'x', 9);
    for (let sign of [-1, 1]) {
      box(
        chain,
        i % 2 ? m.dark : m.steel,
        p.x + sign * (i % 2 ? 5 : 3.75),
        (p.y + q.y) / 2,
        (p.z + q.z) / 2,
        1.4,
        10.8,
        5.4,
      ).rotation.x = a;
      cyl(chain, m.light, p.x + sign * 5.7, p.y, p.z, 1.47, 1.2, 'x', 8);
    }
  }
  for (const sign of [-1, 1]) {
    const rail = part(sign < 0 ? 'guide' : 'shoe');
    const pts: Point2[] = [
      [18, 25],
      [74, 24],
      [136, 25],
      [182, 29],
      [226, 38],
      [266, 54],
      [295, 66],
    ].map(([y, z]) => [y, z * sign]);
    const p: Point2[] = pts.map(([y, z]) => [y, z + sign * (sign < 0 ? 22 : 14)]);
    let body = shape(pts.concat(p.slice().reverse()));
    for (const i of sign === 1 ? [1] : [1, 4]) bore(body, pts[i][0], (pts[i][1] + p[i][1]) / 2, 5.1);
    if (sign < 0) {
      bore(body, 136, -36.5, 9);
      ring(rail, m.al, 222, 136, -36.5, 11, 9, 16, 'x', 22);
    }
    yz(rail, m.dark, 222, 12, body, 0.8);
    for (let i = 1; i < pts.length; i++) {
      rib(rail, m.chain, 222, pts[i - 1], pts[i], 16, 3);
      rib(rail, m.al, 229, pts[i - 1], pts[i], 2, 2);
      rib(rail, m.steel, 229, p[i - 1], p[i], 2, 2);
      if (sign < 0 && i !== 2 && i !== 3) {
        const a = pts[i - 1],
          b = pts[i],
          d = p[i - 1],
          e = p[i];
        const mid: Point2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (const x of [214.8, 229.2]) {
          rib(rail, m.dark, x, d, mid, 3, 3);
          rib(rail, m.dark, x, mid, e, 3, 3);
          rib(rail, m.dark, x, a, b, 3, 2);
          rib(rail, m.dark, x, d, e, 3, 2);
        }
      } else if (sign > 0) rib(rail, m.trimEdge, 216, pts[i - 1], pts[i], 3, 3);
    }
    for (let i of sign === 1 ? [1] : [1, 4]) {
      let y = pts[i][0],
        z = 0.5 * (pts[i][1] + p[i][1]);
      ring(rail, m.al, 218, y, z, 8.8, 5.1, 28, 'x', 26);
      ring(rail, m.black, 232, y, z, 9.8, 5.1, 1.3, 'x', 22);
      const pin = new T.Group();
      part(i === 4 ? 'railHeadPin' : 'railPins').add(pin);
      cyl(pin, m.chrome, 220, y, z, 4.9, 27, 'x', 24);
      cyl(pin, m.steel, 199, y, z, 3.8, 16, 'x', 20);
      for (let j = 0; j < 10; j++) ring(pin, m.light, 192 + 1.4 * j, y, z, 4.1, 3.6, 0.68, 'x', 14);
      ring(pin, m.steel, 235, y, z, 6.6, 3.4, 4, 'x', 24);
      cyl(pin, m.void, 236, y, z, 3.4, 2, 'x', 6);
      if (i === 4) ring(pin, m.light, 233, y, z, 8, 4.9, 1.4, 'x', 18);
    }
  }
  const slide = part('slide'),
    plunger = part('plunger');
  yz(
    slide,
    m.al,
    222,
    7,
    shape([
      [382, -31],
      [382, 31],
      [372, 20],
      [338, 7],
      [326, 11],
      [322, -9],
      [368, -13],
    ]),
    0.5,
  );
  box(slide, m.black, 222, 383, 0, 14, 4, 72, 1.5);
  bolt(slide, 227, 329, 0, 'x', 5);
  cyl(plunger, m.steel, 222, 245, 65, 6, 32, 'z');
  const sleeve = part('tensionSeal');
  ring(sleeve, m.rubber, 222, 245, 62, 9, 6.2, 11, 'z');
  for (const z of [57, 60, 65]) ring(sleeve, m.black, 222, 245, z, 9.5, 6.1, 1, 'z', 22);
  ring(plunger, m.light, 222, 245, 102, 12.5, 8, 1.5, 'z', 26);
  ring(plunger, m.steel, 222, 245, 75, 9.8, 8, 5, 'z', 24);
  cyl(plunger, m.al, 222, 245, 88, 9, 35, 'z');
  cyl(plunger, m.dark, 222, 245, 106, 11, 6, 'z', 6);
  for (let i = 0; i < 7; i++) ring(plunger, m.steel, 222, 245, 88 + i * 2, 9.8, 8.5, 1.1, 'z', 18);
}
