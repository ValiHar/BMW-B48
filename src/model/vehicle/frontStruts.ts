import type { Group } from 'three';
import type { Point3 } from '../types.ts';
import type { FrontTools } from './suspension.ts';

export function frontStruts(api: FrontTools) {
  for (const sign of [-1, 1]) {
    const carrier = hub(api, sign);
    leg(api, sign, carrier);
  }
}

// 31_2289. The 32 mm central passage stays open from the inner bearing
// race to the axle screw. The two central screws belong to the shafts.
function hub(
  { item, part, across, poly, hole, m, ring, screw, rod, pipe, box, nut, cyl, socket }: FrontTools,
  sign: number,
) {
  const x = (d: number) => 100 + sign * d;
  const carrier = item('uprights'),
    hub = item('wheelHubs');
  const disc = poly(
    Array.from({ length: 40 }, (_, i) => [
      -163 + 70 * Math.cos((i * Math.PI) / 20),
      -57 + 70 * Math.sin((i * Math.PI) / 20),
    ]),
  );
  hole(disc, -163, -57, 16, 16, 24);
  for (let i = 0; i < 5; i++) {
    const a = (2 * i * Math.PI) / 5;
    hole(disc, -163 + 56 * Math.sin(a), -57 + 56 * Math.cos(a), 7, 7, 12);
  }
  hole(disc, -130, -12, 4, 4, 10);
  across(hub, m.steel, disc, x(783), 14);
  ring(hub, m.light, x(797), -57, -163, 33.3, 25, 14, 'x', 32);
  ring(hub, m.dark, x(753), -57, -163, 39, 16, 47, 'x', 28);
  ring(hub, m.chrome, x(771), -57, -163, 43, 38, 7, 'x', 28);
  ring(hub, m.steel, x(723), -57, -163, 36, 16, 18, 'x', 28);
  ring(hub, m.rubber, x(718), -57, -163, 41, 36, 7, 'x', 24);
  const casting = poly(
    [
      [-212, -110],
      [-212, -81],
      [-267, -83],
      [-276, -51],
      [-214, -28],
      [-195, 32],
      [-125, 37],
      [-113, -14],
      [-106, -56],
      [-117, -104],
      [-146, -110],
      [-153, -132],
      [-177, -132],
      [-184, -110],
    ],
    11,
  );
  hole(casting, -163, -57, 42, 42, 32);
  const race = poly(
    [
      [-218, -101],
      [-207, -111],
      [-119, -111],
      [-108, -100],
      [-108, -14],
      [-119, -3],
      [-207, -3],
      [-218, -14],
    ],
    12,
  );
  hole(race, -163, -57, 39.1, 39.1, 24);
  for (const z of [-201, -125])
    for (const y of [-95, -19]) {
      hole(casting, z, y, 6.3, 6.3, 12);
      hole(race, z, y, 6.3, 6.3, 12);
      ring(carrier, m.al, x(713), y, z, 12, 6.3, 10, 'x', 14);
      screw(part('hubFix'), [x(708), y, z], [-sign, 0, 0], 12, 45);
    }
  across(carrier, m.al, casting, x(726), 25);
  across(hub, m.steel, race, x(746), 15);
  ring(carrier, m.steel, x(728), -57, -163, 46, 42, 28, 'x', 24);
  for (const z of [-201, -125]) {
    rod(carrier, [x(718), -3, z], [x(700), 20, -171], 13, m.al);
    rod(carrier, [x(719), -109, z], [x(714), -118, -163], 10, m.al);
  }
  // Steering arm at the rear of the knuckle and lower ball-joint clamp.
  rod(carrier, [x(726), -64, -241], [x(704), -67, -321], 16, m.al);
  ring(carrier, m.al, x(704), -67, -321, 22, 7.3, 25, 'y', 18);
  ring(carrier, m.al, x(714), -111, -163, 19, 9.3, 30, 'y', 16);
  box(carrier, m.al, x(731), -111, -163, 21, 24, 34, 4);
  screw(part('knucklePinch'), [x(732), -111, -145], [0, 0, 1], 10, 55);
  nut(part('knucklePinch'), [x(732), -111, -181], 'z', 10, -1);

  // The wheel-speed lead runs inboard, clear of the CV boot, then follows
  // the strut to the connector. One moulded plug and two strain reliefs.
  const cable = item('wheelSpeed'),
    mount = item('wheelSpeedFix');
  cyl(cable, m.black, x(711), -39, -206, 9, 24, 'x', 14);
  box(cable, m.trim, x(702), -36, -216, 12, 23, 36, 4);
  pipe(
    cable,
    m.rubber,
    [
      [x(699), -39, -206],
      [x(670), -29, -219],
      [x(656), 6, -207],
      [x(669), 43, -158],
      [x(670), 84, -133],
      [x(655), 127, -149],
      [x(621), 144, -179],
      [x(573), 129, -182],
      [x(547), 139, -196],
      [x(538), 167, -202],
    ],
    3.5,
  );
  // The mating sleeve sits outside the folded edge of the side rail.
  box(cable, m.black, x(538), 176, -202, 15, 37, 18, 3);
  box(cable, m.dark, x(538), 183, -202, 17, 5, 21, 1);
  box(cable, m.void, x(538), 195, -202, 10, 2, 12);
  socket(sign > 0 ? 'speed-left' : 'speed-right', cable, x(538), 196, -202, -Math.PI / 2);
  for (const [d, y, z] of [
    [656, 6, -207],
    [670, 84, -133],
    [538, 156, -202],
  ])
    cyl(cable, m.dark, x(d), y, z, 6, 14, 'y', 12);
  ring(cable, m.trim, x(670), 84, -133, 10, 6, 6, 'y', 14);
  ring(mount, m.steel, x(711), -33, -228, 5, 3, 12, 'x', 12);
  screw(mount, [x(696), -33, -228], [-sign, 0, 0], 6, 16);
  return carrier;
}

function leg(
  { T, item, local, box, m, screw, nut, cyl, ring, hole, shelf, rod, poly, slot }: FrontTools,
  sign: number,
  carrier: Group,
) {
  // All spring seats, the dust boot and upper bearing use the same local
  // Y axis. Its upper endpoint is [100 ± 615, 440, -210].
  const base: Point3 = [100 + sign * 700, 20, -170],
    axis: Point3 = [-85 * sign, 420, -40];
  const length = Math.hypot(...axis);
  const upright = item('frontDampers');
  const damper = local(upright, base, axis);
  cyl(damper, m.dark, 0, 79, 0, 25, 193, 'y', 24);
  cyl(damper, m.black, 0, 176, 0, 28, 11, 'y', 22);
  cyl(damper, m.chrome, 0, (length + 176) / 2, 0, 11, length - 176, 'y', 18);
  for (const y of [-11, 12, 114, 154]) cyl(damper, m.steel, 0, y, 0, 26, 4, 'y', 20);
  ring(damper, m.trim, 0, 163, 0, 29, 25, 17, 'y', 20);
  const lower = poly(
    Array.from({ length: 40 }, (_, i) => [
      85 * Math.cos((i * Math.PI) / 20),
      85 * Math.sin((i * Math.PI) / 20),
    ]),
  );
  hole(lower, 0, 0, 25.3, 25.3, 24);
  for (let n = 0; n < 12; n++) {
    const a = (n * Math.PI) / 6;
    hole(lower, 73 * Math.cos(a), 73 * Math.sin(a), 6, 6, 10);
  }
  shelf(damper, m.dark, lower, 142, 5);
  ring(damper, m.steel, 0, 145, 0, 86, 83, 12, 'y', 30);
  cyl(damper, m.dark, 0, 137, 0, 56, 12, 'y', 22, 28);
  const collar = local(carrier, base, axis);
  ring(collar, m.al, 0, 1, 0, 36, 25.2, 46, 'y', 24);
  box(collar, m.al, 0, 1, 34, 58, 27, 19, 4);
  const tab = item('brakeTabs', base, axis);
  box(tab, m.steel, -sign * 31, 1, 39, 4, 31, 34, 2);
  box(tab, m.steel, -sign * 44, 16, 39, 30, 4, 33, 1);
  ring(tab, m.dark, -sign * 57, 16, 39, 12, 7, 5, 'y', 16);
  const pinch = item('strutPinch', base, axis);
  screw(pinch, [-sign * 33, 1, 35], [-sign, 0, 0], 10, 85);
  nut(pinch, [sign * 31, 1, 35], 'x', 10, sign);
  const mass = item('strutAbsorbers', base, axis);
  box(damper, m.dark, 0, 103, -28, 34, 31, 16, 3);
  box(mass, m.trim, 0, 103, -47, 53, 43, 26, 5);
  cyl(mass, m.rubber, 0, 103, -62, 13, 6, 'z', 14);
  screw(mass, [0, 103, -65], [0, 0, -1], 8, 55);
  // Welded drop-link ear meets the ball joint at the body-side stud.
  const end = 100 + 674 * sign;
  rod(upright, [100 + 680 * sign, 117, -179], [end, 117, -111], 10, m.dark);
  ring(upright, m.steel, end, 117, -111, 15, 5.3, 15, 'x', 16);

  // 31_0395. The VIN selects a spring. The drawing supplies a silhouette
  // only. Flatten the terminal half-turns against their rubber pads.
  const spring = item('roadSprings', base, axis);
  const coil = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100,
      a = t * 10 * Math.PI;
    const rise = t - (0.8 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
    const radius = 58 + 6 * Math.sin(Math.PI * t);
    return new T.Vector3(radius * Math.sin(a), 161 + (length - 220) * rise, radius * Math.cos(a));
  });
  const path = new T.CatmullRomCurve3(coil);
  spring.add(new T.Mesh(new T.TubeGeometry(path, 134, 7, 10, false), m.black));
  for (const point of [coil[0], coil[100]]) cyl(spring, m.black, point.x, point.y, point.z, 7, 1, 'x', 10);
  const pad = item('lowerSeats', base, axis);
  ring(pad, m.rubber, 0, 151, 0, 67, 48, 8, 'y', 30);
  box(pad, m.rubber, -12, 157, 58, 10, 13, 17, 2);
  // 31_2288. Upper bellows and bump stop are separate service parts.
  const bellows = item('topBellows', base, axis);
  ring(bellows, m.rubber, 0, length - 48, 0, 73, 28, 10, 'y', 26);
  ring(bellows, m.black, 0, length - 106, 0, 43, 37, 113, 'y', 20);
  for (let i = 0; i < 10; i++) ring(bellows, m.rubber, 0, length - 57 - i * 11, 0, 47, 42, 5, 'y', 20);
  const stop = item('jounceStops', base, axis);
  ring(stop, m.foam, 0, length - 90, 0, 24, 11.3, 80, 'y', 18);
  for (let i = 0; i < 5; i++) ring(stop, m.foam, 0, length - 56 - 16 * i, 0, 30 - i, 23, 12, 'y', 16);
  const top = item('strutTops', base, axis),
    fasteners = item('topFix', base, axis);
  const plate = poly(
    Array.from({ length: 20 }, (_, i) => [
      78 * Math.cos((i * Math.PI) / 10),
      78 * Math.sin((i * Math.PI) / 10),
    ]),
    5,
  );
  hole(plate, 0, 0, 26, 26, 22);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    const u = 62 * Math.cos(a),
      v = 62 * Math.sin(a);
    hole(plate, u, v, 4.3, 4.3, 12);
    screw(fasteners, [u, length, v], [0, 1, 0], 8, 30);
    const rear = a + Math.PI / 5;
    slot(plate, 59 * Math.cos(rear), 59 * Math.sin(rear), 8, 8, 2);
  }
  shelf(top, m.steel, plate, length - 20, 20);
  ring(top, m.trim, 0, length - 31, 0, 66, 21, 22, 'y', 24);
  ring(top, m.dark, 0, length - 10, 0, 32, 12, 33, 'y', 20);
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7;
    box(top, m.al, 39 * Math.cos(a), length + 2, 39 * Math.sin(a), 22, 5, 4).rotation.y = -a;
  }
  nut(fasteners, [0, length + 7, 0], 'y', 12);
  const cap = item('strutCaps', base, axis);
  ring(cap, m.rubber, 0, length + 12, 0, 34, 29, 16, 'y', 24);
  cyl(cap, m.black, 0, length + 21, 0, 32, 5, 'y', 24, 35);
}
