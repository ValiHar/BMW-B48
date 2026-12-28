import type { OrthographicCamera } from 'three';
import type { Parts } from './renderer.ts';
import type { Pose, Family, Panel } from './navigation.ts';
import { Vector3 as V } from 'three';
import { meshIds, parentOf, type BreakdownId } from '../catalog/index.ts';
import { vehiclePosition } from './vehicleMotion.ts';
import { position, compactView } from './motion.ts';
import { clamp, $ } from './ui.ts';
import { casingView, casingTravel, casingParts } from './casings.ts';
import type { Groups } from './groups.ts';

export interface Layout extends Pose {
  W: number;
  H: number;
  landscape: boolean;
  mode: Panel;
  alone: string;
  assembly: BreakdownId | '';
  family: Family | typeof casingView | '';
}
interface Frame extends Layout {
  parts: Parts;
  offsets: Record<string, V>;
  groups: Groups;
  selected: string;
  camera: OrthographicCamera;
  dock: HTMLElement;
  panel: HTMLElement;
  small: boolean;
  driving: boolean;
}
// In the overview all descendants share their assembly transform. In detail
// mode they can move independently in engine coordinates.
export function frameModel({
  parts,
  offsets,
  camera,
  groups,
  selected,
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
  progress,
  driving,
}: Frame) {
  const casings = family === casingView && !assembly && !alone && !driving;
  const compact = small && !landscape;
  const cos = Math.cos,
    sin = Math.sin,
    dir = new V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  const right = new V(cos(yaw), 0, -sin(yaw)),
    up = dir.clone().cross(right);
  const emptyBounds = () => ({ minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
  const focus = emptyBounds(),
    context = emptyBounds();
  const opacity = alone ? 0 : groups.casingOpacity(progress);
  const visible = groups.visible;
  for (const mesh of meshIds) {
    const o = parts[mesh],
      root = parentOf[mesh],
      id = assembly ? mesh : root;
    // Frame the full travel at the rest pose so turning the shaft never moves the camera.
    const background = opacity > 0 && casingParts.has(mesh);
    o.visible = alone ? mesh === alone || root === alone : background || visible.has(mesh);
    if (!o.visible) continue;
    const foreground = selected === mesh || selected === root;
    o.material.uniforms.layer.value = background ? -1 : foreground ? 1 : 0;
    o.material.uniforms.opacity.value = background ? opacity : 1;
    const tint: V = o.material.uniforms.tint.value;
    const color = !alone && groups.colored && groups.colors.get(mesh);
    if (color) {
      const rgb = parseInt(color.slice(1), 16);
      tint.set(rgb >> 16, (rgb >> 8) & 255, rgb & 255).multiplyScalar(1 / 255);
    } else tint.set(0, 0, 0);
    if (background) o.position.set(0, 0, 0);
    else if (groups.route.kind === 'fahrzeug') vehiclePosition(o.position, root, progress);
    else if (casings) {
      const travel = casingTravel[root];
      if (!travel) throw Error('Missing casing travel for ' + root);
      o.position.fromArray(travel).multiplyScalar(progress);
    } else position(o.position, id, driving ? 0 : progress, offsets[id]);
    // Rotate the free fasteners a little so the rear row is visible from the home camera.
    if (root === 'headbolts') o.rotation.y = 0;
    if (id === 'headbolts' && groups.route.kind !== 'fahrzeug') {
      const k = clamp((progress - 0.94) / 0.06, 0, 1);
      o.rotation.y = 0.24 * k * k * (3 - 2 * k);
    }
    if (family && !casings && !assembly && !alone && !driving) compactView(id, o.position, progress);
    const bounds = background ? context : focus;
    const b = o.geometry.boundingBox!;
    for (let i = 0; i < 8; i++) {
      let v = new V(i & 1 ? b.min.x : b.max.x, i & 2 ? b.min.y : b.max.y, i & 4 ? b.min.z : b.max.z)
        .applyQuaternion(o.quaternion)
        .add(o.position);
      let x = v.dot(right),
        y = v.dot(up);
      bounds.minX = Math.min(bounds.minX, x);
      bounds.maxX = Math.max(bounds.maxX, x);
      bounds.minY = Math.min(bounds.minY, y);
      bounds.maxY = Math.max(bounds.maxY, y);
    }
  }
  // Fade the reference housing out of the framing too, without a camera jump.
  const blend = Math.min(1, opacity * 4);
  const minX = focus.minX + blend * Math.min(0, context.minX - focus.minX);
  const minY = focus.minY + blend * Math.min(0, context.minY - focus.minY);
  const maxX = focus.maxX + blend * Math.max(0, context.maxX - focus.maxX);
  const maxY = focus.maxY + blend * Math.max(0, context.maxY - focus.maxY);
  // Frame against the rendered controls, including safe area insets and
  // the two-line header on phones. A parts sheet should never cover its selection.
  const pad = compact ? 10 : landscape ? 12 : Math.max(14, 0.03 * W);
  const drawer = !!mode && !compact;
  const left = pad,
    rightEdge = drawer ? panel.offsetLeft - pad : W - pad;
  const top = $('scopeBar').hidden
    ? $('header').offsetHeight + 12
    : Math.ceil($('scopeBar').getBoundingClientRect().bottom) + (landscape ? 4 : compact ? 7 : 13);
  let bottom = H - pad;
  if ((mode === 'detail' || mode === 'tree') && compact) bottom = panel.offsetTop - 14;
  else if (!small && (!mode || W >= 1000)) bottom = (alone ? $('return') : dock).offsetTop - 18;
  else if (!mode) bottom = (landscape ? (alone ? $('return') : dock) : $('tools')).offsetTop - 14;
  if (bottom < top + 80) bottom = top + 80;
  let usableH = Math.max(100, bottom - top),
    usableW = Math.max(150, rightEdge - left);
  const factor = alone ? 0.84 : 1;
  if (compact && labels && !drawer && !alone && !mode)
    usableH = Math.max(80, usableH - Math.min(104, usableH * 0.28));
  if (!small && labels && !drawer && !alone && W >= 900) {
    const labelSpace =
      groups.route.kind === 'fahrzeug'
        ? Math.min(544, W * 0.405)
        : assembly
          ? Math.min(508, W * 0.46)
          : Math.min(414, W * 0.335);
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
  Object.assign($('shade').style, {
    left: midX + 'px',
    top: midY + (maxY - minY) * scale * 0.49 + 'px',
    width: Math.min(W, (maxX - minX) * scale * (alone ? 0.9 : 0.7)) + 'px',
    height: (alone ? 49 : 60) + 'px',
  });

  return { midX, midY, bw: (maxX - minX) * scale, bh: (maxY - minY) * scale, top, bottom, compact };
}
