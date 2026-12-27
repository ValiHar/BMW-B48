import type { CrankTools } from './index.ts';
export function oilPump({ part, m, box, cyl, ring, pipe, bolt, pi, group, gear }: CrankTools) {
  // Dedicated oil-pump chain and two sprockets. Curved pickup and strainer.
  const oil = part('pumpDrive'),
    ox = 208,
    height = 113,
    R = 22;
  gear(group(oil, ox, 0, 0), R, 18, 5, 13.3);
  gear(group(part('pumpWheel'), ox, -height, 0), R, 18, 5, 6, 6);
  bolt(part('pumpWheel'), ox + 5, -height, 0, 'x', 5.5);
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
  box(pump, m.al, -27, 0, 0, 50, 53, 75, 9);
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
      cyl(pump, m.al, foot, 41, 52 * d, 9, 10);
      pipe(
        pump,
        m.steel,
        [
          [foot, 40, 52 * d],
          [-50, 0, 35 * d],
          [-6, 0, 35 * d],
          [foot, 40, 52 * d],
        ],
        4.7,
      );
      bolt(pump, foot, 33, 52 * d, 'y', 5.8, -1);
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
  for (let i = -6; i <= 6; i++)
    box(pump, m.steel, -162 + i * 3.6, -35, 0, 1.4, 1.5, 2 * Math.sqrt(650 - i * i * 13));
}
