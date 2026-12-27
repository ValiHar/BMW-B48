import type { HeadTools } from './index.ts';
// 11_9049. The hose ends meet the molded cylinder-head outlet and the
// clean-air elbow. Bend radii and the route under the trim are estimates.
export function ventilation({ part, m, pipe, ring, cyl, box, screw }: HeadTools) {
  const vent = part('breather');
  const seals = part('ventSeals');
  const small = part('scavenge');
  pipe(
    vent,
    m.rubber,
    [
      [97, 398, -49],
      [78, 398, -49],
      [57, 401, -65],
      [42, 397, -87],
      [25, 390, -114],
      [-34, 387, -128],
      [-75, 376, -134],
      [-102, 371, -139],
      [-130, 359, -149],
      [-144, 350, -159],
    ],
    9,
  );
  for (const x of [77, 82, 89, 95]) ring(vent, m.black, x, 398, -49, 11.3, 8.5, 2.7, 'x', 22);
  ring(seals, m.rubber, 97, 398, -49, 10.4, 8.1, 2.4, 'x', 24);
  for (const d of [-1, 1]) box(vent, m.dark, 87, 398 + d * 10, -49, 15, 3, 7, 1);
  // Molded three-way junction, clip and elbow spigot.
  cyl(vent, m.black, -146, 350, -158, 14, 34, 'z');
  cyl(vent, m.dark, -146, 350, -143, 15.2, 5, 'z');
  ring(vent, m.steel, -146, 350, -165, 15, 13, 3, 'z', 24);
  ring(seals, m.rubber, -146, 350, -173, 14.4, 12, 2.2, 'z', 24);
  box(vent, m.black, -145, 335, -149, 17, 24, 14, 4);
  pipe(
    small,
    m.black,
    [
      [-146, 330, -149],
      [-154, 326, -148],
      [-173, 326, -143],
      [-183, 338, -142],
      [-194, 364, -149],
      [-216, 378, -163],
      [-236, 372, -170],
    ],
    4,
  );
  cyl(small, m.dark, -236, 371, -170, 7, 10, 'y', 18);
  box(small, m.black, -227, 376, -169, 20, 6, 12, 3);
  screw(small, [-219, 379, -169], [0, 1, 0], 5, 13);
  for (const x of [-10, -17, -24]) ring(vent, m.black, x, 388, -126, 10.4, 8.8, 2, 'x', 20);
}
