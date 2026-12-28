import type { Group } from 'three';
import type { ModelTools } from '../model.ts';
import type { Finish, Point3 } from '../types.ts';

// Shared takeoffs at the two front junctions in the installed vehicle.
export const rightFront: Point3 = [-435, 311, -442];
export const leftFront: Point3 = [629, 311, -442];

// Tape wraps use distances along the curve and follow its local tangent.
export function loomRun({ T, m, pipe, cyl }: ModelTools) {
  const up = new T.Vector3(0, 1, 0);
  return (loom: Group, points: Point3[], radius: number, wraps: number[] = [], finish: Finish = m.rubber) => {
    const cable = pipe(loom, finish, points, radius);
    if (!(cable.geometry instanceof T.TubeGeometry)) throw Error('Expected cable tube');
    const curve = cable.geometry.parameters.path;
    for (const t of wraps) {
      const centre = curve.getPointAt(t),
        axis = curve.getTangentAt(t);
      for (const d of [-4, 0, 4]) {
        const p = centre.clone().addScaledVector(axis, d);
        const band = cyl(loom, d ? m.trimEdge : m.dark, p.x, p.y, p.z, radius + (d ? 0.9 : 1.55), 4, 'y', 14);
        band.quaternion.setFromUnitVectors(up, axis);
      }
    }
  };
}
