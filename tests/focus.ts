import assert from 'node:assert/strict';
import { BoxGeometry, Mesh, OrthographicCamera, ShaderMaterial, Vector3 } from 'three';
import { meshIds } from '../src/catalog/index.ts';
import { beginFocus, type FocusTransition } from '../src/viewer/focus.ts';
import { exterior } from '../src/viewer/exterior/render.ts';
import { frameModel, shellFade } from '../src/viewer/frame.ts';
import { Groups } from '../src/viewer/groups.ts';
import { positions } from '../src/viewer/motion.ts';
import { initialPose, overview } from '../src/viewer/navigation.ts';
import type { Parts } from '../src/viewer/renderer.ts';

// Use asymmetric bounds so fitting the whole chassis in place of the
// selected assembly gives a measurably different camera.
const car = new BoxGeometry(1600, 900, 4200).translate(100, 120, -1300);
const transmission = new BoxGeometry(420, 390, 350).translate(350, 60, 10);
car.computeBoundingBox();
transmission.computeBoundingBox();
const full = new Groups(overview);
const gearbox = new Groups({ kind: 'system', id: 'getriebe' });
const parts: Parts = {};
for (const id of meshIds) {
  const uniforms = { opacity: { value: 1 }, layer: { value: 0 }, tint: { value: new Vector3() } };
  parts[id] = new Mesh(gearbox.all.includes(id) ? transmission : car, new ShaderMaterial({ uniforms }));
}
const offsets = positions(parts);
const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 12000);
const control = {
  getBoundingClientRect: () => ({ bottom: 110 }),
  offsetTop: 770,
  style: {},
} as unknown as HTMLElement;
Object.assign(globalThis, { document: { getElementById: () => control } });
const shell = exterior();
function draw(groups: Groups, transition?: FocusTransition, opacitySetting = 0, progress = 0) {
  frameModel({
    ...initialPose(groups.route),
    W: 1280,
    shell,
    opacitySetting,
    progress,
    H: 830,
    small: false,
    landscape: false,
    driving: false,
    family: '',
    assembly: '',
    alone: '',
    mode: '',
    selected: '',
    parts,
    groups,
    offsets,
    camera,
    dock: control,
    panel: control,
    ...(transition && { transition }),
  });
}
function sameCamera(previous: FocusTransition) {
  const now = beginFocus(parts, camera);
  assert(now.center.distanceTo(previous.center) < 1e-8);
  assert(Math.abs(now.halfWidth - previous.halfWidth) < 1e-8);
  assert(Math.abs(now.orientation.dot(previous.orientation)) > 1 - 1e-8);
}

draw(full);
const approach = beginFocus(parts, camera);
draw(gearbox, approach);
sameCamera(approach);
approach.fraction = 0.5;
draw(gearbox, approach);
const half = beginFocus(parts, camera);
assert.equal(half.start.get('gearboxBody')?.opacity, 1);
assert.equal(half.start.get('hoodSkin')?.opacity, 0.5);
// Reversing immediately should preserve the last frame.
draw(full, half);
sameCamera(half);
assert.equal(parts.hoodSkin.material.uniforms.opacity.value, 0.5);
half.fraction = 1;
draw(full, half);
sameCamera(approach);
assert.equal(parts.hoodSkin.material.uniforms.opacity.value, 1);

approach.fraction = 1;
draw(gearbox, approach);
const isolated = beginFocus(parts, camera);
assert(isolated.halfWidth < half.halfWidth && half.halfWidth < approach.halfWidth);
assert.deepEqual(new Set(isolated.start.keys()), gearbox.visible);
draw(gearbox);
sameCamera(isolated);
gearbox.showContext = true;
gearbox.hide(['gearboxBody']);
draw(gearbox);
sameCamera(isolated);
assert(!parts.gearboxBody.visible, 'A hidden part must not reappear as vehicle context');
assert(parts.hoodSkin.visible);
assert(parts.hoodSkin.material.uniforms.layer.value < 0, 'Context must be excluded from picking');
assert.equal(parts.hoodSkin.material.uniforms.opacity.value, gearbox.contextOpacity(0));
// The closed outer body is a viewing aid. Switching it off or focusing
// the engine bay must return the actual meshes, including the raised lid.
const bay = new Groups({ kind: 'overview', bay: true });
draw(full, undefined, 0.34);
assert.equal(shell.opacity.value, 0.34);
assert(!parts.hoodSkin.visible);
assert(parts.bumperBeam.geometry.boundingBox!.max.z < car.boundingBox!.max.z);
assert.equal(car.boundingBox!.max.z, 800);
const closing = beginFocus(parts, camera, shell.opacity.value);
draw(bay, closing, 0.34);
sameCamera(closing);
assert.equal(shell.opacity.value, 0.34);
closing.fraction = 0.5;
draw(bay, closing, 0.34);
assert.equal(shell.opacity.value, 0.17);
draw(bay, undefined, 0.34);
assert.equal(shell.opacity.value, 0);
assert(parts.hoodSkin.visible);
assert.equal(parts.bumperBeam.geometry, car);
draw(full, undefined, 1, shellFade / 2);
assert.equal(shell.opacity.value, 0.5);
assert.equal(parts.hoodSkin.material.uniforms.opacity.value, 0.5);
draw(full, undefined, 1, shellFade);
assert.equal(shell.opacity.value, 0);
assert.equal(parts.bumperBeam.geometry, car);
draw(full, undefined, 0.8);
draw(full);
sameCamera(approach);
assert(parts.hoodSkin.visible);
full.hide(['radiatorCore']);
draw(full, undefined, 1);
assert.equal(shell.opacity.value, 0);
assert.equal(parts.bumperBeam.geometry, car);
assert(!parts.radiatorCore.visible);
console.log('System focus, interrupted transitions, exterior and context framing verified');
