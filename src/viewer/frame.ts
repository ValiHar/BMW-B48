import type { OrthographicCamera } from 'three';
import type { Parts } from './renderer.ts';
import type { Pose, Family, Panel } from './navigation.ts';
import { Vector3 as V } from 'three';
import { meshIds, parentOf, families, type BreakdownId } from '../catalog/index.ts';
import { position, compactView } from './motion.ts';
import { clamp, $ } from './ui.ts';
import { casingView, casingParts, casingTravel } from './casings.ts';
import { movingParts } from './crankMotion.ts';

export interface Layout extends Pose {
  W: number;
  H: number;
  landscape: boolean;
  mode: Panel;
  alone: string;
  hot: string;
  assembly: BreakdownId | '';
  family: Family | typeof casingView | '';
}
interface Frame extends Layout {
  parts: Parts;
  offsets: Record<string, V>;
  anchors: Record<string, V>;
  camera: OrthographicCamera;
  dock: HTMLElement;
  panel: HTMLElement;
  small: boolean;
  driving: boolean;
  selected: string;
}
// In the overview all descendants share their assembly transform, selection
// and label. In detail mode they move independently in engine coordinates.
export function frameModel({
  parts,
  offsets,
  camera,
  anchors,
  dock,
  panel,
  W,
  H,
  small,
  landscape,
  yaw,
  pitch,
  panX,
  panY,
  zoom,
  labels,
  mode,
  family,
  assembly,
  alone,
  selected,
  hot,
  progress,
  driving,
}: Frame) {
  const casings = family === casingView && !assembly && !alone && !driving;
  let compact = small && !landscape;
  const cos = Math.cos,
    sin = Math.sin,
    dir = new V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  const right = new V(cos(yaw), 0, -sin(yaw)),
    up = dir.clone().cross(right);
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  const visible = new Map<string, Parts[string]>();
  for (const mesh of meshIds) {
    const o = parts[mesh],
      root = parentOf[mesh],
      id = assembly ? mesh : root;
    // Frame the full travel at the rest pose so turning the shaft never moves the camera.
    o.visible = driving
      ? movingParts.has(mesh)
      : alone
        ? id === alone
        : assembly
          ? root === assembly
          : casings
            ? casingParts.has(mesh)
            : !family || (family !== casingView && families[family].some((member) => member === root));
    if (!o.visible) continue;
    visible.set(id, o);
    if (casings) {
      const travel = casingTravel[root];
      if (!travel) throw Error('Missing casing travel for ' + root);
      o.position.fromArray(travel).multiplyScalar(progress);
    } else position(o.position, id, driving ? 0 : progress, offsets[id]);
    // Rotate the free fasteners a little so the rear row is visible from the home camera.
    if (root === 'headbolts') o.rotation.y = 0;
    if (id === 'headbolts') {
      const k = clamp((progress - 0.94) / 0.06, 0, 1);
      o.rotation.y = 0.24 * k * k * (3 - 2 * k);
    }
    if (family && !casings && !assembly && !alone && !driving) compactView(id, o.position, progress);
    const b = o.geometry.boundingBox!;
    for (let i = 0; i < 8; i++) {
      let v = new V(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z)
        .applyQuaternion(o.quaternion)
        .add(o.position);
      let x = v.dot(right),
        y = v.dot(up);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    o.material.uniforms.emph.value = alone
      ? 0
      : selected
        ? selected === id
          ? 0.66
          : -0.45
        : hot === id
          ? 0.51
          : 0;
  }
  // Frame against the rendered controls, including safe area insets and
  // the two-line header on phones. A parts sheet should never cover its selection.
  const pad = compact ? 10 : landscape ? 12 : Math.max(14, 0.03 * W);
  const drawer = !!mode && !compact;
  const left = pad,
    rightEdge = drawer ? panel.offsetLeft - pad : W - pad;
  const top =
    $('header').offsetHeight +
    (!$('family').hidden ? (landscape ? 30 : compact ? 45 : 54) : compact ? 12 : landscape ? 8 : 20);
  let bottom = H - pad;
  if (mode === 'detail' && compact) bottom = panel.offsetTop - 14;
  else if (!small && (!mode || W >= 1000)) bottom = (alone ? $('return') : dock).offsetTop - 18;
  else if (!mode) bottom = (landscape ? (alone ? $('return') : dock) : $('tools')).offsetTop - 14;
  if (bottom < top + 80) bottom = top + 80;
  let usableH = Math.max(100, bottom - top),
    usableW = Math.max(150, rightEdge - left);
  let factor = alone ? 0.84 : compact && (family || assembly) && labels ? 0.91 : 1;
  if (!small && labels && !drawer && !alone && W >= 900) {
    const labelSpace = assembly ? Math.min(508, W * 0.46) : Math.min(414, W * 0.335);
    usableW = Math.min(usableW, W - labelSpace);
  }
  let scale = zoom * factor * Math.min(usableW / (maxX - minX), usableH / (maxY - minY));
  let midX = (rightEdge + left) * 0.5 + panX,
    midY = (top + bottom) * 0.5 + panY;
  let cx = (maxX + minX) * 0.5 - (midX - W * 0.5) / scale,
    cy = (maxY + minY) * 0.5 + (midY - H * 0.5) / scale;
  const target = right.clone().multiplyScalar(cx).addScaledVector(up, cy);
  camera.position.copy(target).addScaledVector(dir, 4800);
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.left = (-W * 0.5) / scale;
  camera.right = -camera.left;
  camera.top = (H * 0.5) / scale;
  camera.bottom = -camera.top;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  const coords: Record<string, [number, number]> = {};
  for (const [id, mesh] of visible) {
    const point = anchors[id].clone().applyQuaternion(mesh.quaternion).add(mesh.position).project(camera);
    coords[id] = [((point.x + 1) * W) / 2, ((1 - point.y) * H) / 2];
  }
  Object.assign($('shade').style, {
    left: midX + 'px',
    top: midY + (maxY - minY) * scale * 0.49 + 'px',
    width: Math.min(W, (maxX - minX) * scale * (alone ? 0.9 : 0.7)) + 'px',
    height: (alone ? 49 : 60) + 'px',
  });

  return { midX, midY, bw: (maxX - minX) * scale, bh: (maxY - minY) * scale, top, bottom, compact, coords };
}
