import assert from 'node:assert/strict';
import {
  Box3,
  BoxGeometry,
  Float32BufferAttribute,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector3,
} from 'three';
import { body } from '../src/viewer/exterior/body.ts';
import { finishes, Shell } from '../src/viewer/exterior/geometry.ts';
import { exterior } from '../src/viewer/exterior/render.ts';
import { wheels } from '../src/viewer/exterior/wheels.ts';
import { side } from '../src/viewer/lighting.ts';
import { raster } from '../src/viewer/raster.ts';

const skin = exterior();
const { attributes, boundingBox, index } = skin.mesh.geometry;
const { position, normal, finish } = attributes;
assert.ok(index && index.count > 0 && index.count % 3 === 0);
assert.ok(index.array.every((i) => i < position.count));
assert.equal(normal.count, position.count);
assert.equal(finish.count, position.count);
assert.ok(position.array.every(Number.isFinite));
assert.ok(normal.array.every(Number.isFinite));
assert.ok(finish.array.every((i) => Number.isInteger(i) && i >= 0 && i < finishes.length));

const a = new Vector3(),
  b = new Vector3(),
  c = new Vector3();
for (let i = 0; i < index.count; i += 3) {
  a.fromBufferAttribute(position, index.getX(i));
  b.fromBufferAttribute(position, index.getX(i + 1));
  c.fromBufferAttribute(position, index.getX(i + 2));
  assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-10, 'exterior triangle area');
}
const panels = new Shell();
body(panels);
const panelWidth = panels.geometry().boundingBox!.getSize(a).x;
assert.ok(Math.abs(panelWidth - 1845) < 1, 'width without mirrors');
assert.ok(boundingBox);
const size = boundingBox.getSize(new Vector3());
assert.ok(Math.abs(size.x - 2104) <= 1, 'width with mirrors');
assert.ok(Math.abs(size.y - 1642) <= 2, 'height from ground to roof');
assert.ok(Math.abs(size.z - 4500) <= 2, 'bumper to bumper');

// Check each tyre in the same frame as the mechanical model's axles.
const wheelSet = new Shell();
wheels(wheelSet);
const vertices = wheelSet.geometry().attributes.position;
const boxes = Array.from({ length: 4 }, () => new Box3());
const point = new Vector3();
for (let i = 0; i < vertices.count; i++) {
  point.fromBufferAttribute(vertices, i);
  boxes[(point.z < -1500 ? 2 : 0) + Number(point.x > 100)].expandByPoint(point);
}
const hubs = [
  [-696, -57, -163],
  [896, -57, -163],
  [-696.5, -57, -2855],
  [896.5, -57, -2855],
];
boxes.forEach((box, i) => {
  assert.deepEqual(box.getCenter(point).toArray(), hubs[i]);
  assert.deepEqual(box.getSize(point).toArray(), [225, 706, 706]);
});

// In the software renderer, put a red component behind a closed shell.
// Only the nearest sheet should blend, even over an empty background.
const width = 32;
const data = new Uint8ClampedArray(width * width * 4);
const ctx = {
  createImageData: () => ({ width, height: width, data }),
  putImageData() {},
} as unknown as CanvasRenderingContext2D;
const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
camera.position.z = 4;
camera.updateMatrixWorld();
function box(span: number) {
  const g = new BoxGeometry(span, span, 0.5);
  const count = g.attributes.position.count;
  g.setAttribute(
    'finish',
    new Float32BufferAttribute(new Float32Array(count).fill(finishes.indexOf('paint')), 1),
  );
  g.setAttribute('ao', new Float32BufferAttribute(new Float32Array(count).fill(255), 1));
  return g;
}
skin.mesh.geometry = box(2);
const scene = new Scene();
const uniforms = {
  layer: { value: 0 },
  opacity: { value: 1 },
  code: { value: 17 },
  emph: { value: 0 },
  tint: { value: new Vector3() },
};
const component = new Mesh(box(1), new ShaderMaterial({ uniforms }));
component.position.z = -1;
scene.add(component);
const atlas = new Uint8Array(4 * side * side);
for (let i = 0; i < atlas.length; i += 4) atlas[i] = 255;
const center = (width * width + width) / 2;
function draw(opacity: number) {
  scene.updateMatrixWorld();
  skin.opacity.value = opacity;
  const { owner } = raster(ctx, scene, camera, atlas, width, width, skin);
  return {
    owner: owner.slice(),
    center: Array.from(data.slice(4 * center, 4 * center + 4)),
    cornerAlpha: data[3],
  };
}
const hidden = draw(0);
const half = draw(0.5);
const solid = draw(1);
assert.equal(hidden.owner[center], 17);
assert.equal(hidden.owner[0], 0);
assert.deepEqual(half.owner, hidden.owner);
assert.deepEqual(solid.owner, hidden.owner);
assert.deepEqual(hidden.center, [255, 0, 0, 255]);
assert.notDeepEqual(solid.center, hidden.center);
assert.deepEqual([hidden.cornerAlpha, half.cornerAlpha, solid.cornerAlpha], [0, 128, 255]);
for (let i = 0; i < 4; i++) {
  const expected = (hidden.center[i] + solid.center[i]) / 2;
  assert.ok(Math.abs(half.center[i] - expected) <= 1);
}
assert.deepEqual(draw(0), hidden);
component.position.z = 1;
assert.deepEqual(draw(1).center, hidden.center, 'a component in front stays visible');
console.log('Exterior dimensions, wheel alignment, opacity and picking passed.');
