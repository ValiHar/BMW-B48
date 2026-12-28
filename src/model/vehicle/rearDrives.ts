import type { Group } from 'three';
import type { MeshId } from '../../catalog/index.ts';
import type { ModelTools } from '../model.ts';
import { hardware, radial } from './rearHardware.ts';

// Dimensions along each shaft are measured outboard from the vehicle
// centreline. The hub axis stays horizontal while the free span tilts
// between the centres of the two constant-velocity joints.
export function axleDrives(api: ModelTools, front: boolean) {
  const { m, T, cyl, ring, box } = api;
  const { item, fastener, sleeve } = hardware(api);
  const z = front ? -163 : -2855;
  for (const side of [-1, 1]) {
    const left = side > 0;
    const exit = front ? (left ? 364 : 300) : 118;
    const dy = front ? -30 : 0,
      dz = front ? -49 * side : 0;
    const inner = exit + 69,
      outer = 668;
    function component(id: MeshId) {
      const g = item(id, [100, -57, z]);
      if (side < 0) g.rotation.y = Math.PI;
      return g;
    }
    function carrier(g: Group) {
      const root = new T.Group();
      root.position.set(inner, dy, dz);
      root.quaternion.setFromUnitVectors(
        new T.Vector3(1, 0, 0),
        new T.Vector3(outer - inner, -dy, -dz).normalize(),
      );
      g.add(root);
      return root;
    }
    const shaft = component(front ? (left ? 'frontLeftShaft' : 'frontRightShaft') : 'rearShafts');
    const stub = new T.Group();
    shaft.add(stub);
    stub.position.set(exit, dy, dz);
    const innerRadius = front ? (left ? 17 : 13.4) : 22;
    sleeve(stub, -27, innerRadius, 65);
    cyl(stub, m.steel, 14, 0, 0, innerRadius, 24, 'x', 20);
    cyl(stub, m.al, 31, 0, 0, 37, 15, 'x', 18, innerRadius + 3);
    cyl(stub, m.steel, 54, 0, 0, 38, 34, 'x', 18);
    for (const { a, x, y } of radial(3, 36)) {
      box(stub, m.al, 50, x, y, 43, 9, 25, 4).rotation.x = a;
    }
    ring(stub, m.dark, 67, 0, 0, 41, 33, 7, 'x', 18);
    const clips = front ? (left ? 'frontLeftClip' : 'frontRightClips') : 'rearCirclips';
    for (const offset of front && !left ? [-55, -41, -21] : [-53]) {
      ring(
        component(clips),
        m.steel,
        exit + offset,
        dy,
        dz,
        innerRadius + 2.5,
        innerRadius - 0.2,
        2.5,
        'x',
        16,
      );
    }
    if (!front || left) {
      const guard = component(front ? 'frontDustShield' : 'rearDustRings');
      ring(guard, m.dark, exit + 5, dy, dz, 33, innerRadius + 0.3, 5, 'x', 22);
      ring(guard, m.trim, exit + 7, dy, dz, 34, 31, 9, 'x', 22);
    }
    const span = Math.hypot(outer - inner, dy, dz);
    const bar = carrier(shaft);
    cyl(bar, m.steel, span / 2, 0, 0, 13.2, span, 'x', 16);
    if (front) {
      cyl(bar, m.dark, span * 0.54, 0, 0, 24, 46, 'x', 20);
      for (const d of [-22, 22]) ring(bar, m.steel, span * 0.54 + d, 0, 0, 24.5, 14, 3, 'x', 18);
    }
    const innerBoot = component(front ? (left ? 'frontLeftBoot' : 'frontRightBoot') : 'rearInnerBoots');
    const outerBoot = front ? shaft : component('rearOuterBoots');
    boot(carrier(innerBoot), 0, 1, front);
    boot(carrier(outerBoot), span, -1, false);

    // Radial serrations and the open axial bore are visible with the
    // central screw hidden. Both hub types share the same spline profile.
    cyl(shaft, m.dark, 676, 0, 0, 44, 22, 'x', 24);
    cyl(shaft, m.steel, 695, 0, 0, 31, 20, 'x', 24, 44);
    cyl(shaft, m.light, 708, 0, 0, 30, 10, 'x', 24);
    for (const { x, y, a } of radial(24, 27)) box(shaft, m.steel, 713, x, y, 1.5, 6, 1.5).rotation.x = a;
    sleeve(shaft, 751.5, 15.5, 75);
    const bolt = fastener(
      front ? (left ? 'frontLeftHubBolt' : 'frontRightHubBolt') : 'rearHubBolts',
      [100 + side * 790, -57, z],
      [side, 0, 0],
      16,
      front ? 66 : 72,
    );
    ring(bolt, m.steel, 0, 2, 0, 20, 12, 4, 'y', 20);
    ring(bolt, m.dark, 0, 5, 0, 18, 14, 2, 'y', 20);
  }
  // The front inboard gaiters are smooth. The remaining boots are
  // concertina bellows with wide and narrow clamping bands.
  function boot(g: Group, x: number, sign: number, smooth: boolean) {
    const radius = smooth ? 42 : 40;
    const shell = new T.Group();
    g.add(shell);
    shell.position.x = x;
    if (sign < 0) shell.rotation.y = Math.PI;
    cyl(shell, m.rubber, 1, 0, 0, radius, 10, 'x', 20);
    if (smooth) {
      cyl(shell, m.rubber, 19, 0, 0, 37, 26, 'x', 20, radius);
      cyl(shell, m.rubber, 46, 0, 0, 22, 28, 'x', 20, 37);
    } else {
      for (let i = 0; i < 3; i++) {
        const r = radius - i * 6;
        cyl(shell, m.rubber, 10.5 + 18 * i, 0, 0, r + 2, 9, 'x', 18, r - 3);
        cyl(shell, m.rubber, 19.5 + 18 * i, 0, 0, r - 9, 9, 'x', 18, r + 2);
      }
    }
    cyl(shell, m.rubber, 65, 0, 0, 18, 11, 'x', 18);
    for (const [u, r] of [
      [0, radius],
      [66, 18],
    ]) {
      ring(shell, m.steel, u, 0, 0, r + 1.5, r - 0.15, 6, 'x', 18);
      box(shell, m.light, u, r + 1, 0, 7, 5, 11);
    }
  }
}
