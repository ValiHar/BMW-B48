import type { Group } from 'three';
import type { Point2 } from '../types.ts';
import type { ClimateTools } from './climate.ts';

// A section gives its centre and the two outside dimensions. A hollow
// loft preserves rectangular outlets, even where an adapter turns down.
export type Section = [x: number, y: number, z: number, width: number, height: number];
export function duct(
  { T, m, frame, extrude }: ClimateTools,
  parent: Group,
  sections: Section[],
  vertical: boolean | 'parallel' = false,
) {
  const vertices: number[] = [],
    indices: number[] = [];
  const path = sections.map(([x, y, z]) => new T.Vector3(x, y, z));
  const count = path.length;
  const normal = vertical === true ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
  function quad(a: number, b: number, c: number, d: number) {
    indices.push(a, b, c, a, c, d);
  }
  for (const [i, p] of path.entries()) {
    // A short offset boot has parallel flanges: follow the fixed
    // firewall normal instead of folding the inside of a tight bend.
    const forward =
      vertical === 'parallel'
        ? new T.Vector3(0, 0, -1)
        : path[Math.min(count - 1, i + 1)]
            .clone()
            .sub(path[Math.max(0, i - 1)])
            .normalize();
    const u =
      vertical === true
        ? normal.clone().addScaledVector(forward, -normal.dot(forward)).normalize()
        : normal.clone().cross(forward).normalize();
    const v = forward.clone().cross(u).normalize();
    const [, , , w, h] = sections[i];
    for (const thickness of [0, 2.7]) {
      const x = w / 2 - thickness,
        y = h / 2 - thickness,
        b = Math.min(8, y * 0.4, x * 0.4);
      const points: Point2[] = [
        [-x, -y + b],
        [-x + b, -y],
        [x - b, -y],
        [x, -y + b],
        [x, y - b],
        [x - b, y],
        [-x + b, y],
        [-x, y - b],
      ];
      for (const [a, d] of points) {
        const point = p.clone().addScaledVector(u, a).addScaledVector(v, d);
        vertices.push(point.x, point.y, point.z);
      }
    }
    for (let k = 0; k < 8; k++) {
      const a = i * 16 + k,
        b = i * 16 + ((k + 1) % 8);
      if (i < count - 1) {
        quad(a, b, b + 16, a + 16);
        quad(a + 8, a + 24, b + 24, b + 8);
      }
      if (i === 0) quad(a, a + 8, b + 8, b);
      if (i === count - 1) quad(a, b, b + 8, a + 8);
    }
    // Rolled perimeter at a mating flange or an open mouth.
    if (i === 0 || i === count - 1) {
      const lip = extrude(parent, m.trimEdge, frame(w + 6, h + 6, 5, 8), 6);
      lip.position.copy(p);
      lip.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u, v, forward));
      lip.position.addScaledVector(forward, -3);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  parent.add(new T.Mesh(geo, m.black));
}
