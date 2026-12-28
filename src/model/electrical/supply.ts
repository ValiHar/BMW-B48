import type { ModelTools } from '../model.ts';

// 12_3493, Z67. The seven keyed receptacles follow the stepped top face of
// 12637952991. The vehicle-side installation and wiring are schematic.
export function supply({ part, box, cyl, ring, poly, slot, shelf, pipe, m }: ModelTools) {
  const unit = part('pdm'),
    lid = part('pdmLid'),
    lead = part('pdmLead');
  const outline = (lip: number) =>
    poly(
      [
        [428 - lip, -104 - lip],
        [480 + lip, -104 - lip],
        [480 + lip, 104 + lip],
        [444 - lip, 104 + lip],
        [444 - lip, -21],
        [428 - lip, -33],
      ],
      3,
    );
  shelf(unit, m.black, outline(0), 233, 70, 1.8);
  shelf(unit, m.trimEdge, outline(2), 261, 5, 0.6);
  shelf(unit, m.dark, outline(1), 267, 1, 0.25);
  for (const z of [-96, -57, -16, 24, 63, 97]) {
    box(unit, m.trim, 481.1, 247, z, 3.8, 24, 6, 1);
    box(unit, m.trimEdge, 481, 285, z, 3, 33, 5, 0.9);
  }
  // Two small rear sockets, four wide ones and a transverse blade terminal.
  for (const [x, z, width, depth, contacts] of [
    [438, -83, 14, 30, 4],
    [438, -46, 14, 30, 4],
    [465, -83, 20, 37, 12],
    [465, -40, 15, 34, 4],
    [465, 4, 20, 37, 12],
    [465, 47, 20, 37, 12],
    [461, 87, 29, 20, 1],
  ]) {
    const a = width / 2,
      b = depth / 2;
    const lip = poly(
      [
        [x - a, z - b],
        [x + a, z - b],
        [x + a, z + b],
        [x - a, z + b],
      ],
      6,
    );
    slot(lip, x, z, width - 3, depth - 3, 5);
    shelf(unit, m.trim, lip, 303, 26, 0.35);
    box(unit, m.void, x, 304, z, width - 3, 2, depth - 3, 1);
    const rows = contacts > 6 ? 2 : 1,
      cols = contacts / rows;
    for (let i = 0; i < contacts; i++) {
      const u = x + (Math.floor(i / cols) - (rows - 1) / 2) * 5;
      const v = z + ((i % cols) - (cols - 1) / 2) * 4.3;
      box(unit, m.light, u, 312, v, contacts === 1 ? 15 : 1.35, 15, 1.4, 0.15);
    }
    box(unit, m.black, x + a + 0.6, 323, z, 2, 5, 4, 0.4);
  }
  // Clip-on shroud, open underneath and slotted at the cable exit.
  shelf(lid, m.black, outline(5), 340, 3, 0.6);
  for (const z of [-91, -58, -25, 8, 41, 74]) box(lid, m.trimEdge, 462, 344, z, 37, 3, 4, 0.8);
  for (const z of [-108, 108]) box(lid, m.black, z < 0 ? 454 : 462, 322, z, z < 0 ? 60 : 43, 38, 3, 1);
  box(lid, m.black, 484, 322, -16, 3, 38, 180, 0.8);
  box(lid, m.black, 424, 322, -69, 3, 38, 77, 0.8);
  box(lid, m.black, 440, 322, 42, 3, 38, 129, 0.8);
  for (const z of [-65, 40]) {
    box(lid, m.dark, 486, 311, z, 5, 16, 11, 1);
    box(lid, m.black, 489, 305, z, 3, 6, 14, 0.8);
  }
  box(lead, m.dark, 461, 332, 87, 34, 9, 24, 2);
  box(lead, m.black, 481, 333, 87, 16, 11, 15, 1);
  pipe(
    lead,
    m.rubber,
    [
      [486, 333, 87],
      [508, 330, 87],
      [507, 292, 98],
      [474, 276, 127],
      [418, 287, 145],
      [388, 306, 139],
    ],
    5.2,
  );
  for (const x of [488, 491, 494]) ring(lead, m.black, x, 333, 87, 7, 5, 1.8, 'x', 18);
  ring(lead, m.copper, 379, 310, 139, 10, 4.2, 3, 'z', 24);
  cyl(lead, m.steel, 390, 306, 139, 5.9, 13, 'x', 16);

  // Cable outlet guards on the DME, 12_2902 positions 05 and 06.
  for (const [id, z] of [
    ['ignitionLid', -48],
    ['sensorLid', 16],
  ] as const) {
    const cap = part(id);
    box(cap, m.black, 350, 330, z, 46, 3, 31, 1);
    for (const sign of [-1, 1]) {
      box(cap, m.trim, 350 + 21 * sign, 346, z, 4, 33, 30, 1);
      box(cap, m.dark, 350 + 23 * sign, 348, z, 2, 10, 9, 0.5);
      box(cap, m.black, 350 + 15 * sign, 362, z, 15, 3, 30, 0.6);
    }
    for (const dz of [-9, 0, 9]) box(cap, m.trimEdge, 328, 345, z + dz, 3, 25, 2, 0.4);
  }
}
