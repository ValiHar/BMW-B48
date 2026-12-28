import type { Point3 } from '../types.ts';

// Assembly interfaces in the common millimetre frame. The U11 location
// diagram puts the accumulator aft of the rear axle, above the silencer.
// Port spacing and the converter position are reconstructed from the plates.
export const rearPorts = {
  batteryIn: [386, 320, -3267],
  batteryOut: [386, 320, -3333],
  converterIn: [592, 320, -3162],
  converterOut: [649, 320, -3162],
  negative: [400, 394, -3254],
  positive: [400, 394, -3346],
  board: [619, 378, -3165],
  ground: [697, 378, -3165],
  floorIn: [416, 222, -2925],
  floorOut: [386, 222, -2925],
} satisfies Record<string, Point3>;
export const gearboxPorts = {
  cold: [300, 180, 111],
  back: [301, 188, -52],
  coolant: [569, 141, 138],
  dcLeft: [426, 174, 78],
  dcRight: [480, 174, 78],
} satisfies Record<string, Point3>;
