import type { InductionTools } from './index.ts';
// 13_2527. The purge circuit is separate from the oil separator on the
// cylinder head. The line to the tank ends at the edge of the engine.
export function evaporation({ m, part, pipe, box, bolt, shaft, ring, plug }: InductionTools) {
  const valve = part('purgeValve');
  const lines = part('purgeHoses'),
    jet = part('jetPump');
  shaft(valve, m.black, -123, 251, 242, 48, 13);
  for (const x of [-145, -136, -105, -96]) ring(valve, m.dark, x, 251, 242, 14, 10, 3, 'x');
  box(valve, m.black, -122, 265, 239, 22, 17, 26, 3);
  plug('purge', valve, -122, 266, 259, 16);
  // Resonator and clipped quick couplings.
  pipe(
    lines,
    m.rubber,
    [
      [-146, 251, 242],
      [-168, 251, 242],
      [-201, 255, 235],
      [-226, 275, 225],
      [-235, 302, 210],
      [-260, 318, 206],
    ],
    5.8,
  );
  shaft(lines, m.dark, -185, 253, 239, 30, 10);
  pipe(
    lines,
    m.black,
    [
      [-99, 251, 242],
      [-89, 251, 242],
      [-78, 251, 231],
      [-64, 242, 215],
    ],
    5,
  );
  pipe(
    lines,
    m.rubber,
    [
      [-121, 249, 242],
      [-117, 232, 256],
      [-94, 198, 254],
      [-29, 187, 260],
      [3, 217, 247],
    ],
    4.8,
  );
  for (const x of [-156, -163, -206])
    ring(lines, m.dark, x, x === -206 ? 257 : 251, x === -206 ? 234 : 242, 8, 4.7, 5, 'x');
  shaft(jet, m.dark, 108, 236, 266, 54, 8.5, 6);
  for (const x of [83, 97, 131]) ring(jet, m.steel, x, 236, 266, 9, 7, 3, 'x');
  pipe(
    jet,
    m.black,
    [
      [71, 217, 247],
      [81, 217, 247],
      [89, 233, 260],
      [93, 236, 266],
    ],
    5,
  );
  pipe(
    jet,
    m.rubber,
    [
      [135, 236, 266],
      [159, 236, 266],
      [181, 232, 254],
      [186, 229, 224],
    ],
    5,
  );
  pipe(
    jet,
    m.black,
    [
      [112, 236, 266],
      [112, 267, 257],
      [42, 281, 246],
      [-89, 285, 234],
      [-123, 260, 242],
    ],
    4,
  );
  box(jet, m.dark, 159, 236, 258, 8, 12, 26, 3);
  bolt(jet, 159, 236, 271, 'z', 4);
}
