import type { Group, Path, Shape, Vector2 } from 'three';
import type { BaseTools } from './model.ts';
import type { Point2, Finish } from './types.ts';

// Shared casting profiles. A shelf lies in XZ, a face in XY, an end in ZY.
// The radius rounds the sketch corners, independently of the edge bevel.
export function profiles({ T, extrude }: BaseTools) {
  const pi = Math.PI,
    tau = 2 * pi;
  function poly(points: Point2[], r?: number, hole?: false): Shape;
  function poly(points: Point2[], r: number, hole: true): Path;
  function poly(points: Point2[], r = 0, hole = false) {
    const p = points.map((a) => new T.Vector2(...a)),
      n = p.length;
    // Keep inside walls facing the opening, including mirrored clockwise outlines.
    if (T.ShapeUtils.isClockWise(p) === hole) p.reverse();
    const q = hole ? new T.Path() : new T.Shape();
    const f = (v: Vector2, d: Vector2) => v.clone().lerp(d, Math.min(0.48, r / v.distanceTo(d)));
    p.forEach((v, i) => {
      const a = f(v, p[(i + n - 1) % n]),
        b = f(v, p[(i + 1) % n]);
      q[i ? 'lineTo' : 'moveTo'](a.x, a.y);
      if (r) q.quadraticCurveTo(v.x, v.y, b.x, b.y);
    });
    q.closePath();
    return q;
  }
  function hole(q: Shape, x: number, y: number, a: number, b = a, n = 20) {
    q.holes.push(
      poly(
        Array.from({ length: n }, (_, i) => [
          x + a * Math.cos((i * tau) / n),
          y + b * Math.sin((i * tau) / n),
        ]),
        0,
        true,
      ),
    );
  }
  function shelf(g: Group, mat: Finish, q: Shape, y: number, h: number, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.rotation.x = pi / 2;
    mesh.position.y = y + h;
    return mesh;
  }
  function face(g: Group, mat: Finish, q: Shape, z: number, h: number, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.position.z = z;
    return mesh;
  }
  function across(g: Group, mat: Finish, q: Shape, x: number, h: number, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.rotation.y = -pi / 2;
    mesh.position.x = x + h / 2;
    return mesh;
  }

  function slot(q: Shape, x: number, z: number, width: number, height: number, r = 3) {
    const a = width / 2,
      b = height / 2;
    q.holes.push(
      poly(
        [
          [x - a, z - b],
          [x + a, z - b],
          [x + a, z + b],
          [x - a, z + b],
        ],
        r,
        true,
      ),
    );
  }
  return { poly, hole, shelf, face, across, slot };
}
