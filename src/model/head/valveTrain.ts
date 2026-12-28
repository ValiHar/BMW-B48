import type { Group } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { MeshId } from '../../catalog/index.ts';
import type { HeadTools } from './index.ts';
export function valveTrain({
  T,
  part,
  unit,
  m,
  box,
  cyl,
  ring,
  bolt,
  extrude,
  socket,
  pi,
  tau,
  X,
  eccentric,
  head,
  sides,
  webs,
  local,
  disk,
  poly,
  across,
}: HeadTools) {
  // Closed and ground spring ends, a little tighter at each end.
  const path = [];
  for (let i = 0; i <= 96; i++) {
    const t = i / 96,
      a = tau * (5.6 * t + 0.086 * Math.sin(t * tau));
    path.push(new T.Vector3(10 * Math.cos(a), 65.2 + 30.2 * t, 10 * Math.sin(a)));
  }
  const winding = new T.TubeGeometry(new T.CatmullRomCurve3(path), 72, 7 / 4, 6, false);

  // The cam nose is displaced from its base circle; there are two lobes
  // per cylinder on each shaft. Cam phase follows the inline-four pairs.
  function lobe(cams: Group, x: number, z: number, phase: number) {
    const outline = new T.Shape();
    let contact = z > 0 ? -Infinity : Infinity;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * tau;
      const r = 11.6 + 5 * Math.pow((1 + Math.cos(a - phase)) / 2, 6);
      const u = r * Math.sin(a),
        v = r * Math.cos(a);
      if (!i) outline.moveTo(u, v);
      else outline.lineTo(u, v);
      // The inlet cam runs against the intermediate lever, the exhaust
      // cam directly on the finger roller. Find the tangency for each nose.
      const py = 350 + (r + 0.45) * Math.cos(a),
        pz = z - (r + 0.45) * Math.sin(a);
      if (z > 0 && Math.abs(py - 348) < 5.5)
        contact = Math.max(contact, pz + Math.sqrt(30.25 - (py - 348) ** 2));
      if (z < 0 && Math.abs(pz + 48) < 6) contact = Math.min(contact, py - Math.sqrt(36 - (pz + 48) ** 2));
    }
    outline.closePath();
    const l = extrude(cams, m.steel, outline, 10.4, 0.45);
    l.rotation.y = pi / 2;
    l.position.set(x - 5.2, 350, z);
    return contact;
  }
  const inletContact = new Map<number, number>();
  for (const s of [-1, 1]) {
    const z = 44 * s;
    const cams = part(s > 0 ? 'inletCam' : 'outletCam'),
      bridges = part('camBridges');
    const wheel = part('camWheels');
    ring(wheel, m.steel, -171, 350, z, 21, 9, 3, 'x', 32);
    bolt(wheel, -174, 364, z, 'x', 3.3, -1);
    for (const angle of [0, pi * 0.76, pi * 1.35]) {
      const arc = new T.Shape();
      arc.absarc(0, 0, 22, angle, angle + 0.98, false);
      arc.absarc(0, 0, 20, angle + 0.98, angle, true);
      arc.closePath();
      const tab = across(wheel, m.light, arc, -164, 13);
      tab.position.set(-157.5, 350, z);
    }
    cyl(cams, m.chrome, 0, 350, z, 8.7, 390, 'x', 32);
    for (const x of [-182, -91, 0, 91, 182]) {
      // Journal with a split aluminium bearing bridge and two fasteners.
      cyl(cams, m.light, x, 350, z, 12.2, 23, 'x', 32);
      // A split tunnel leaves a machined half-bearing on the casting when
      // the caps and shafts are removed. Keep the two split planes aligned.
      const arc = (r: number, half: number): Point2[] =>
        Array.from({ length: 21 }, (_, i) => [
          z + r * Math.cos((i * pi) / 20),
          350 + half * r * Math.sin((i * pi) / 20),
        ]);
      for (const half of sides) {
        const owner = half > 0 ? bridges : head;
        const liner = poly([...arc(13.45, half), ...arc(12.37, half).reverse()]);
        across(owner, m.iron, liner, x, 16);
      }
      const saddle = poly([[z - 16, 330], [z + 16, 330], [z + 17, 350], ...arc(13.45, -1), [z - 17, 350]]);
      across(head, m.cast, saddle, x, 15);
      const cap = poly([...arc(17.6, 1), ...arc(13.45, 1).reverse()]);
      across(bridges, m.al, cap, x, 15);
      for (const d of [-1, 1]) {
        const center = z + d * 22;
        ring(head, m.cast, x, 340, center, 7.3, 3.95, 20, 'y', 20);
        ring(bridges, m.milled, x, 351, center, 7, 3.35, 2, 'y', 20);
        const arch = poly(
          [
            [0, 17.2],
            [8, 16],
            [15, 11],
            [21, 4],
            [22, 0],
            [16, 0],
            [11, 11],
            [0, 15.5],
          ].map(([u, v]) => [z + d * u, 350 + v]),
          1,
        );
        across(bridges, m.cast, arch, x, 5);
      }
    }
    for (const x of [-1, 1]) {
      cyl(cams, m.dark, x * 193.6, 350, z, 12.8, 5, 'x', 26);
      cyl(cams, m.steel, x * 196, 350, z, 8.25, 2, 'x', 22);
      cyl(cams, m.void, x * 197.15, 350, z, 4.2, 1, 'x', 12);
    }
    X.forEach((xc, i) => {
      const phase = ([0, 3, 1, 2][i] * pi) / 2 + (s === 1 ? 0.7 : -1.08);
      for (const d of [-1, 1]) {
        const x = xc + d * 18;
        const contact = lobe(cams, x, z, phase);
        if (s > 0) inletContact.set(x, contact);
        // Valve seats, radiused heads, stems, bronze guides and retainers.
        const v = local(s > 0 ? part('inlet') : part('exhaust'), x, 231, 16.9 * s);
        v.rotation.x = 0.242 * s;
        const r = s > 0 ? 15.05 : 13.45,
          stem = s > 0 ? 2.485 : 2.99;
        v.scale.y = s > 0 ? 0.921 : 0.954;
        disk(v, m.steel, 1.25, r, 2.5);
        disk(v, m.light, 3, r - 1, 1, 22, r);
        disk(v, m.steel, 5.75, 4.75, 4.5, 20, r - 1);
        disk(v, m.chrome, 10, stem, 4, 16, 4.75);
        disk(v, m.chrome, 54.8, stem, 88, 14);
        const alongStem = (id: MeshId) => {
          const mount = local(part(id), x, 231, 16.9 * s);
          mount.rotation.x = v.rotation.x;
          mount.scale.y = v.scale.y;
          return mount;
        };
        const upper = alongStem('stemSeals'),
          seat = alongStem('seats');
        ring(upper, m.brass, 0, 52, 0, 5.35, stem + 0.1, 20, 'y', 16);
        ring(upper, m.rubber, 0, 64, 0, 5.95, stem + 0.1, 6, 'y', 16);
        ring(upper, m.steel, 0, 62.9, 0, 12.35, 6, 2, 'y', 20);
        alongStem('springs').add(new T.Mesh(winding, m.chrome));
        ring(seat, m.steel, 0, 96.4, 0, 11.5, 4.9, 2.3, 'y', 20);
        ring(seat, m.light, 0, 98, 0, 10.5, 4.9, 1.3, 'y', 20);
        for (const half of sides) {
          const keeper = new T.Shape();
          const start = half > 0 ? 0 : pi;
          keeper.absarc(0, 0, 4.85, start + 0.05, start + pi - 0.05, false);
          keeper.absarc(0, 0, stem + 0.1, start + pi - 0.05, start + 0.05, true);
          keeper.closePath();
          const wedge = extrude(seat, m.dark, keeper, 4);
          wedge.rotation.x = -pi / 2;
          wedge.position.y = 95.8;
        }
        disk(v, m.chrome, 101, stem, 3, 14);
        // Roller finger, follower axle, lash adjuster and rounded shoes.
        const f = local(part('followers'), x, 0, 0);
        f.rotation.y = s < 0 ? pi : 0;
        const rollerY = s > 0 ? 325.6 : contact,
          rollerZ = s > 0 ? 53 : 48,
          tipY = s > 0 ? 324.3 : 327.5;
        for (const a of sides) {
          across(
            f,
            m.steel,
            poly(
              [
                [34, tipY - 1],
                [41, tipY - 1],
                [rollerZ, rollerY - 3.5],
                [68, 319],
                [72, 324],
                [67, 328],
                [rollerZ, rollerY + 3.5],
                [35, tipY + 4],
              ],
              2,
            ),
            a * 6.1,
            2.4,
          );
        }
        cyl(f, m.chrome, 0, rollerY, rollerZ, s > 0 ? 5.4 : 6, 10, 'x', 20);
        cyl(f, m.dark, 0, rollerY, rollerZ, 2.85, 15.2, 'x', 12);
        box(f, m.light, 0, tipY, 38, 11, 3.4, 8);
        const tappet = local(part('adjuster'), x, 0, 0);
        tappet.rotation.y = f.rotation.y;
        diskAt(tappet, m.steel, 310, 66, 7, 23);
        diskAt(tappet, m.chrome, 321.3, 66, 5.4, 6);
        diskAt(tappet, m.dark, 314.5, 66, 7.2, 1.8);
        diskAt(tappet, m.steel, 324.5, 66, 6.2, 4);
      }
    });
  }

  function diskAt(f: Group, c: Finish, y: number, z: number, r: number, h: number) {
    cyl(f, c, 0, y, z, r, h, 'y', 16);
  }
  // Two eccentric bearing faces per cylinder. The dogleg bridges the
  // position of the eccentric to the roller on the inlet follower.
  cyl(eccentric, m.chrome, 0, 370, 66, 6.4, 372, 'x', 24);
  for (const x of webs) {
    ring(eccentric, m.al, x, 370, 66, 11.6, 6.5, 16, 'x', 22);
    box(eccentric, m.al, x, 358, 72, 12, 25, 8, 2);
    bolt(eccentric, x, 378, 72, 'y', 4, 1);
  }
  for (const x of X)
    for (const d of sides) {
      const u = x + d * 18;
      cyl(eccentric, m.steel, u, 371.8, 65, 8.5, 16, 'x', 20);
      const intermediate = unit('levers');
      const lever = poly(
        [
          [50, 332],
          [55, 330],
          [60, 337],
          [69, 345],
          [71, 353],
          [66, 363],
          [61, 364],
          [56, 359],
          [58, 347],
          [54, 340],
          [50, 335],
        ],
        2.4,
      );
      for (const s of sides) across(intermediate, m.steel, lever, u + s * 6.3, 2.3);
      const contact = inletContact.get(u);
      if (contact === undefined) throw Error('Missing inlet contact at ' + u);
      for (const [y, z, r] of [
        [348, contact, 5.5],
        [359, 60, 5.1],
      ]) {
        cyl(intermediate, m.chrome, u, y, z, r, 10.6, 'x', 16);
        cyl(intermediate, m.brass, u, y, z, 2.7, 16.3, 'x', 12);
      }
      box(intermediate, m.iron, u, 332.6, 53, 13, 3.2, 6, 1);
      // U-shaped retaining spring around the eccentric.
      const wire = [];
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * tau * 2.35;
        wire.push(
          new T.Vector3(u + 8.8 * d + i * 0.135 * d, 370 + 9.1 * Math.cos(a), 66 + 9.1 * Math.sin(a)),
        );
      }
      wire.push(new T.Vector3(u + 12 * d, 353, 72), new T.Vector3(u + 7 * d, 345, 68));
      const springs = part('torsionSprings');
      if (d === 1) {
        box(springs, m.steel, x, 378, 68, 31, 5, 15, 1);
        cyl(springs, m.steel, x, 374, 65, 3.5, 15, 'y', 12);
        bolt(springs, x, 382, 65, 'y', 4.2);
        cyl(springs, m.brass, x, 379, 66, 1.1, 54, 'x', 8);
      }
      springs.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 40, 0.88, 5, false), m.brass));
    }
  // Motor, worm drive and sector on the eccentric shaft.
  const motor = local(eccentric, -15, 370, 66);
  cyl(motor, m.steel, 0, 0, 0, 12.7, 8, 'x', 24);
  const sector = new T.Shape();
  sector.absarc(0, 0, 18, pi * 0.96, pi * 1.92, false);
  sector.lineTo(0, 0);
  sector.closePath();
  across(motor, m.steel, sector, 0, 8);
  for (let i = 0; i < 15; i++) {
    const a = pi * (0.96 + i * 0.068);
    const tooth = box(motor, m.brass, 0, 18.3 * Math.sin(a), 18.3 * Math.cos(a), 8, 2.4, 2.1);
    tooth.rotation.x = -a;
  }
  const servo = local(part('servo'), -15, 370, 66);
  ring(servo, m.rubber, 0, -22.2, 17, 15, 12, 2.3, 'z', 24);
  for (const sign of sides) {
    box(servo, m.al, 15 * sign, -22.2, 26, 16, 12, 6, 2);
    bolt(servo, 19 * sign, -22.2, 30, 'z', 4);
  }
  cyl(servo, m.chrome, 0, -22.2, 0, 3.4, 35, 'z', 16);
  for (let i = 0; i < 7; i++) cyl(servo, m.brass, 0, -22.2, 9 - 3 * i, 4.8, 1.3, 'z', 16).rotation.x += 0.22;
  cyl(servo, m.dark, 0, -22.2, 27, 14, 28, 'z', 22);
  cyl(servo, m.black, 0, -22.2, 45, 13, 14, 'z', 22);
  cyl(servo, m.steel, 0, -22.2, 19, 14.4, 2, 'z', 22);
  box(servo, m.black, 0, -21, 55, 18, 13, 12, 2);
  box(servo, m.void, 0, -21, 61, 13, 8, 1);
  socket('servo', servo, 0, -21, 61);
  for (const x of [-4, 0, 4]) box(servo, m.brass, x, -21, 62, 1.4, 3, 2.5);
}
