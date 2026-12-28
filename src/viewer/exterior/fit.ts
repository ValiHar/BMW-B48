import type { Parts } from '../renderer.ts';
import { frontPoint } from './profile.ts';

// The standalone front module ends at world Z=875. On the assembled U11
// the 875 mm overhang starts at the front axle (Z=-163). Fit the radiator
// stack and bumper together, wrapping the beam ends inside the corners.
// Keep the original buffers for every other view and for part selection.
export function frontFit(parts: Parts) {
  const start = 380;
  const changes = Object.values(parts)
    .filter((mesh) => mesh.geometry.boundingBox!.max.z > start)
    .map((mesh) => {
      const original = mesh.geometry;
      const source = original.attributes.position;
      const fitted = original.clone();
      const target = fitted.attributes.position;
      const shift = new Float32Array(source.count);
      for (let i = 0; i < source.count; i++) {
        const z = source.getZ(i);
        if (z <= start) continue;
        const limit = Math.max(start + 10, frontPoint(source.getX(i) - 100, 600)[2] - 163 - 53);
        shift[i] = ((875 - limit) * (z - start)) / (875 - start);
      }
      return { mesh, original, source, fitted, target, shift };
    });
  let previous = 0;
  return (amount: number) => {
    if (amount === previous) return;
    previous = amount;
    for (const { mesh, original, source, fitted, target, shift } of changes) {
      mesh.geometry = amount ? fitted : original;
      if (!amount) continue;
      for (let i = 0; i < shift.length; i++) if (shift[i]) target.setZ(i, source.getZ(i) - amount * shift[i]);
      target.needsUpdate = true;
      fitted.computeBoundingBox();
      fitted.computeBoundingSphere();
    }
  };
}
