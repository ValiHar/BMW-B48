import type { HeadTools } from './index.ts';
export function ignition({
  part,
  m,
  box,
  ring,
  bolt,
  socket,
  pi,
  X,
  cover,
  seal,
  local,
  disk,
  band,
}: HeadTools) {
  // Coil-on-plug assemblies. Keep the wells on the cover when exploded.
  for (const x of X) {
    const well = local(cover, x, 393, 0);
    band(well, m.black, -30, 16.2, 13.9, 62, 28);
    band(well, m.dark, 1.4, 21.5, 16.1, 5.4, 32);
    band(well, m.rubber, 4.8, 18, 14.4, 2.8, 28);
    band(local(seal, x, 330, 0), m.rubber, 0, 18, 14.4, 3);
    if (x < 100) box(seal, m.rubber, x + 45.5, 330, 0, 58, 3, 4, 1);
    const plug = local(part('plugs'), x, 0, 0);
    disk(plug, m.chrome, 230.5, 1.65, 5, 10);
    box(plug, m.steel, -4, 231, 0, 1.45, 7, 2.4);
    box(plug, m.steel, -2.1, 227.8, 0, 5.1, 1.5, 2.4);
    disk(plug, m.light, 233, 4, 5, 16, 2);
    disk(plug, m.steel, 243.5, 5.6, 20, 18);
    for (let i = 0; i < 10; i++) disk(plug, m.chrome, 235 + i * 1.72, 6.35, 0.8, 16);
    disk(plug, m.copper, 253, 9, 1.7);
    disk(plug, m.chrome, 256.2, 8.65, 4.8);
    disk(plug, m.steel, 262, 9.15, 8, 6);
    disk(plug, m.light, 275.8, 5.65, 20, 16);
    for (let i = 0; i < 5; i++) disk(plug, m.light, 272 + 2.6 * i, 6.75, 1.5, 16);
    disk(plug, m.white, 269, 5.7, 7);
    disk(plug, m.chrome, 287, 3.8, 7);
    const coil = local(part('coils'), x, 0, 0);
    band(coil, m.rubber, 290, 9.3, 4, 9, 24);
    for (let i = 0; i < 4; i++) band(coil, m.black, 380 + 3 * i, 13.7, 11, 1.8);

    disk(coil, m.rubber, 314, 8.6, 42, 18);
    disk(coil, m.black, 357.5, 11.45, 45.5, 24);
    disk(coil, m.steel, 379, 11.95, 2, 20);
    disk(coil, m.black, 390.5, 13, 20, 24);
    disk(coil, m.rubber, 399.8, 18.7, 2.5, 26);
    box(coil, m.black, 0, 406.5, 0, 36, 20, 36, 5);
    box(coil, m.dark, 0, 416.1, 0, 32.5, 3.7, 30.5, 1.7);
    const lead = local(coil, 0, 0, 0);
    if (x > 95) lead.rotation.y = pi;
    box(lead, m.black, 0, 410, -27, 24, 12, 25, 1.7);
    box(lead, m.dark, 0, 411, -38, 26, 13, 10, 1.3);
    box(lead, m.void, 0, 411, -43, 20, 8, 0.75);
    socket('coil' + x, lead, 0, 411, -43, 0, pi);
    for (const k of [-6, 0, 6]) box(lead, m.brass, k, 411, -43.1, 1.6, 2, 3.6);
    box(lead, m.rubber, 0, 417, -25, 11, 4, 18, 1.2);
    box(coil, m.black, 19, 405, 1, 22, 6, 15, 1.75);
    for (let line = 0; line < 3; line++) box(coil, m.steel, -3, 418, 4 * line - 4, 10 + line * 3, 0.3, 1);
    ring(coil, m.al, 25.5, 409, 1, 6, 3, 3);
    bolt(coil, 25.5, 410.2, 1, 'y', 4.5, 1);
  }
}
