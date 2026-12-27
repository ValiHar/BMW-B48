// 11_9078. Two knock sensors, oil pressure and component temperature.
// Boss locations on the intake face of the casting are approximate.
export function blockSensors({ part, m, cyl, ring, box, bolt, socket }) {
  const block = part('crankcase'),
    knock = part('knock');
  for (const x of [-91, 91]) {
    cyl(block, m.al, x, 161, 73, 17, 14, 'z', 20);
    ring(knock, m.black, x, 161, 88, 15, 5, 16, 'z', 24);
    ring(knock, m.steel, x, 161, 96, 10, 4.5, 2, 'z', 20);
    bolt(knock, x, 161, 99, 'z', 6);
    box(knock, m.black, x, 144, 90, 17, 21, 13, 3);
    box(knock, m.void, x, 144, 97, 13, 7, 2, 1);
    socket('knock' + x, knock, x, 144, 98);
  }
  const pressure = part('pressure');
  cyl(block, m.al, 151, 179, 73, 12, 16, 'z', 20);
  cyl(pressure, m.steel, 151, 179, 78, 6, 14, 'z', 16);
  ring(pressure, m.copper, 151, 179, 82, 9, 6, 1.5, 'z', 18);
  cyl(pressure, m.steel, 151, 179, 87, 11, 9, 'z', 6);
  cyl(pressure, m.light, 151, 179, 94, 9, 6, 'z', 20);
  box(pressure, m.black, 151, 179, 104, 16, 12, 17, 5);
  box(pressure, m.void, 151, 179, 113, 12, 8, 2, 3);
  socket('pressure', pressure, 151, 179, 114);
  const sensor = part('temperature');
  cyl(block, m.al, 0, 119, 73, 10, 15, 'z', 20);
  cyl(sensor, m.copper, 0, 119, 73, 4, 20, 'z', 14);
  ring(sensor, m.rubber, 0, 119, 81, 7, 4, 2, 'z', 16);
  box(sensor, m.black, 7, 119, 85, 31, 14, 7, 3);
  bolt(sensor, 17, 119, 91, 'z', 4);
  box(sensor, m.black, 0, 119, 96, 16, 12, 18, 3);
  socket('temperature', sensor, 0, 119, 105);
}
