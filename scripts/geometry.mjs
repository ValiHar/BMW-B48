import { build } from '../src/model/model.js';
import { compact } from './compact.mjs';
import { meshIds } from '../src/catalog/index.js';
import { gzipSync } from 'node:zlib';
import { bake } from './bake.mjs';

// Each mesh stores counts, delta-encoded coordinates, normals, finishes,
// ambient occlusion and delta-encoded indices. See viewer/decode.js.
export function encode(preview = false, all = build()) {
  const data = [],
    toBake = [],
    b = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  for (let id of meshIds) {
    const { pos: p, normal: n, ind: k, mat: m } = compact(all[id]);
    if (
      !m.length ||
      k.length % 3 ||
      k.some((i) => i >= m.length) ||
      !p.every(Number.isFinite) ||
      !n.every(Number.isFinite)
    )
      throw Error(id);
    toBake.push(b(Uint32Array.of(m.length, k.length / 3)), b(p), b(n), b(k));
    data.push({ id, p, n, k, m });
  }
  const vertices = data.reduce((a, g) => a + g.m.length, 0);
  console.time('ambient occlusion');
  const ao = preview ? Buffer.alloc(vertices, 225) : bake(Buffer.concat(toBake), vertices);
  console.timeEnd('ambient occlusion');
  const out = [];
  let ix = 0;
  for (let { id, p, n, k, m } of data) {
    // The large planar casting triangles end inside reinforcing ribs. Preserve
    // some light on their exposed centres despite shadowed perimeter vertices.
    if (id === 'caseBase')
      for (let i = 0; i < m.length; i++) {
        if (n[3 * i] > 0.99 && p[i * 3] > 237 && p[i * 3] < 238.6) ao[ix + i] = Math.max(ao[ix + i], 198);
      }
    out.push(b(Uint32Array.of(m.length, k.length)));
    for (let j = 0; j < 3; j++) {
      let coords = new Int32Array(m.length),
        norm = new Int8Array(m.length),
        last = 0;
      for (let i = 0; i < m.length; i++) {
        const pos = Math.round(p[3 * i + j] * 64);
        coords[i] = pos - last;
        last = pos;
        norm[i] = Math.round(n[3 * i + j] * 127);
      }
      out.push(b(coords), b(norm));
    }
    let indexes = new Int32Array(k.length),
      last = 0;
    for (let i = 0; i < k.length; i++) {
      indexes[i] = k[i] - last;
      last = k[i];
    }
    out.push(b(m), ao.subarray(ix, ix + m.length), b(indexes));
    ix += m.length;
  }
  console.log(meshIds.length, 'meshes,', ix, 'vertices');
  return gzipSync(Buffer.concat(out), { level: preview ? 3 : 9 });
}
