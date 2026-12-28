import { Vector3, type OrthographicCamera } from 'three';
import { meshIds, type MeshId } from '../catalog/index.ts';
import type { Parts } from './renderer.ts';

export const cameraDistance = 4800;

// Capture what is actually on screen. Selecting another system mid-flight
// starts from that intermediate view, including its partially faded parts.
export function beginFocus(parts: Parts, camera: OrthographicCamera, exterior = 0) {
  const start = new Map<
    MeshId,
    { position: Vector3; tint: Vector3; turn: number; opacity: number; layer: number }
  >();
  for (const id of meshIds) {
    const mesh = parts[id];
    if (!mesh.visible) continue;
    const { tint, layer, opacity } = mesh.material.uniforms;
    start.set(id, {
      position: mesh.position.clone(),
      tint: tint.value.clone(),
      turn: mesh.rotation.y,
      opacity: opacity.value,
      layer: layer.value,
    });
  }
  const orientation = camera.quaternion.clone();
  const center = new Vector3(0, 0, -cameraDistance).applyQuaternion(orientation).add(camera.position);
  return { start, center, orientation, halfWidth: camera.right, fraction: 0, exterior };
}
export type FocusTransition = ReturnType<typeof beginFocus>;

// Run after fitting the destination. Outgoing meshes must not enlarge the
// bounds of the new system or cause a jump when their opacity reaches zero.
export function blendFocus(
  transition: FocusTransition,
  parts: Parts,
  camera: OrthographicCamera,
  target: Vector3,
) {
  const { start, center, orientation, fraction: t } = transition;
  for (const id of meshIds) {
    const mesh = parts[id];
    const before = start.get(id);
    const { opacity, layer, tint } = mesh.material.uniforms;
    if (!mesh.visible) {
      if (!before || t >= 1) continue;
      mesh.visible = true;
      mesh.position.copy(before.position);
      mesh.rotation.y = before.turn;
      tint.value.copy(before.tint);
      layer.value = before.layer;
      opacity.value = before.opacity * (1 - t);
    } else if (before) {
      mesh.position.lerp(before.position, 1 - t);
      mesh.rotation.y += (before.turn - mesh.rotation.y) * (1 - t);
      tint.value.lerp(before.tint, 1 - t);
      opacity.value += (before.opacity - opacity.value) * (1 - t);
    } else {
      opacity.value *= t;
      mesh.position.multiplyScalar(t);
      mesh.rotation.y *= t;
    }
  }
  // Interpolate the orthographic window in world units. A linear zoom
  // would crop the destination during large changes of magnification.
  const ratio = camera.top / camera.right;
  camera.right += (transition.halfWidth - camera.right) * (1 - t);
  camera.left = -camera.right;
  camera.top = camera.right * ratio;
  camera.bottom = -camera.top;
  camera.quaternion.slerp(orientation, 1 - t);
  camera.position
    .set(0, 0, cameraDistance)
    .applyQuaternion(camera.quaternion)
    .add(target.lerp(center, 1 - t));
}
