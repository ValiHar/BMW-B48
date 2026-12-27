import type { Axis, Finish, Palette, Point3 } from './types.ts';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Geometry helpers use millimetres. Axial solids are centred on the
// given point. Extrusions start at local Z=0 and extend in +Z.
export function primitives(m: Palette) {
  function add(g: T.Group, geo: T.BufferGeometry, mat: Finish, x: number, y: number, z: number, axis?: Axis) {
    const b = new T.Mesh(geo, mat);
    b.position.set(x, y, z);
    if (axis === 'x') b.rotation.z = -Math.PI / 2;
    if (axis === 'z') b.rotation.x = Math.PI / 2;
    g.add(b);
    return b;
  }
  function box(
    g: T.Group,
    c: Finish,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return add(
      g,
      r ? new RoundedBoxGeometry(w, h, d, 1, Math.min(w / 2, h / 2, d / 2, r)) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function cyl(
    g: T.Group,
    c: Finish,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    a: Axis = 'y',
    n = 32,
    b = r,
  ) {
    return add(g, new T.CylinderGeometry(r, b, h, n), c, x, y, z, a);
  }
  function ring(
    g: T.Group,
    c: Finish,
    x: number,
    y: number,
    z: number,
    r: number,
    ri: number,
    h: number,
    a: Axis = 'y',
    n = 40,
  ) {
    const o = new T.Shape();
    o.absarc(0, 0, r, 0, Math.PI * 2, false);
    let q = new T.Path();
    q.absarc(0, 0, ri, 0, Math.PI * 2, true);
    o.holes.push(q);
    const geo = new T.ExtrudeGeometry(o, {
      depth: h,
      steps: c === m.cast ? Math.ceil(h / 14) : 1,
      curveSegments: n / 2,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -h / 2);
    geo.rotateX(-Math.PI / 2);
    const N = geo.attributes.normal,
      P = geo.attributes.position;
    for (let i = 0; i < N.count; i++)
      if (Math.abs(N.getY(i)) < 0.5) {
        let v = P.getX(i),
          w = P.getZ(i),
          len = Math.hypot(v, w);
        let s = len > (r + ri) / 2 ? 1 : -1;
        N.setXYZ(i, (s * v) / len, 0, (s * w) / len);
      }
    return add(g, geo, c, x, y, z, a);
  }
  function pipe(g: T.Group, c: Finish, p: Point3[], r: number) {
    return add(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(p.map((d) => new T.Vector3(...d))),
        Math.max(10, p.length * 4),
        r,
        12,
        false,
      ),
      c,
      0,
      0,
      0,
    );
  }
  function bolt(g: T.Group, x: number, y: number, z: number, a: Axis = 'y', s = 5, sign = 1) {
    function d(c: Finish, off: number, r: number, h: number, n: number) {
      return cyl(
        g,
        c,
        x + (a === 'x' ? off * sign : 0),
        y + (a === 'y' ? off * sign : 0),
        z + (a === 'z' ? off * sign : 0),
        r,
        h,
        a,
        n,
      );
    }
    d(m.steel, -0.28 * s, 1.22 * s, 0.25 * s, 14);
    d(m.dark, 0.375 * s, 0.55 * s, 0.03 * s, 6);
    return d(m.light, 0, s, 0.74 * s, 6);
  }
  function extrude(g: T.Group, c: Finish, shape: T.Shape, depth: number, r = 0) {
    return add(
      g,
      new T.ExtrudeGeometry(shape, {
        depth,
        steps: c === m.cast ? Math.ceil(depth / 14) : 1,
        bevelEnabled: !!r,
        bevelSegments: 2,
        bevelThickness: r,
        bevelSize: r,
        curveSegments: 5,
      }),
      c,
      0,
      0,
      0,
    );
  }
  return { box, cyl, ring, pipe, bolt, extrude };
}
