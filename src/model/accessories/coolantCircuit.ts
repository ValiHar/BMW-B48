import type { AccessoryTools } from './index.ts';
// Engine-side excerpt from 17_1821/17_1823. The radiator, gearbox and
// heater are outside the model. Their lines stop at hose couplings.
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
      [27, 69, 235],
      [7, 69, 235],
      [-7, 63, 230],
      [-16, 34, 217],
      [-26, 24, 182],
      [-32, 30, 144],
      [-32, 48, 144],
    ],
    9,
  );
  pipe(
    hose,
    m.rubber,
    [
      [47, 69, 216],
      [47, 51, 200],
      [57, 31, 188],
      [101, 29, 203],
      [121, 38, 235],
      [123, 79, 242],
      [138, 89, 242],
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
  for (const x of [22, 13]) ring(hose, m.dark, x, 69, 235, 12, 8, 6, 'x');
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
}
