import type { Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';
// DME-940 housing, 12_2915. Socket spacing and routing are illustrative.
// The sixth well takes the body harness in the installed vehicle.
export function controller({ part, m, box, cyl, ring, bolt }: ModelTools) {
  const ecu = part('dme');
  // 12_2902. Open carrier, mounting ears, strut and removable cover.
  const tray = part('dmeHolder'),
    lid = part('dmeCover');
  box(tray, m.black, 328, 253, 0, 6, 137, 234, 3);
  box(tray, m.dark, 351, 187, 0, 50, 8, 234, 3);
  for (const side of [-1, 1]) {
    box(tray, m.black, 350, 253, 113 * side, 46, 137, 8, 2);
    box(tray, m.dark, 321, 268, 125 * side, 16, 38, 25, 4);
    bolt(tray, 331, 268, 124 * side, 'x', 7);
    box(lid, m.black, 373, 332, 105 * side, 33, 66, 8, 3);
  }
  box(lid, m.black, 380, 360, 0, 5, 16, 206, 2);
  for (let z = -90; z <= 90; z += 30) box(tray, m.dark, 326, 252, z, 8, 98, 4, 1);
  box(lid, m.black, 376, 325, 0, 6, 71, 216, 3);
  for (const z of [-85, -53, -21, 11, 43, 75]) box(lid, m.dark, 380, 328, z, 4, 49, 6, 1);
  box(ecu, m.al, 350, 253, 0, 30, 116, 208, 6);
  box(ecu, m.steel, 334, 253, 0, 4, 117, 209, 2);
  box(ecu, m.light, 350, 309, 0, 44, 12, 220, 3);
  for (let z = -91; z <= 91; z += 26) box(ecu, m.light, 366, 254, z, 7, 103, 4, 1.8);
  box(ecu, m.al, 370, 221, 61, 17, 46, 48, 4);
  cyl(ecu, m.dark, 369, 267, 61, 15, 8, 'x');
  ring(ecu, m.light, 373, 267, 61, 16, 13, 5, 'x');
  for (const z of [-96, 96]) for (const y of [204, 294]) bolt(ecu, 366, y, z, 'x', 4.4);
  const branches = [
    'sensors2',
    'servoLead',
    'injectionLead',
    'sensors1',
    'gearboxLead',
    'dmeBodyLoom',
  ] as const;
  const outlets: Record<string, Point3> = {};
  for (let i = 0; i < 6; i++) {
    const z = -80 + i * 32;
    for (const s of [-1, 1]) {
      box(ecu, m.steel, 350 + s * 16, 325, z, 3, 22, 29, 1.3);
      box(ecu, m.steel, 350, 325, z + s * 13, 32, 22, 3, 1.3);
      box(ecu, m.al, 350 + s * 18, 325, z, 2, 9, 6, 0.6);
    }
    box(ecu, m.void, 350, 316, z, 29, 2, 23);
    for (const x of [-9, -3, 3, 9])
      for (const dz of [-7, 0, 7]) box(ecu, m.brass, 350 + x, 321, z + dz, 1.4, 9, 1.4);
    const name = branches[i],
      plug = part(name);
    box(plug, m.black, 350, 334, z, 28, 21, 22, 2);
    box(plug, m.rubber, 350, 339, z, 39, 6, 30, 2);
    box(plug, m.black, 350, 347, z, 34, 13, 26, 3);
    box(plug, m.dark, 367, 344, z, 5, 18, 17, 1.5);
    box(plug, m.orange, 370, 347, z, 2, 4, 12, 0.8);
    cyl(plug, m.rubber, 350, 354, z, 8, 7, 'y', 14);
    outlets[name] = [350, 356, z];
  }
  return outlets;
}
