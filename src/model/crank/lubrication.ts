import type { ModelTools } from '../model.ts';
import { valveSeat } from '../castings/oilPorts.ts';
import { cylinderCenters, mainBearings } from '../dimensions.ts';

// 11_9078. Oil spray nozzles, crankcase solenoid and slotted windage tray.
export function lubrication({ unit, part, m, box, cyl, ring, pipe, socket, screw, bolt }: ModelTools) {
  const baffle = part('oilBaffle');
  for (const x of cylinderCenters) {
    const jets = unit('oilJets');
    cyl(jets, m.brass, x - 23, 75, -41, 6, 12, 'y', 16);
    cyl(jets, m.steel, x - 23, 71, -41, 7, 5, 'y', 6);
    pipe(
      jets,
      m.brass,
      [
        [x - 23, 73, -41],
        [x - 24, 72, -36],
        [x - 24, 72, -27],
        [x - 22, 75, -23],
        [x - 19, 80, -21],
      ],
      2.25,
    );
    const tip = ring(jets, m.brass, x - 19, 80, -21, 2.9, 1.3, 4, 'y', 12);
    tip.rotation.z = -0.52;
    // Arched transverse ribs and open drain slots between adjacent bays.
    for (const dx of [-28, 0, 28]) {
      for (let j = -3; j <= 3; j++) {
        const a = j * 0.215;
        const rib = box(
          baffle,
          m.steel,
          x + dx,
          -17 - 61 * Math.cos(a),
          61 * Math.sin(a),
          20,
          2.1,
          13.4,
          0.7,
        );
        rib.rotation.x = -a;
      }
    }
    for (const side of [-1, 1]) box(baffle, m.steel, x, -65, side * 41, 91, 3, 9, 1);
  }
  for (const x of mainBearings)
    for (const side of [-1, 1]) {
      box(baffle, m.steel, x, -65, side * 48, 12, 3, 16, 1);
      ring(baffle, m.light, x, -65, side * 54, 7, 4.2, 4, 'y', 18);
      screw(part('baffleBolts'), [x, -67, side * 54], [0, -1, 0], 8, 35);
    }
  const valve = part('oilValve');
  valve.position.set(...valveSeat);
  cyl(valve, m.steel, 0, 0, -12, 9, 24, 'z');
  for (const z of [-17, -7]) ring(valve, m.rubber, 0, 0, z, 9.5, 8, 2, 'z', 18);
  box(valve, m.steel, 0, 0, 2.5, 46, 15, 5, 3);
  for (const x of [-17, 17]) screw(valve, [x, 0, 5], [0, 0, 1], 6, 18);
  cyl(valve, m.black, 0, 0, 12, 10.5, 16, 'z');
  box(valve, m.dark, 0, 0, 24, 17, 13, 12, 3);
  socket('oilValve', valve, 0, 0, 30);
  for (const z of [-88, 93]) {
    const covers = unit('endCovers');
    ring(covers, m.rubber, -193, 31, z, 18, 14, 2, 'x', 24);
    cyl(covers, m.steel, -196, 31, z, 21, 5, 'x');
    ring(covers, m.light, -199, 31, z, 17, 13, 3, 'x');
    bolt(covers, -200, 31, z, 'x', 7, -1);
  }
}
