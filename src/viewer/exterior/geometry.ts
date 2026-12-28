import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

export type Point = [number, number, number];
export const finishes = [
  'paint',
  'glass',
  'trim',
  'bright',
  'rubber',
  'alloy',
  'light',
  'red',
  'seam',
] as const;
export type Finish = (typeof finishes)[number];

// Single indexed drawing for both renderers, separate from the parts catalogue.
// Coordinates start at ground level on the front axle centreline. Convert
// once to the mechanical model's millimetres, where the hubs sit at Y=-57.
export class Shell {
  private positions: number[] = [];
  private styles: number[] = [];
  private indices: number[] = [];
  private smooth: [number, Point][] = [];
  private vertex([x, y, z]: Point, style: number) {
    this.positions.push(x + 100, y - 410, z - 163);
    this.styles.push(style);
  }
  grid(
    finish: Finish,
    nu: number,
    nv: number,
    point: (u: number, v: number) => Point,
    normal?: (p: Point) => Point,
  ) {
    const style = finishes.indexOf(finish);
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const n = this.styles.length;
        const p = point(i / nu, j / nv);
        this.vertex(p, style);
        if (normal) this.smooth.push([n, normal(p)]);
        if (i && j) this.indices.push(n - nu - 2, n - nu - 1, n, n - nu - 2, n, n - 1);
      }
  }
  face(finish: Finish, points: Point[]) {
    const style = finishes.indexOf(finish),
      start = this.styles.length;
    for (const p of points) this.vertex(p, style);
    for (let i = 2; i < points.length; i++) this.indices.push(start, start + i - 1, start + i);
  }
  // Parallel transport keeps thin trim and window reveals from twisting.
  tube(finish: Finish, points: Point[], radius: number, closed = false, sides = 6) {
    const path = points
      .map((p) => new Vector3(...p))
      .filter((p, i, a) => !i || p.distanceToSquared(a[i - 1]) > 1e-8);
    if (closed && path.length > 1 && path[0].distanceToSquared(path.at(-1)!) < 1e-8) path.pop();
    const n = path.length;
    if (n < 2) return;
    const style = finishes.indexOf(finish),
      start = this.styles.length;
    const u = new Vector3(),
      v = new Vector3(),
      t = new Vector3();
    for (let i = 0; i < n; i++) {
      t.subVectors(path[i + 1] ?? path[closed ? 0 : i], path[i - 1] ?? path[closed ? n - 1 : i]).normalize();
      if (!i || Math.abs(u.dot(t)) > 0.999)
        u.set(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0);
      v.crossVectors(t, u).normalize();
      u.crossVectors(v, t);
      for (let j = 0; j < sides; j++) {
        const a = (j * 2 * Math.PI) / sides;
        const p = path[i]
          .clone()
          .addScaledVector(u, radius * Math.cos(a))
          .addScaledVector(v, radius * Math.sin(a));
        this.vertex(p.toArray(), style);
        if (!closed && i === n - 1) continue;
        const k = start + i * sides,
          next = start + ((i + 1) % n) * sides,
          r = (j + 1) % sides;
        this.indices.push(k + j, k + r, next + r, k + j, next + r, next + j);
      }
    }
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    g.setAttribute('finish', new Float32BufferAttribute(this.styles, 1));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const n = new Vector3();
    for (const [index, direction] of this.smooth) {
      n.set(...direction).normalize();
      g.attributes.normal.setXYZ(index, n.x, n.y, n.z);
    }
    g.computeBoundingBox();
    return g;
  }
}
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const samples = (n: number, point: (t: number) => Point) =>
  Array.from({ length: n + 1 }, (_, i) => point(i / n));
