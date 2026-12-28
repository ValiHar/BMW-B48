import type { AccessoryTools } from './index.ts';
// Engine-side connections from 17_1821 and 17_1823. Vehicle-side
// hardware has a separate view so the cooling pack does not hide the motor.
export function coolantCircuit({ part, m, box, cyl, pipe, ring, bolt, socket }: AccessoryTools) {
  const pump = part('auxPump'),
    bracket = part('auxBracket');
  cyl(pump, m.black, 62, 69, 235, 26, 63, 'x');
  for (const x of [37, 45, 68, 85]) ring(pump, m.dark, x, 69, 235, 27, 24, 3, 'x');
  cyl(pump, m.dark, 28, 69, 235, 24, 12, 'x');
  box(pump, m.black, 75, 79, 259, 27, 21, 16, 3);
  socket('auxPump', pump, 75, 79, 267);
  box(bracket, m.black, 99, 69, 234, 8, 66, 74, 7);
  ring(bracket, m.steel, 89, 69, 235, 30, 27, 11, 'x');
  for (const side of [-1, 1]) {
    box(bracket, m.dark, 102, 69 + 27 * side, 208, 14, 14, 46, 3);
    bolt(bracket, 111, 69 + 27 * side, 221, 'x', 5);
  }
  const valve = part('coolantValve');
  cyl(valve, m.dark, 153, 100, 242, 14, 53, 'y');
  cyl(valve, m.black, 153, 116, 242, 20, 29, 'y');
  cyl(valve, m.dark, 153, 89, 242, 11, 45, 'x');
  box(valve, m.black, 150, 119, 259, 22, 16, 17, 3);
  socket('coolantValve', valve, 150, 119, 267.5);
  ring(valve, m.steel, 153, 128, 242, 20, 14, 4);
  // Flexible sections with visible collars on the motor and valve stubs.
  const hose = part('auxHose');
  pipe(
    hose,
    m.rubber,
    [
      [138, 89, 242],
      [123, 89, 242],
      [114, 62, 262],
      [85, 36, 274],
      [2, 20, 250],
      [-20, 24, 230],
      [-30, 24, 180],
      [-32, 30, 144],
      [-32, 48, 144],
    ],
    9,
  );
  pipe(
    hose,
    m.rubber,
    [
      [184, 116, 328],
      [159, 116, 328],
      [128, 107, 305],
      [92, 107, 302],
      [58, 115, 323],
      [16, 121, 312],
      [-27, 126, 287],
      [-65, 132, 288],
      [-105, 130, 259],
      [-144, 121, 242],
      [-157, 101, 193],
      [-147, 92, 145],
      [-147, 92, 124],
    ],
    9,
  );
  pipe(
    hose,
    m.rubber,
    [
      [170, 89, 242],
      [187, 89, 242],
      [191, 109, 221],
      [177, 123, 196],
      [153, 123, 176],
      [141, 123, 149],
    ],
    8,
  );
  for (const x of [182, 170]) ring(hose, m.dark, x, 116, 328, 12, 8, 6, 'x');
  ring(hose, m.dark, -147, 92, 133, 13, 8, 12, 'z');
  pipe(
    hose,
    m.rubber,
    [
      [210, 116, 292],
      [210, 116, 265],
      [227, 145, 247],
      [245, 192, 226],
    ],
    9,
  );
  ring(hose, m.trim, 210, 116, 287, 12, 8, 10, 'z');
  for (const x of [133, 173]) ring(hose, m.steel, x, 89, 242, 12, 8, 5, 'x');
  for (const y of [36, 44]) ring(hose, m.dark, -32, y, 144, 12, 8, 6);
  const bleed = part('headHose');
  pipe(
    bleed,
    m.rubber,
    [
      [-96, 252, 103],
      [-96, 252, 117],
      [-94, 223, 136],
      [-98, 179, 156],
      [-75, 164, 158],
      [-46, 159, 158],
      [-44, 144, 158],
    ],
    5.8,
  );
  ring(bleed, m.dark, -96, 252, 106, 9, 5, 8, 'z');
  ring(bleed, m.dark, -44, 148, 158, 13, 5, 12);

  // 17_1821. Follow the three engine-side connections up to their free
  // couplings. The radiator, expansion tank and body plumbing are separate.
  const hot = part('radiatorIn'),
    cold = part('radiatorReturn'),
    vent = part('cutoffLine');
  pipe(
    hot,
    m.rubber,
    [
      [9, 48, 159],
      [10, 25, 159],
      [28, 4, 197],
      [47, -14, 265],
      [29, -42, 333],
      [17, -40, 385],
      [17, -40, 411],
    ],
    16,
  );
  pipe(
    cold,
    m.rubber,
    [
      [-207, 105, 24],
      [-216, 94, 58],
      [-221, 70, 100],
      [-232, 61, 163],
      [-219, 53, 202],
      [-199, 52, 226],
      [-182, 50, 279],
      [-183, 50, 315],
      [-183, 50, 349],
    ],
    15,
  );
  for (const [g, x, y, z] of [
    [hot, 17, -40, 411],
    [cold, -183, 50, 349],
  ] as const) {
    ring(g, m.trim, x, y, z, 20, 13, 34, 'z', 28);
    for (const d of [-12, 0, 13]) ring(g, m.dark, x, y, z + d, 22, 17, 3, 'z', 28);
    box(g, m.black, x, y + 21, z + 5, 18, 6, 13, 1.3);
    box(g, m.steel, x, y + 24, z + 5, 13, 2, 4, 0.4);
  }
  pipe(
    vent,
    m.rubber,
    [
      [69, 217, 247],
      [82, 217, 247],
      [95, 228, 270],
      [123, 249, 284],
      [222, 257, 300],
      [300, 268, 306],
      [340, 287, 290],
    ],
    6,
  );
  ring(vent, m.dark, 74, 217, 247, 10, 6, 14, 'x', 22);
  ring(vent, m.steel, 82, 217, 247, 9, 6, 3, 'x', 22);
  const clip = part('coolantClipPair');
  ring(clip, m.black, 92, 107, 302, 12, 9.3, 12, 'x', 20).rotation.y = -0.25;
  box(clip, m.trim, 92, 97, 301, 14, 9, 8, 0.7);
  box(clip, m.dark, 92, 91, 301, 21, 3, 14, 0.7);
  // One fixing on each of the two valve tabs (17_1823:10).
  box(valve, m.trim, 153, 100, 219, 16, 6, 31, 2);
  ring(valve, m.black, 153, 100, 203, 8, 3.2, 6, 'y', 18);
  bolt(valve, 153, 103, 203, 'y', 5);
}
