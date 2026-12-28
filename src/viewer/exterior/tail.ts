import type { Point, Shell } from './geometry.ts';
import { panelOn } from './panels.ts';
import { rearPoint } from './profile.ts';

// Stations follow the lamp corners, tailgate shut line and xLine valance
// in BMW's straight rear and three-quarter views P90465582 and P90465575.
export function tail(s: Shell) {
  const crown = 3625 + rearPoint(0, 460)[2];
  for (const sign of [-1, 1]) {
    const point = (x: number, y: number, lift: number) => rearPoint(sign * x, y, lift);

    const band = panelOn(s, point);

    // The reversing lamp lives just above the inner blade. Its black
    // surround runs inwards to form the ledge above the number plate.
    band('trim', 5, [
      [0, 970, 996],
      [265, 969, 995],
      [304, 953, 995],
      [405, 892, 996],
      [551, 891, 996],
      [675, 875, 1002],
      [688, 875, 1082],
      [735, 876, 1075],
      [803, 883, 1044],
      [835, 891, 1029],
      [864, 977, 1008],
      [871, 994, 1000],
    ]);
    band('alloy', 9, [
      [373, 967, 981],
      [403, 956, 981],
      [501, 955, 980],
      [511, 957, 979],
    ]);
    band('alloy', 9, [
      [692, 958, 996],
      [732, 959, 1005],
      [757, 959, 977],
    ]);
    // Bent red blade across the hatch and up the fixed corner lamp.
    band('red', 12, [
      [392, 950, 953],
      [428, 921, 954],
      [574, 922, 954],
      [677, 904, 954],
      [762, 905, 954],
      [789, 913, 951],
      [817, 961, 966],
    ]);
    band('red', 12, [
      [686, 1063, 1073],
      [724, 1043, 1066],
      [756, 1014, 1052],
      [771, 950, 1045],
      [792, 950, 1035],
      [817, 961, 1026],
      [835, 984, 1019],
      [855, 996, 1009],
    ]);
    // Two diagonal optics sweep over the return around the rear corner.
    for (const x of [815, 842]) {
      band('red', 10, [
        [x - 12, 899, 903],
        [x, 910, 946],
        [x + 13, 947, 982],
        [x + 17, 975, 978],
      ]);
    }

    const seam: Point[] = [
      [665, 1087],
      [680, 1014],
      [684, 954],
      [681, 876],
      [673, 801],
      [653, 721],
      [623, 656],
      [594, 615],
      [564, 602],
      [510, 600],
      [370, 600],
      [174, 600],
      [0, 600],
    ].map(([x, y]) => point(x, y, 15));
    s.tube('seam', seam, 3.8);
    band('seam', 5, [
      [0, 763, 768],
      [512, 763, 768],
      [640, 765, 770],
      [806, 773, 778],
      [866, 803, 805],
    ]);

    // Dark valance with a raised shoulder each side. The reflectors sit
    // at its upper edge, above the pressed metal lower protection.
    // The crown of the bumper at Y=460 defines the 933 mm rear
    // overhang, tapering into the side returns and the skid plate.
    const bumper = panelOn(s, (x, y, lift) => {
      const fade = Math.max(0, 1 - (x / 710) ** 4) * Math.max(0, 1 - ((y - 460) / 50) ** 2) ** 2;
      return point(x, y, lift + (crown - lift) * fade);
    });
    bumper('trim', 5, [
      [0, 285, 510],
      [493, 285, 510],
      [597, 285, 510],
      [620, 285, 505],
      [705, 285, 424],
      [785, 285, 431],
      [800, 288, 557],
      [812, 293, 580],
      [832, 302, 572],
      [848, 316, 522],
      [870, 330, 366],
    ]);
    band('red', 9, [
      [307, 511, 514],
      [325, 511, 529],
      [578, 511, 529],
      [616, 508, 511],
    ]);
    band('alloy', 10, [
      [0, 296, 404],
      [469, 296, 404],
      [504, 296, 392],
      [542, 296, 353],
      [596, 296, 299],
    ]);
    for (const x of [0, 381]) {
      band('bright', 13, [
        [x, 344, 373],
        [x + 120, 344, 373],
        [x + 145, 336, 366],
        [x + 174, 323, 326],
      ]);
    }
    band('bright', 12, [
      [609, 359, 364],
      [709, 358, 399],
      [783, 360, 411],
      [807, 382, 422],
      [818, 412, 551],
      [828, 432, 564],
      [834, 452, 530],
    ]);
  }

  // Unlettered medallion and recessed registration panel.
  const circle = Array.from({ length: 28 }, (_, i) => {
    const a = (i * Math.PI) / 14;
    return rearPoint(38 * Math.cos(a), 1041 + 38 * Math.sin(a), 10);
  });
  s.face('trim', circle);
  s.tube('bright', circle, 4, true);
  s.grid('seam', 18, 5, (u, v) => rearPoint((u - 0.5) * 552, 818 + 125 * v, 4));
  s.grid('alloy', 18, 5, (u, v) => rearPoint((u - 0.5) * 518, 827 + 107 * v, 9));
}
