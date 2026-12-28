import type { CrankTools } from './index.ts';
export function balancers({ part, m, box, cyl, ring, screw, pi, shaft, group, half, gear }: CrankTools) {
  // Crank gear, opposite-rotating balance shafts, idler and roller bearings.
  const balance = part('balanceShafts');
  gear(group(shaft, 199, 0, 0), 62, 96, 7.8, 13.1);
  ring(shaft, m.dark, 203, 0, 0, 58, 55, 1, 'x', 64);
  ring(shaft, m.steel, 203, 0, 0, 31, 13, 1.1, 'x', 44);
  for (const z of [-88, 93]) {
    const b = group(balance, 0, 31, z);
    cyl(b, m.steel, 4, 0, 0, 8.5, 374, 'x', 24);
    for (const x of [-179, -99, 99, 179]) ring(b, m.chrome, x, 0, 0, 12, 8.5, 13, 'x', 24);
    for (const x of [-99, 99]) {
      ring(b, m.dark, x, 0, 0, 16.9, 14.4, 18, 'x', 32);
      for (let i = 0; i < 21; i++) {
        const a = (i * 2 * pi) / 21;
        cyl(b, m.chrome, x, 13.7 * Math.cos(a), 13.7 * Math.sin(a), 1.8, 16, 'x', 8);
      }
    }
    for (const [x, w] of [
      [0, 165],
      [-139, 48],
      [139, 48],
    ]) {
      half(b, m.steel, 1, 13.5, w, x);
      box(b, m.steel, x, 1, 0, w, 8, 25, 2.8);
    }
    const drive = group(part('balanceGears'), 0, 31, z);
    gear(group(drive, 199, 0, 0), 31, 48, 8, 8.5, 6);
    cyl(drive, m.steel, 197, 0, 0, 13, 24, 'x');
    ring(drive, m.light, 204, 0, 0, 28.5, 26.6, 2, 'x', 48);
    ring(drive, m.dark, 205, 0, 0, 14.4, 12.9, 6, 'x', 26);
    screw(part('balanceBolts'), [210, 31, z], [1, 0, 0], 9, 34);
    for (const x of [-165, -114, -82, 82, 114, 165]) {
      ring(b, m.chrome, x, 0, 0, 9.4, 8.3, 3, 'x', 24);
    }
  }
  const idler = group(part('idler'), 199, -31, 88);
  gear(idler, 31, 48, 8, 11);
  ring(idler, m.dark, 4.2, 0, 0, 27, 19, 1, 'x', 24);
  ring(idler, m.chrome, 4.4, 0, 0, 18, 10, 2, 'x', 24);
  cyl(idler, m.steel, -2, 0, 0, 11, 23, 'x');
  cyl(idler, m.steel, 16, 0, 0, 5.85, 17, 'x', 24);
  for (let i = 0; i < 7; i++) ring(idler, m.light, 15 + 1.5 * i, 0, 0, 6.2, 5.7, 0.6, 'x', 20);
  ring(part('idlerNut'), m.steel, 215, -31, 88, 10.6, 6.15, 10, 'x', 6);
  ring(part('idlerNut'), m.light, 210, -31, 88, 12.2, 6.15, 1.8, 'x', 24);
}
