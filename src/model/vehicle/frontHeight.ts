import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';

// 31_2286. The same rotary sensor is used front and rear. The brackets,
// lever orientation and links are specific to their installation.
export function heightSensor(api: ModelTools, front?: { frame: Group; arm: Group }) {
  const rear = !front;
  const { m, T, unit, part, box, cyl, ring, poly, hole, shelf, across, screw } = api;
  const [x, y, z]: Point3 = rear ? [486, 57, -3004] : [626, -59, -47];
  const body = unit(rear ? 'rearRideSensor' : 'rideSensor');
  const bracket = unit(rear ? 'rearRideBracket' : 'rideSensor');
  const link = unit(rear ? 'rearRideLink' : 'rideSensor');
  const screws = part(rear ? 'rearRideScrews' : 'rideSensorFix');
  box(body, m.trim, x, y, z, 30, 38, 34, 4);
  box(body, m.black, x, y, z + 22, 19, 21, 14, 2);
  box(body, m.dark, x, y, z + 25, 21, 22, 4, 1);
  box(body, m.void, x, y, z + 29, 14, 16, 1);
  for (const d of [-4, 0, 4]) box(body, m.steel, x + d, y, z + 29.7, 1, 6, 1);
  api.socket(rear ? 'rear-height' : 'front-height', body, x, y, z + 30);
  cyl(body, m.black, x + 15, y, z, 15, 12, 'x', 18);
  cyl(body, m.steel, x + 22, y, z, 9, 7, 'x', 14);

  const elbowX = x + 27,
    eyeX = elbowX + 12;
  const endZ = z + (rear ? 58 : -56),
    endY = y + (rear ? -13 : 3);
  const lowY = rear ? -59 : -132;
  const arm = new T.Vector3(0, endY - y, endZ - z);
  const shaft = box(body, m.black, elbowX, (y + endY) / 2, (z + endZ) / 2, 8, arm.length(), 12, 2);
  shaft.rotation.x = Math.atan2(arm.z, arm.y);
  ring(body, m.dark, elbowX, y, z, 12, 5, 10, 'x', 16);
  cyl(body, m.steel, elbowX + 3, y, z, 5, 10, 'x', 6);
  cyl(body, m.steel, eyeX - 6, endY, endZ, 4, 27, 'x', 14);
  for (const h of [lowY, endY]) {
    ring(link, m.black, eyeX, h, endZ, 10, 5, 13, 'x', 18);
    ring(link, m.steel, eyeX, h, endZ, 5, 3.2, 15, 'x', 14);
  }
  cyl(link, m.trim, eyeX, (endY + lowY) / 2, endZ, 5, endY - lowY - 14, 'y', 14);
  for (const h of [lowY + 12, endY - 12]) cyl(link, m.dark, eyeX, h, endZ, 6, 8, 'y', 12);

  // The pierced return of the bracket shares its fixing centres with
  // the two holes in the sensor flange.
  const back = poly(
    [
      [z - 18, y - 27],
      [z - 18, y + 13],
      [z - 9, y + 22],
      [z + 17, y + 22],
      [z + 17, y - 27],
    ],
    4,
  );
  for (const d of [-12, 12]) {
    hole(back, z, y + d, 3.3, 3.3, 12);
    screw(screws, [x - 19, y + d, z], [-1, 0, 0], 6, 16);
  }
  across(bracket, m.steel, back, x - 17, 4);
  const anchorX = rear ? 429 : 595;
  const plate = poly(
    [
      [x - 15, z + 16],
      [anchorX - 12, z + 11],
      [anchorX - 12, z - 18],
      [x - 15, z - 18],
    ],
    5,
  );
  hole(plate, anchorX, z - 4, 3.3, 3.3, 12);
  shelf(bracket, m.steel, plate, y - 27, 4);
  for (const dz of [-16, 13]) box(bracket, m.steel, x - 27, y - 17, z + dz, 4, 22, 3).rotation.z = 0.73;
  screw(screws, [anchorX, y - 23, z - 4], [0, 1, 0], 6, 16);

  if (rear) {
    // U-shaped captive nut at the rear carrier. The second fastener
    // terminates at the lower rod eye, where the suspension arm fits.
    const clip = unit('rearRideClip');
    for (const h of [29, 23]) {
      const leaf = poly(
        [
          [418, -3020],
          [440, -3020],
          [440, -2997],
          [418, -2997],
        ],
        3,
      );
      hole(leaf, 429, -3008, 3.2, 3.2, 12);
      shelf(clip, m.dark, leaf, h, 1);
    }
    box(clip, m.dark, 429, 26, -2997, 22, 7, 2);
    ring(clip, m.steel, 429, 21, -3008, 6, 3, 5, 'y', 6);
    screw(screws, [eyeX + 8, lowY, endZ], [1, 0, 0], 6, 16);
  } else {
    // Bridge from the forward tower to the sensor and a tab welded to
    // the wishbone. Both screws now meet an actual support.
    const { frame, arm } = front;
    box(frame, m.dark, 603, -92, -51, 38, 12, 24, 3);
    const tab = poly(
      [
        [endZ - 11, -149],
        [endZ + 11, -149],
        [endZ + 11, -127],
        [endZ, -120],
        [endZ - 11, -126],
      ],
      3,
    );
    hole(tab, endZ, lowY, 3.2, 3.2, 12);
    across(arm, m.steel, tab, eyeX - 10, 5);
    screw(screws, [eyeX + 8, lowY, endZ], [1, 0, 0], 6, 16);
  }
}
