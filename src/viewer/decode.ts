import * as T from 'three';
import { materials } from '../model/materials.ts';
import { meshIds } from '../catalog/index.ts';

// Binary layout is written by scripts/geometry.ts. Extraction stays independent
// of the DOM so the same decoder runs in the model round-trip tests.
export function decodeGeometry(bytes: DataView) {
  let idx = 0;
  const read = (n: number, step: number) => {
    let o = idx;
    idx += n * step;
    return o;
  };

  const geometries: Record<string, T.BufferGeometry> = {};
  const materialCount = Object.keys(materials).length;
  for (const id of meshIds) {
    let n = bytes.getUint32(read(1, 4), true),
      t = bytes.getUint32(read(1, 4), true);
    let pos = new Float32Array(n * 3),
      nor = new Float32Array(n * 3),
      ind = new Uint32Array(t);
    for (let j = 0; j < 3; j++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += bytes.getInt32(read(1, 4), true);
        pos[i * 3 + j] = sum / 64;
      }
      for (let i = 0; i < n; i++) nor[i * 3 + j] = bytes.getInt8(read(1, 1)) / 127;
    }
    const mt = new Uint8Array(bytes.buffer, bytes.byteOffset + read(n, 1), n),
      ao = new Uint8Array(bytes.buffer, bytes.byteOffset + read(n, 1), n);
    for (let i = 0, last = 0; i < t; i++) {
      last = last + bytes.getInt32(read(1, 4), true);
      ind[i] = last;
    }
    if (!n || !t || t % 3 || ind.some((k) => k >= n)) throw Error('Geometrie ' + id);
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('finish', new T.BufferAttribute(mt, 1));
    g.setAttribute('ao', new T.BufferAttribute(ao, 1, true));
    g.setIndex(new T.BufferAttribute(ind, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();

    if (mt.some((v) => v >= materialCount)) throw Error('Material ' + id);
    geometries[id] = g;
  }
  if (idx !== bytes.byteLength) throw Error('Unexpected mesh data');
  return geometries;
}
