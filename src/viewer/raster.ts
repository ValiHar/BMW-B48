import * as T from 'three';
import type { Exterior } from './exterior/render.ts';
import { side } from './lighting.ts';
// Fallback for environments where WebGL2 is disabled. The same Three.js meshes,
// camera and transforms are rasterized with a depth buffer in orthographic view.
let depth: Float32Array, frame: ImageData, owner: Uint16Array;
let shellPixels = new Uint32Array();
const buffers = new WeakMap<T.Object3D, Float32Array>();
// The same 8 × 8 coverage mask as the WebGL renderer. Test once per
// pixel, so the fade remains consistent even for deeply nested meshes.
const coverage = Float32Array.from({ length: 64 }, (_, i) => {
  const bayer = (shift: number) => {
    const x = (i >> shift) & 1,
      y = (i >> (3 + shift)) & 1;
    return 2 * (x ^ y) + y;
  };
  return (16 * bayer(0) + 4 * bayer(1) + bayer(2) + 0.5) / 64;
});
export function raster(
  ctx: CanvasRenderingContext2D,
  scene: T.Scene,
  cam: T.OrthographicCamera,
  atlas: Uint8Array,
  W: number,
  H: number,
  shell?: Exterior,
) {
  if (!frame || frame.width !== W || frame.height !== H) {
    frame = ctx.createImageData(W, H);
    depth = new Float32Array(W * H);
    owner = new Uint16Array(W * H);
  }
  depth.fill(-1e8);
  owner.fill(0);
  let out = frame.data;
  out.fill(0);
  let vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const amount = shell?.opacity.value ?? 0;
  if (amount > 0) {
    if (shellPixels.length !== W * H) shellPixels = new Uint32Array(W * H);
    else shellPixels.fill(0);
  }
  const batch = scene.children as T.Mesh<T.BufferGeometry, T.ShaderMaterial>[];
  for (let pass = 0; pass < batch.length + Number(amount > 0); pass++) {
    const overlay = pass === batch.length;
    const o = overlay ? shell!.mesh : batch[pass];
    if (!o.visible) continue;
    const layer: number = overlay ? 0 : o.material.uniforms.layer.value;
    const opacity: number = overlay ? 1 : o.material.uniforms.opacity.value;
    const fading = layer >= 0 && opacity < 1;
    const g = o.geometry,
      a = g.attributes,
      p = a.position.array,
      n = a.normal.array,
      oc = a.ao?.array,
      mt = a.finish.array,
      ix = g.index!.array;
    const q = new T.Matrix4().multiplyMatrices(vp, o.matrixWorld).elements,
      r = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld).elements;
    let v = buffers.get(o);
    if (!v) {
      v = new Float32Array(p.length * 2);
      buffers.set(o, v);
    }
    for (let i = 0, j = 0; i < p.length; i += 3, j += 6) {
      let x = p[i],
        y = p[i + 1],
        z = p[i + 2];
      v[j] = (q[0] * x + q[4] * y + q[8] * z + q[12] + 1) * W * 0.5;
      v[j + 1] = (1 - q[1] * x - q[5] * y - q[9] * z - q[13]) * H * 0.5;
      v[j + 2] = layer * 8192 - (q[2] * x + q[6] * y + q[10] * z + q[14]) * 4096;
      x = n[i];
      y = n[i + 1];
      z = n[i + 2];
      v[j + 3] = r[0] * x + r[4] * y + r[8] * z;
      v[j + 4] = r[1] * x + r[5] * y + r[9] * z;
      v[j + 5] = r[2] * x + r[6] * y + r[10] * z;
    }
    const { emph, code, tint } = o.material.uniforms;
    const emp: number = overlay ? 0 : emph.value,
      index: number = overlay || layer < 0 || fading ? 0 : code.value,
      color: T.Vector3 = tint?.value;
    for (let f = 0; f < ix.length; f += 3) {
      let ia = ix[f],
        ib = ix[f + 1],
        ic = ix[f + 2],
        i = ia * 6,
        j = ib * 6,
        k = ic * 6;
      let x = v[i],
        y = v[i + 1],
        dx = v[j] - x,
        dy = v[j + 1] - y,
        tx = v[k] - x,
        ty = v[k + 1] - y;
      let det = dx * ty - dy * tx;
      if (overlay ? Math.abs(det) < 0.00001 : det >= -0.00001) continue;
      const minx = Math.max(0, Math.ceil(Math.min(x, v[j], v[k]))),
        maxx = Math.min(W - 1, Math.floor(Math.max(x, v[j], v[k]))),
        miny = Math.max(0, Math.ceil(Math.min(y, v[j + 1], v[k + 1]))),
        maxy = Math.min(H - 1, Math.floor(Math.max(y, v[j + 1], v[k + 1])));
      const bm = mt[ia] * side * side;
      for (let py = miny; py <= maxy; py++) {
        for (let px = minx; px <= maxx; px++) {
          const b = ((px - x) * ty - (py - y) * tx) / det;
          if (b < -0.00001 || b > 1.00001) continue;
          const c = ((py - y) * dx - (px - x) * dy) / det,
            aa = 1 - b - c;
          if (c < -0.00001 || aa < -0.00001) continue;
          const z = aa * v[i + 2] + b * v[j + 2] + c * v[k + 2],
            l = py * W + px;
          if (z <= depth[l]) continue;
          if (fading && opacity < coverage[(py & 7) * 8 + (px & 7)]) continue;
          depth[l] = z;
          if (!overlay) owner[l] = index;
          const nx = v[i + 3] * aa + v[j + 3] * b + v[k + 3] * c,
            ny = v[i + 4] * aa + v[j + 4] * b + v[k + 4] * c,
            nz = v[i + 5] * aa + v[j + 5] * b + v[k + 5] * c;
          const sc =
            ((overlay && nz < 0 ? -1 : 1) * (side * 0.496)) / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-8);
          const idx = 4 * (bm + ((nx * sc + side * 0.5) | 0) + side * ((ny * sc + side * 0.5) | 0));
          if (overlay) {
            shellPixels[l] = idx + 1;
            continue;
          }
          const s = ((aa * oc[ia] + b * oc[ib] + c * oc[ic]) * 0.91) / 255 + 0.09;
          let cr = atlas[idx] * s,
            cg = atlas[idx + 1] * s,
            cb = atlas[idx + 2] * s;
          if (layer < 0) {
            out[4 * l] = 28 + 0.54 * cr;
            out[4 * l + 1] = 46 + 0.54 * cg;
            out[4 * l + 2] = 48 + 0.54 * cb;
            out[4 * l + 3] = 255 * opacity;
            continue;
          }
          if (color.x > 0) {
            const light = 255 * 0.27 + 0.96 * (0.3 * cr + 0.55 * cg + 0.15 * cb);
            cr += 0.76 * (color.x * light - cr);
            cg += 0.76 * (color.y * light - cg);
            cb += 0.76 * (color.z * light - cb);
          }
          if (emp < 0) {
            cr += (cr - 18) * emp;
            cg += (cg - 34) * emp;
            cb += (cb - 35) * emp;
          }
          if (emp > 0) {
            const hot = 135 + cr * 0.69;
            cr += (hot * 0.52 - cr) * emp;
            cg += (hot - cg) * emp;
            cb += (hot * 0.87 - cb) * emp;
          }
          out[4 * l] = cr;
          out[4 * l + 1] = cg;
          out[4 * l + 2] = cb;
          out[4 * l + 3] = 255;
        }
      }
    }
  }
  // Composite the nearest exterior fragment once. Keep the underlying
  // ID buffer untouched so labels and picking work right through the skin.
  if (shell && amount > 0) {
    for (let i = 0; i < shellPixels.length; i++) {
      const index = shellPixels[i] - 1;
      if (index < 0) continue;
      const weight = shell.atlas[index + 3] / 51;
      const alpha = (amount * weight) / (1 + amount * (weight - 1));
      const j = 4 * i;
      const base = (out[j + 3] * (1 - alpha)) / 255;
      const sum = base + alpha;
      for (let k = 0; k < 3; k++) out[j + k] = (shell.atlas[index + k] * alpha + out[j + k] * base) / sum;
      out[j + 3] = 255 * sum;
    }
  }
  ctx.putImageData(frame, 0, 0);
  return { owner, width: W, height: H };
}
