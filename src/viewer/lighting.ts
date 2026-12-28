import { materials } from '../model/materials.ts';
export const side = 192,
  nmat = Object.keys(materials).length;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
export function studio(palette: readonly (readonly [number, number])[] = Object.values(materials)) {
  // Procedural matcaps in display RGB: broad overhead panels, vertical light strips,
  // an underlit rim, and a warm bounce coming from the left.
  const pixels = new Uint8Array(side * side * palette.length * 4);
  const lob = (v: number, r: number) => Math.exp((-v * v) / (r * r)),
    glow = (v: number, k: number) => Math.pow(Math.max(0, v), k);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      let x = (2 * (i + 0.5)) / side - 1,
        y = (2 * (j + 0.5)) / side - 1,
        z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      let rx = 2 * z * x,
        ry = 2 * z * y,
        rz = 2 * z * z - 1;
      let key = Math.max(0, -0.52 * x + 0.76 * y + 0.39 * z),
        fill = Math.max(0, 0.84 * x + 0.45 * y + 0.28 * z);
      let sky = 0.42 + 0.54 * key + 0.25 * fill + 0.16 * z + 0.12 * y;
      let vertical = glow(0.82 * rx + 0.35 * ry + 0.45 * rz, 9),
        shine = glow(-0.57 * rx + 0.72 * ry + 0.39 * rz, 9);
      let edge = glow(1 - z, 3),
        v = ry + 0.2 * rx;
      let env =
        0.44 +
        0.28 * ry +
        0.1 * rz -
        0.31 * lob(v + 0.34, 0.284) +
        0.31 * lob(v - 0.84, 0.18) +
        0.78 * lob(v - 0.31, 0.13) * (0.67 - 0.29 * rx) +
        0.61 * lob(v + 0.86, 0.098) +
        0.37 * lob(rx + 0.91, 0.066) +
        0.69 * lob(rx - 0.94, 0.062);
      let k = (j * side + i) * 4;
      for (let [c, met] of palette) {
        let d = sky * (1 - met) + env * met;
        let hi =
          (0.065 + met * 0.77) * (vertical * 0.82 + shine) +
          edge * (0.24 + met * 0.31) +
          0.16 * glow(0.7 * x + 0.69 * y + 0.17 * z, 13);
        pixels[k] = clamp((c >>> 16) * d + hi * 255 + 5 * key, 0, 255);
        pixels[k + 1] = clamp(((c >>> 8) & 255) * d + hi * 255 + 1, 0, 255);
        pixels[k + 2] = clamp((c & 255) * d + hi * 252 + 5 * fill, 0, 255);
        pixels[k + 3] = 255;
        k += 4 * side * side;
      }
    }
  return pixels;
}
