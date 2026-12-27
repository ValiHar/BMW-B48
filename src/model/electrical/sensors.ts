import type { ModelTools } from '../model.ts';
import { knockSeats } from '../castings/oilPorts.ts';
// 11_9078. Two knock sensors, oil pressure and component temperature.
// Boss locations on the intake face of the casting are approximate.
export function blockSensors({ part, m, cyl, ring, box, bolt, socket }: ModelTools) {
  const block = part('crankcase'),
    knock = part('knock');
  for (const [id, x] of knockSeats) {
    ring(block, m.cast, x, 164, 80, 15, 4, 26, 'z', 24);
    ring(knock, m.black, x, 164, 101, 15, 5, 16, 'z', 24);
    ring(knock, m.steel, x, 164, 109, 10, 4.5, 2, 'z', 20);
    bolt(knock, x, 164, 112, 'z', 6);
    box(knock, m.black, x, 147, 103, 17, 21, 13, 3);
    box(knock, m.void, x, 147, 110, 13, 7, 2, 1);
    socket(id, knock, x, 147, 111);
  }
  const pressure = part('pressure');
  ring(block, m.cast, 135, 177, 88, 16, 6.1, 11, 'z', 32);
  pressure.position.set(135, 177, 94);
  cyl(pressure, m.steel, 0, 0, -3, 6, 14, 'z', 16);
  ring(pressure, m.copper, 0, 0, 1, 9, 6, 1.5, 'z', 18);
  cyl(pressure, m.steel, 0, 0, 6, 11, 9, 'z', 6);
  cyl(pressure, m.light, 0, 0, 13, 9, 6, 'z', 20);
  box(pressure, m.black, 0, 0, 23, 16, 12, 17, 5);
  box(pressure, m.void, 0, 0, 32, 12, 8, 2, 3);
  socket('pressure', pressure, 0, 0, 33);
  const sensor = part('temperature');
  sensor.position.z = 14;
  cyl(sensor, m.copper, 0, 119, 73, 4, 20, 'z', 14);
  ring(sensor, m.rubber, 0, 119, 81, 7, 4, 2, 'z', 16);
  box(sensor, m.black, 7, 119, 85, 31, 14, 7, 3);
  bolt(sensor, 17, 119, 91, 'z', 4);
  box(sensor, m.black, 0, 119, 96, 16, 12, 18, 3);
  socket('temperature', sensor, 0, 119, 105);
}
