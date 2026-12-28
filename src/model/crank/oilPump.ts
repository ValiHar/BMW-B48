import type { CrankTools } from './index.ts';
export function oilPump({
  part,
  m,
  box,
  cyl,
  ring,
  pipe,
  bolt,
  screw,
  pi,
  group,
  gear,
  T,
  cheek,
}: CrankTools) {
  // Dedicated oil-pump chain and two sprockets. Curved pickup and strainer.
  const oil = part('pumpDrive'),
    ox = 208,
    height = 113,
    R = 22;
  gear(group(oil, ox, 0, 0), R, 18, 5, 13.3);
  gear(group(part('pumpWheel'), ox, -height, 0), R, 18, 5, 6, 6);
  ring(part('pumpWheel'), m.light, ox + 3, -height, 0, 9, 4.2, 2, 'x', 32);
  screw(part('wheelScrew'), [ox + 4, -height, 0], [1, 0, 0], 8, 35, 1.25);
  const L = 2 * (height + pi * R);
  function pin(t: number) {
    if (t < height) return [-t, R];
    t -= height;
    if (t < pi * R) return [-height - R * Math.sin(t / R), R * Math.cos(t / R)];
    t -= pi * R;
    if (t < height) return [t - height, -R];
    t -= height;
    return [R * Math.sin(t / R), -R * Math.cos(t / R)];
  }
  for (let i = 0; i < 48; i++) {
    const [y, z] = pin((i * L) / 48),
      [v, u] = pin(((i + 1) * L) / 48);
    cyl(oil, m.dark, ox, y, z, 2.1, 8.5, 'x', 10);
    cyl(oil, m.light, ox, y, z, 1.3, 9, 'x', 8);
    for (const s of [-1, 1])
      box(
        oil,
        i % 2 ? m.chain : m.steel,
        ox + s * (3 + (i % 2) * 0.7),
        (y + v) / 2,
        (z + u) / 2,
        0.85,
        9,
        4.2,
      ).rotation.x = Math.atan2(u - z, v - y);
  }
  const pump = group(part('pumpBody'), ox - 10, -height, 0);
  cyl(pump, m.steel, 1, 0, 0, 6, 17, 'x');
  // 11_9064. The pump housing follows the central shaft with flared
  // mounting pads. The two triangular frame sides are open cast webs.
  const housing = new T.Shape();
  housing.moveTo(-26, 12);
  for (const [x, y] of [
    [-36, 15],
    [-38, 24],
    [-30, 27],
    [-7, 26],
    [4, 32],
    [17, 28],
    [35, 27],
    [39, 17],
    [34, 9],
    [39, -16],
    [38, -25],
    [26, -26],
    [14, -22],
    [0, -27],
    [-16, -24],
    [-36, -26],
    [-39, -17],
    [-31, -8],
    [-26, 12],
  ])
    housing.lineTo(x, y);
  housing.closePath();
  cheek(pump, m.cast, housing, -28, 43, 0.9);
  cheek(pump, m.al, housing, -5, 4, 0.5);
  for (const sign of [-1, 1]) {
    const web = group(pump, 0, 0, sign * 34);
    const frame = new T.Shape();
    frame.moveTo(-105, 42);
    frame.lineTo(-98, 34);
    frame.lineTo(-57, -6);
    frame.lineTo(-17, -12);
    frame.lineTo(-9, 41);
    frame.lineTo(-27, 44);
    frame.lineTo(-75, 40);
    frame.closePath();
    const cut = new T.Path();
    cut.moveTo(-86, 36);
    cut.lineTo(-57, 6);
    cut.lineTo(-48, 13);
    cut.lineTo(-49, 34);
    cut.closePath();
    frame.holes.push(cut);
    const panel = new T.ExtrudeGeometry(frame, {
      depth: 4,
      bevelEnabled: true,
      bevelSize: 0.6,
      bevelThickness: 0.6,
      bevelSegments: 1,
    });
    panel.translate(0, 0, -2);
    web.add(new T.Mesh(panel, m.cast));
    for (const x of [-52, -38, -25]) box(web, m.cast, x, 30, 0, 3, 26, 11, 0.7);
    box(web, m.cast, -58, 40, 0, 87, 5, 10, 0.5);
  }
  for (const x of [-101, -11]) box(pump, m.cast, x, 40, 0, 8, 5, 98, 0.6);
  cyl(pump, m.steel, -4, 0, 0, 24, 8, 'x');
  ring(pump, m.light, 0, 0, 0, 13, 6, 5, 'x');
  for (let i = 0; i < 8; i++) {
    const a = (pi * i) / 4;
    box(pump, m.al, 0, 18 * Math.cos(a), 18 * Math.sin(a), 5, 14, 3, 1).rotation.x = a;
  }
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      cyl(pump, m.al, -21, s * 20, d * 32, 7, 43, 'x', 18);
      bolt(pump, 2, s * 20, d * 32, 'x', 4.5);
      const foot = s < 0 ? -101 : -11;
      ring(pump, m.cast, foot, 41, 52 * d, 9, 4.25, 10);
      ring(pump, m.milled, foot, 46, 52 * d, 8.7, 4.25, 1);
      const x = ox - 10 + foot;
      screw(part('pumpMounts'), [x, -height + 36, 52 * d], [0, -1, 0], 8, 35);
      if (d === s) {
        ring(part('oilDowels'), m.steel, x, -height + 49, 52 * d, 5.25, 4.3, 9, 'y', 22);
      }
    }
  pipe(
    pump,
    m.dark,
    [
      [-53, -3, 15],
      [-85, -4, 15],
      [-110, -8, 8],
      [-142, -13, 0],
      [-162, -26, 0],
    ],
    10,
  );
  cyl(pump, m.steel, -162, -28, 0, 14, 12, 'y', 32, 31);
  ring(pump, m.al, -162, -34, 0, 33, 26, 4);
  cyl(pump, m.dark, -162, -34, 0, 26, 2);
  for (let i = -5; i <= 5; i++)
    box(pump, m.dark, -162, -35.7, i * 4, 2 * Math.sqrt(650 - i * i * 16), 0.75, 0.95);
  for (let i = -6; i <= 6; i++)
    box(pump, m.steel, -162 + i * 3.6, -35, 0, 1.4, 1.5, 2 * Math.sqrt(650 - i * i * 13));
}
