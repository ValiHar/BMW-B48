import * as T from 'three';
import { materials } from '../src/model/materials.ts';
// Weld only vertices on the same part with the same normal & finish. 1 draw call per part.
export function compact(g: T.Group) {
  const pos: number[] = [],
    normal: number[] = [],
    mat: number[] = [],
    ind: number[] = [],
    lookup = new Map<number, number>(),
    cm = new T.Matrix3(),
    v = new T.Vector3(),
    n = new T.Vector3(),
    names = Object.keys(materials);
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    if (Array.isArray(o.material)) throw Error('Expected one finish per model mesh');
    const a: T.BufferGeometry = o.geometry,
      ps = a.attributes.position,
      ns = a.attributes.normal;
    cm.getNormalMatrix(o.matrixWorld);
    const mapped: number[] = [],
      mi = names.indexOf(o.material.name);
    if (mi < 0) throw Error('material ' + o.material.name);
    for (let i = 0; i < ps.count; i++) {
      v.fromBufferAttribute(ps, i).applyMatrix4(o.matrixWorld);
      n.fromBufferAttribute(ns, i).applyMatrix3(cm).normalize();
      let hash =
        ((Math.round(v.x * 100) * 73856093) ^
          (Math.round(v.y * 100) * 19349663) ^
          (Math.round(v.z * 100) * 83492791) ^
          (Math.round(n.x * 1000) * 351161) ^
          (Math.round(n.y * 1000) * 545579) ^
          (Math.round(n.z * 1000) * 125887) ^
          (mi * 6780319)) >>>
        0;
      let j = lookup.get(hash);
      while (
        j !== undefined &&
        (Math.abs(pos[3 * j] - v.x) > 0.01 ||
          Math.abs(pos[3 * j + 1] - v.y) > 0.01 ||
          Math.abs(pos[3 * j + 2] - v.z) > 0.01 ||
          mat[j] !== mi ||
          Math.abs(normal[3 * j] - n.x) > 0.001 ||
          Math.abs(normal[3 * j + 1] - n.y) > 0.001 ||
          Math.abs(normal[3 * j + 2] - n.z) > 0.001)
      )
        j = lookup.get(++hash);
      if (j === undefined) {
        j = mat.length;
        pos.push(v.x, v.y, v.z);
        normal.push(n.x, n.y, n.z);
        mat.push(mi);
        lookup.set(hash, j);
      }
      mapped.push(j);
    }
    if (a.index) for (let i of a.index.array) ind.push(mapped[i]);
    else for (let i of mapped) ind.push(i);
  });
  return {
    pos: new Float32Array(pos),
    normal: new Float32Array(normal),
    mat: new Uint8Array(mat),
    ind: new Uint32Array(ind),
  };
}
