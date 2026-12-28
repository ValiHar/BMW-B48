import type { InductionTools } from './index.ts';

// 11 65 5 A32 F50. The electric actuator is canted relative to the shaft.
// Both the throttle-side bypass and the wastegate retain their own socket.
export function turboControl({
  part,
  m,
  sub,
  shaft,
  cyl,
  box,
  bolt,
  ring,
  screw,
  bead,
  plug,
  pipe,
  sin,
  cos,
  tau,
}: InductionTools) {
  const compressor = part('charger');
  const port = sub(compressor, -85, 209, -231);
  port.rotation.y = Math.PI;
  ring(port, m.al, 0, 0, -1, 20, 12, 16, 'z', 32);
  ring(port, m.milled, 0, 0, 7, 21, 12, 1, 'z', 32);
  cyl(port, m.void, 0, 0, -4, 12, 1, 'z', 24);
  const bypass = sub(part('recirculation'), -85, 209, -231);
  bypass.rotation.y = Math.PI;
  cyl(bypass, m.trimEdge, 0, 0, 10, 19, 5, 'z', 32);
  cyl(bypass, m.black, 0, 0, 20, 16, 16, 'z', 32);
  cyl(bypass, m.dark, 0, 0, 27, 17, 1.8, 'z', 32);
  for (let i = 0; i < 3; i++) {
    const angle = (i * tau) / 3 - 0.16;
    const x = 21 * cos(angle),
      y = 21 * sin(angle);
    cyl(port, m.al, x, y, 0, 5.6, 15, 'z', 16);
    cyl(bypass, m.black, x, y, 10, 5.5, 5, 'z', 16);
    screw(bypass, [x, y, 12.5], [0, 0, 1], 4.6, 14);
    box(bypass, m.trim, 8 * cos(angle), 8 * sin(angle), 28.3, 14, 2, 1.6, 0.4).rotation.z = angle;
  }
  plug('bypass', bypass, 0, 0, 30);

  const actuator = part('wastegate');
  const body = sub(actuator, -63, 278, -244);
  body.rotation.z = -0.265;
  // Ribs, die-cast saddle, motor, reduction housing and extending pushrod.
  shaft(body, m.trim, -1, 0, 0, 57, 17, 18);
  shaft(body, m.black, -35, 0, 0, 16, 11, 16);
  shaft(body, m.trimEdge, -48, 0, 0, 12, 7, 10);
  for (const x of [-26, 17, 24]) bead(body, m.trimEdge, x, 0, 0, 17, 1.65);
  for (let i = 0; i < 10; i++) {
    const angle = (tau * i) / 10;
    box(body, m.trimEdge, 6, 17 * cos(angle), 17 * sin(angle), 33, 3, 2.4, 0.4).rotation.x = angle;
    box(body, m.black, -37, 11 * cos(angle), 11 * sin(angle), 21, 5, 1.8, 0.4).rotation.x = angle;
  }
  box(body, m.cast, 26, -8, 12, 7, 48, 42, 3);
  box(body, m.cast, 3, -28, 20, 54, 7, 33, 2);
  for (const x of [-16, 21]) {
    box(body, m.cast, x, -36, 27, 9, 16, 10, 1);
    screw(body, [x, -26, 31], [0, 1, 0], 6, 13);
    bolt(body, 30, 11, x === 21 ? 14 : -9, 'x', 4.2);
  }
  shaft(body, m.milled, 33, 0, 0, 10, 15, 12);
  shaft(body, m.iron, 48, 0, 0, 20, 12, 9.5);
  ring(body, m.steel, 58, 0, 0, 10, 3.8, 3, 'x', 24);
  shaft(body, m.chrome, 66, 0, 0, 17, 2.8);
  shaft(body, m.dark, 71, 0, 0, 5, 5, 5, 6);
  shaft(body, m.light, 76, 0, 0, 5, 5, 5, 6);
  const socket = sub(body, -18, 0, -19);
  socket.rotation.y = Math.PI;
  plug('wastegate', socket, 0, 0, 0, 16);

  // The short dog-leg and retaining stack at the turbine lever are visible
  // separately from the splined pivot. The service kit is depicted fitted.
  pipe(
    actuator,
    m.steel,
    [
      [12, 258, -244],
      [16, 257, -244],
      [19, 252, -244],
      [24, 251, -244],
    ],
    3.1,
  );
  box(actuator, m.steel, 28, 246, -239, 9, 18, 4, 2).rotation.z = -0.56;
  cyl(compressor, m.iron, 32, 240, -223, 9.1, 25, 'z', 22);
  cyl(actuator, m.steel, 32, 240, -235, 5.5, 8, 'z', 18);
  bolt(actuator, 32, 240, -243, 'z', 5, -1);
  cyl(actuator, m.chrome, 24, 251, -243, 3, 13, 'z', 20);
  for (const [z, r] of [
    [-243, 6],
    [-246, 5.4],
    [-248, 5.8],
  ])
    ring(actuator, m.steel, 24, 251, z, r, 3, 1.7, 'z', 20);
  ring(actuator, m.sensorBlue, 24, 251, -249.2, 5.6, 3, 0.8, 'z', 18);
}
