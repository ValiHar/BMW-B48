import type { Finish, Point, Shell } from './geometry.ts';
import { panelOn } from './panels.ts';
import { frontPoint } from './profile.ts';

type XY = [number, number];

// The grille, lighting and lower intakes follow the xLine front elevation
// in BMW's U11 press photos P90465581 and P90465574. Dimensions in mm.
export function front(s: Shell) {
  for (const sign of [-1, 1]) {
    const point = (x: number, y: number, lift: number) => frontPoint(sign * x, y, lift);

    const panel = panelOn(s, point);

    function strip(finish: Finish, lift: number, radius: number, path: XY[]) {
      const curve: Point[] = [];
      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i - 1],
          dx = path[i][0] - x,
          dy = path[i][1] - y;
        const count = Math.ceil(Math.hypot(dx, dy) / 24);
        for (let j = 0; j < count; j++) curve.push(point(x + (dx * j) / count, y + (dy * j) / count, lift));
      }
      curve.push(point(...path[path.length - 1], lift));
      s.tube(finish, curve, radius);
    }

    // Each half has five vertical blades with a narrow polished leading
    // edge. The two surrounds meet over the wide central divider.
    panel('alloy', 5, [
      [0, 635, 839],
      [18, 635, 841],
      [40, 588, 850],
      [57, 561, 858],
      [75, 554, 863],
      [150, 554, 868],
      [308, 557, 869],
      [365, 563, 867],
      [392, 580, 861],
      [418, 610, 848],
      [448, 661, 825],
      [458, 696, 806],
    ]);
    panel('trim', 9, [
      [27, 657, 793],
      [35, 626, 822],
      [51, 602, 834],
      [73, 587, 841],
      [144, 583, 850],
      [301, 587, 851],
      [352, 593, 848],
      [381, 608, 840],
      [413, 649, 823],
      [432, 686, 798],
    ]);
    strip('bright', 11, 4, [
      [0, 839],
      [26, 840],
      [60, 856],
      [111, 863],
      [304, 866],
      [365, 863],
      [393, 856],
      [419, 843],
      [447, 820],
      [456, 806],
      [452, 684],
      [431, 638],
      [394, 584],
      [370, 568],
      [349, 562],
      [79, 557],
      [58, 564],
      [40, 591],
      [19, 635],
      [0, 635],
    ]);
    for (let i = 0; i < 5; i++) {
      const centre = 103 + i * 72;
      const bottom = i === 4 ? 616 : 592,
        top = i === 4 ? 834 : 845;
      // Faceted front with a slight lean towards the outer shoulders.
      s.grid('alloy', 4, 7, (u, v) => {
        const x = centre + (i - 1) * 4 * v + (u - 0.5) * (13 + 9 * Math.sin(v * Math.PI));
        return point(x, bottom + (top - bottom) * v, 12 + 7 * (1 - Math.abs(2 * u - 1)));
      });
      strip('bright', 18, 2.4, [
        [centre, bottom + 16],
        [centre + (i - 1) * 4, top - 5],
      ]);
    }

    // Shallow, upswept lenses with two separate projector chambers and
    // the open-bottom angular running lights of the petrol X1.
    panel('trim', 6, [
      [490, 812, 820],
      [541, 757, 833],
      [562, 750, 838],
      [694, 757, 874],
      [773, 766, 913],
      [800, 770, 910],
      [837, 774, 874],
      [855, 789, 850],
    ]);
    panel('glass', 10, [
      [509, 816, 819],
      [559, 760, 832],
      [690, 767, 866],
      [770, 775, 902],
      [801, 780, 896],
      [840, 792, 850],
    ]);
    strip('seam', 10, 3.8, [
      [490, 816],
      [544, 755],
      [562, 750],
      [696, 756],
      [830, 771],
      [855, 789],
    ]);
    for (const [x, y] of [
      [596, 793],
      [726, 813],
    ]) {
      const shape: XY[] = Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8;
        return [x + 35 * Math.cos(a), y + 22 * Math.sin(a)];
      });
      s.face(
        'rubber',
        shape.map(([u, v]) => point(u, v, 13)),
      );
      s.tube(
        'alloy',
        shape.map(([u, v]) => point(u, v, 14)),
        2.8,
        true,
      );
    }
    strip('light', 15, 7, [
      [516, 820],
      [619, 846],
      [631, 846],
      [651, 825],
      [651, 811],
      [638, 766],
    ]);
    strip('light', 15, 7, [
      [652, 848],
      [743, 876],
      [753, 875],
      [774, 853],
      [775, 841],
      [762, 772],
    ]);

    // Central air intake and the dark return underneath each air curtain.
    panel('trim', 5, [
      [0, 255, 488],
      [458, 258, 488],
      [546, 230, 478],
      [595, 230, 456],
      [730, 233, 381],
      [796, 238, 394],
      [834, 242, 431],
      [857, 263, 472],
    ]);
    panel('rubber', 9, [
      [0, 283, 449],
      [463, 285, 449],
      [478, 379, 446],
    ]);
    for (const y of [327, 386, 437])
      strip('trim', 14, 5, [
        [0, y],
        [260, y],
        [465, y + 2],
      ]);
    for (const x of [70, 215, 361])
      strip('trim', 12, 3, [
        [x, 292],
        [x + 5, 446],
      ]);
    panel('alloy', 10, [
      [0, 221, 273],
      [414, 221, 273],
      [507, 223, 295],
      [559, 226, 228],
    ]);
    panel('rubber', 9, [
      [788, 374, 552],
      [811, 354, 586],
      [858, 366, 625],
      [869, 459, 596],
    ]);
    panel('alloy', 13, [
      [553, 292, 294],
      [598, 293, 331],
      [757, 314, 355],
      [797, 331, 377],
      [842, 375, 401],
    ]);
    strip('bright', 15, 4, [
      [561, 291],
      [766, 312],
      [796, 322],
      [842, 370],
      [846, 392],
      [846, 529],
    ]);
    strip('seam', 10, 4, [
      [568, 276],
      [485, 354],
      [480, 462],
    ]);
  }
  // The unlettered plate holder stands proud of the intake slats. Turn
  // the four edges back to the bumper so the mount also reads in profile.
  for (const sign of [-1, 1]) {
    s.grid('trim', 16, 1, (u, v) => frontPoint(530 * u - 265, 455.5 + sign * 63.5, 21 * v));
    s.grid('trim', 4, 1, (u, v) => frontPoint(sign * 265, 392 + 127 * u, 21 * v));
  }
  s.grid('trim', 16, 4, (u, v) => frontPoint(530 * u - 265, 392 + 127 * v, 21));
  s.grid('alloy', 16, 3, (u, v) => frontPoint(511 * u - 255.5, 403 + 104 * v, 24));
  const rim: Point[] = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return frontPoint(39 * Math.cos(a), 898 + 24 * Math.sin(a), 11);
  });
  s.face('trim', rim);
  s.tube('bright', rim, 4, true);
}
