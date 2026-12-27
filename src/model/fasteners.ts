import type { Group } from 'three';
import type { BaseTools } from './model.ts';
import type { Point3 } from './types.ts';

// The mounting point is the underside of the head. All screws are built
// along local +Y, then turned as a unit so the shank runs into the seat.
export function fasteners({ T, cyl, ring, m }: BaseTools) {
  const up = new T.Vector3(0, 1, 0);
  function screw(
    parent: Group,
    seat: Point3,
    normal: Point3,
    diameter: number,
    length: number,
    pitch?: number,
  ) {
    const root = new T.Group();
    root.position.fromArray(seat);
    root.quaternion.setFromUnitVectors(up, new T.Vector3(...normal).normalize());
    parent.add(root);
    const r = diameter / 2;
    cyl(root, m.steel, 0, -length / 2, 0, r * 0.89, length, 'y', 16);
    // A continuous crest on the threaded portion when a pitch is specified.
    if (pitch) {
      const turns = Math.floor((length - 1) / pitch);
      const points = [];
      for (let i = 0; i <= turns * 10; i++) {
        const a = (i * Math.PI) / 5;
        points.push(
          new T.Vector3(0.94 * r * Math.cos(a), -length + 0.5 + (i * pitch) / 10, 0.94 * r * Math.sin(a)),
        );
      }
      const crest = new T.TubeGeometry(new T.CatmullRomCurve3(points), turns * 10, pitch * 0.23, 5, false);
      root.add(new T.Mesh(crest, m.light));
    } else {
      cyl(root, m.steel, 0, -length * 0.53, 0, r, length * 0.9, 'y', 16);
    }
    cyl(root, m.light, 0, 0.12 * r, 0, r * 1.61, 0.24 * r, 'y', 20);
    cyl(root, m.steel, 0, 0.68 * r, 0, r * 1.38, 0.9 * r, 'y', 20);
    ring(root, m.light, 0, 1.14 * r, 0, r * 1.34, r * 0.8, 0.16 * r, 'y', 20);
    cyl(root, m.void, 0, 1.14 * r, 0, r * 0.78, r * 0.05, 'y', 12);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      cyl(
        root,
        m.steel,
        0.76 * r * Math.sin(a),
        1.16 * r,
        0.76 * r * Math.cos(a),
        0.18 * r,
        0.13 * r,
        'y',
        6,
      );
    }
    return root;
  }
  return { screw };
}
