import assert from 'node:assert/strict';
import { BoxGeometry, Mesh, OrthographicCamera, ShaderMaterial, Vector3 } from 'three';
import { meshIds } from '../src/catalog/index.ts';
import { beginFocus, type FocusTransition } from '../src/viewer/focus.ts';
import { frameModel } from '../src/viewer/frame.ts';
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
function draw(groups: Groups, transition?: FocusTransition) {
  frameModel({
    ...initialPose(groups.route),
    W: 1280,
    H: 830,
    small: false,
    landscape: false,
    driving: false,
    family: '',
    assembly: groups.route.kind === 'assembly' ? groups.route.id : '',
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
const vents = new Groups({ kind: 'assembly', id: 'ventilation' });
draw(vents);
assert(parts.ductColdLeft.visible && parts.hvacCase.visible);
assert.equal(parts.ductColdLeft.material.uniforms.layer.value, -1);
assert.equal(parts.rearGrille.material.uniforms.layer.value, 0);
const outletFrame = beginFocus(parts, camera);
vents.showContext = false;
draw(vents);
assert(!parts.ductColdLeft.visible && !parts.hvacCase.visible);
sameCamera(outletFrame);

const climate = new Groups({ kind: 'system', id: 'klima' });
climate.choose(climate.filters.indexOf('Luftkanäle') - 1);
draw(climate);
assert(parts.hvacCase.visible && parts.ductColdLeft.visible);
assert.equal(parts.hvacCase.material.uniforms.layer.value, -1);
assert.equal(parts.ductColdLeft.material.uniforms.layer.value, 0);
const electrical = new Groups({ kind: 'system', id: 'bordnetz' });
draw(electrical);
assert.equal(parts.dme.material.uniforms.layer.value, -1);
assert.equal(parts.agm.material.uniforms.layer.value, 0);
electrical.hide(['agm']);
draw(electrical);
assert(!parts.agm.visible, 'Wiring must respect hidden components within its own system');
const wiring = new Groups({ kind: 'assembly', id: 'vehicleHarness' });
draw(wiring);
assert(parts.dme.visible && parts.battery48.visible && parts.electricRack.visible);
assert.equal(parts.dme.material.uniforms.layer.value, -1);
wiring.choose(0);
draw(wiring);
assert(parts.dme.visible && !parts.battery48.visible);
wiring.hide(['dmeBodyLoom']);
draw(wiring);
assert(!parts.dme.visible);
console.log('System focus, interrupted transitions and context framing verified');
