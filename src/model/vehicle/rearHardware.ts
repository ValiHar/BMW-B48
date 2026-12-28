import type { Group } from 'three';
import type { MeshId } from '../../catalog/index.ts';
import type { ModelTools } from '../model.ts';
import type { Point3 } from '../types.ts';

// One local coordinate system per supplied part. Small fasteners use a
// separate head and washer so that the specified shank length is preserved.
export function hardware({ unit, T, m, cyl, box, ring }: ModelTools) {
  function item(id: MeshId, origin: Point3) {
    const group = unit(id);
    group.position.fromArray(origin);
    return group;
  }
  function fastener(id: MeshId, seat: Point3, normal: Point3, diameter: number, length: number) {
    const root = item(id, seat);
    root.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...normal));
    const r = diameter / 2;
    cyl(root, m.steel, 0, -length / 2, 0, r, length, 'y', 10);
    cyl(root, m.light, 0, 0.14 * r, 0, r * 2, 0.28 * r, 'y', 12);
    cyl(root, m.steel, 0, 0.86 * r, 0, r * 1.72, 1.16 * r, 'y', 6);
    cyl(root, m.dark, 0, 1.45 * r, 0, r * 0.76, 0.16, 'y', 6);
    return root;
  }
  function sleeve(group: Group, x: number, radius: number, length: number) {
    ring(group, m.steel, x, 0, 0, radius - 1, 8.35, length, 'x', 18);
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI) / 9;
      box(
        group,
        m.light,
        x,
        (radius - 1) * Math.cos(a),
        (radius - 1) * Math.sin(a),
        length - 1,
        2,
        1.9,
      ).rotation.x = a;
    }
  }
  return { item, fastener, sleeve };
}

export function radial(n: number, r: number, phase = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i * 2 * Math.PI) / n;
    return { x: r * Math.cos(a), y: r * Math.sin(a), a };
  });
}
