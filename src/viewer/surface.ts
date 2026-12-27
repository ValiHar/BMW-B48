import { meshIds, parentOf, type PartId } from '../catalog/index.ts';

export interface Surface {
  width: number;
  height: number;
  // Pixel order is top to bottom. Zero is background, other values are 1-based mesh indices.
  owner: Uint16Array;
}

export interface Mark {
  id: PartId;
  x: number;
  y: number;
  area: number;
}

export function markerPositions(
  surface: Surface,
  individual: boolean,
  W: number,
  H: number,
  top: number,
  bottom: number,
) {
  const { width: w, height: h, owner } = surface;
  const keys = new Map<PartId, number>();
  const patches: (Mark & { sumX: number; sumY: number; score: number })[] = [];
  const lookup = new Uint16Array(meshIds.length + 1);
  meshIds.forEach((mesh, i) => {
    const id = individual ? mesh : parentOf[mesh];
    if (!keys.has(id))
      keys.set(id, patches.push({ id, x: 0, y: 0, area: 0, sumX: 0, sumY: 0, score: -Infinity }));
    lookup[i + 1] = keys.get(id)!;
  });
  const image = new Uint16Array(w * h),
    margin = new Uint16Array(w * h);
  const first = Math.max(1, Math.ceil((top * h) / H)),
    last = Math.min(h - 1, Math.floor((bottom * h) / H));
  // Group adjacent members before measuring distance to the edge of a visible
  // patch. A hollow pulley or a loop of cable need not contain its centroid.
  for (let y = first; y < last; y++)
    for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
      const key = lookup[owner[i]];
      if (!key) continue;
      image[i] = key;
      const s = patches[key - 1];
      s.area++;
      s.sumX += x;
      s.sumY += y;
      if (image[i - 1] === key && image[i - w] === key)
        margin[i] = 1 + Math.min(margin[i - 1], margin[i - w]);
    }
  for (let y = last - 1; y >= first; y--)
    for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) {
      const key = image[i];
      if (!key) continue;
      const s = patches[key - 1];
      margin[i] =
        image[i + 1] === key && image[i + w] === key
          ? Math.min(margin[i], 1 + Math.min(margin[i + 1], margin[i + w]))
          : 0;
      const score = Math.min(margin[i], 10) - 0.055 * Math.hypot(x - s.sumX / s.area, y - s.sumY / s.area);
      if (score > s.score) {
        s.score = score;
        s.x = ((x + 0.5) * W) / w;
        s.y = ((y + 0.5) * H) / h;
      }
    }
  return patches.filter((p) => p.area >= 3).sort((a, b) => b.area - a.area);
}

// Resolve thin leads on touch screens using only pixels in front of the depth buffer.
export function nearby(surface: Surface, x: number, y: number, W: number, H: number, radius: number) {
  const { width: w, height: h, owner } = surface;
  const u = x * w,
    v = y * h,
    dx = Math.ceil((radius * w) / W),
    dy = Math.ceil((radius * h) / H);
  let nearest = radius ** 2,
    index = 0;
  for (let j = Math.max(0, Math.floor(v) - dy); j <= Math.min(h - 1, Math.floor(v) + dy); j++) {
    for (let i = Math.max(0, Math.floor(u) - dx); i <= Math.min(w - 1, Math.floor(u) + dx); i++) {
      const n = owner[j * w + i];
      if (!n) continue;
      const d = (((i + 0.5 - u) * W) / w) ** 2 + (((j + 0.5 - v) * H) / h) ** 2;
      if (d < nearest) {
        nearest = d;
        index = n;
      }
    }
  }
  return meshIds[index - 1] ?? '';
}
