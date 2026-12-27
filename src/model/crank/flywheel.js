export function flywheel({ T, part, m, box, cyl, ring, bolt, pi, group, cheek, gear }) {
  // Twin mass flywheel: starter ring, splined hub and six damper sectors.
  const wheel = part('flywheel');
  gear(group(wheel, 258, 0, 0), 145, 132, 11, 130);
  for (const [x, r, ri, d, mat] of [
    [266, 135, 17, 27, m.steel],
    [281, 141, 125, 32, m.iron],
    [301, 139, 133, 29, m.steel],
    [287, 128, 73, 14, m.dark],
    [293, 86, 75, 18, m.steel],
    [287, 71, 16, 16, m.al],
    [297, 62, 15, 8, m.steel],
    [302, 27, 15, 7, m.dark],
    [310, 138, 133, 19, m.al],
  ]) {
    ring(wheel, mat, x, 0, 0, r, ri, d, 'x', 72);
  }
  for (let i = 0; i < 32; i++) {
    const tooth = group(wheel, 281, 0, 0, (i * pi) / 16);
    box(tooth, m.al, 0, 15, 0, 48, 3, 1.5);
  }
  for (let i = 0; i < 8; i++) {
    const w = group(wheel, 0, 0, 0, (i * pi) / 4);
    cyl(w, m.dark, 301, 36, 0, 12, 1, 'x');
    ring(w, m.chrome, 301.7, 36, 0, 12, 10, 1.3, 'x', 24);
    bolt(w, 304, 36, 0, 'x', 8);
    cyl(w, m.dark, 301, 51, 18, 3.8, 1, 'x', 12);
  }
  for (let i = 0; i < 6; i++) {
    const w = group(wheel, 0, 0, 0, (i * pi) / 3);
    const sector = new T.Shape();
    sector.absarc(0, 0, 127, -0.45, 0.45, false);
    sector.absarc(0, 0, 90, 0.45, -0.45, true);
    sector.closePath();
    cheek(w, m.iron, sector, 305, 21, 1);
    for (const s of [-1, 1]) {
      const tab = group(w, 314, 0, 0, s * 0.24);
      box(tab, m.steel, 0, 0, -109, 6, 29, 12, 2);
      for (const d of [-1, 1]) cyl(tab, m.dark, 4, 8 * d, -109, 3.6, 2, 'x', 10);
      cyl(w, m.light, 316, s * 13, -117, 2.4, 1.4, 'x', 10);
    }
  }
}
