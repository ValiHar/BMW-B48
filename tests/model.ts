import { extraSeats, accessBore } from '../src/model/castings/sumpHardware.ts';
import { outletX, flangeStuds } from '../src/model/head/exhaustFlange.ts';
import { timingSeats } from '../src/model/dimensions.ts';
import { oilCenters, filterHoles, valveSeat } from '../src/model/castings/oilPorts.ts';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { panSeats, levelSeat, senderMounts } from '../src/model/castings/sump.ts';
import { casingParts, casingTravel } from '../src/viewer/casings.ts';
import { build } from '../src/model/model.ts';
import {
  partIds,
  type MeshId,
  type AssemblyId,
  assemblyIds,
  meshIds,
  families,
  breakdowns,
  catalog,
  members,
  parentOf,
} from '../src/catalog/index.ts';
import { references } from '../src/catalog/references.ts';
import { positions, position, compactView, bounds, initPitch, initYaw } from '../src/viewer/motion.ts';
import { decodeGeometry } from '../src/viewer/decode.ts';
import { encode } from '../scripts/geometry.ts';
import * as T from 'three';
import { checkGearbox } from './gearbox.ts';
import { checkBodywork } from './bodywork.ts';
import { initialPose } from '../src/viewer/navigation.ts';
import { checkFrontLoom } from './frontLoom.ts';
import { checkBodyWiring } from './bodyWiring.ts';
import { checkRearLoom } from './rearLoom.ts';
import { checkAirflow } from './airflow.ts';
import { checkThermal } from './thermal.ts';
import { checkAxles } from './axles.ts';
import { checkCatalog } from './catalog.ts';
import { checkMotion } from './crankMotion.ts';
let groups = build();
for (let g of Object.values(groups)) g.updateMatrixWorld(true);
checkGearbox(groups);
checkBodywork(groups);
checkAxles(groups);
checkThermal(groups);
checkFrontLoom(groups);
checkBodyWiring(groups);
checkRearLoom(groups);
checkAirflow(groups);
let bad = 0,
  rays = 0;
function test(
  start: T.Vector3Tuple,
  axis: T.Vector3Tuple,
  depth: number,
  names: (MeshId | AssemblyId)[],
  title: string,
) {
  rays++;
  const v = new T.Vector3(...axis).normalize();
  for (let side of [1, -1]) {
    const ray = new T.Raycaster(
      new T.Vector3(...start).addScaledVector(v, side < 0 ? depth : 0),
      v.clone().multiplyScalar(side),
      0,
      depth,
    );
    for (let id of names.flatMap((name) => members[name] ?? [name])) {
      let h = ray.intersectObject(groups[id], true);
      if (h.length) {
        bad++;
        console.log(
          title,
          id,
          start,
          h.slice(0, 4).map((q) => q.point.toArray().map((x) => +x.toFixed(1))),
        );
      }
    }
  }
}
for (let x of [-182, -91, 0, 91, 182])
  for (let s of [-1, 1]) test([x, 120, 56 * s], [0, 1, 0], 200, ['block', 'gasket', 'head'], 'M11');
for (let x of [-136.5, -45.5, 45.5, 136.5]) {
  test([x, 227, 0], [0, 1, 0], 174, ['head', 'cover'], 'plug');
  test([x, 236, 17], [0, 87, 88], 123, ['head'], 'DI');
  for (let s of [-1, 1])
    for (let t of [-1, 1])
      test([x + 18 * t, 231, 16.9 * s], [0, Math.cos(0.242), s * Math.sin(0.242)], 94, ['head'], 'valve');
}
for (let i = 0; i < 8; i++) {
  const angle = (i * Math.PI) / 4;
  test(
    [241, 36 * Math.cos(angle), 36 * Math.sin(angle)],
    [1, 0, 0],
    62,
    ['dualMass', 'crank', 'triggerWheel'],
    'M12',
  );
}
test([245, 15, 39], [1, 0, 0], 14, ['dualMass', 'crank', 'triggerWheel'], 'dowel');
const dowel = new T.Box3().setFromObject(groups.locatingPin, true).getSize(new T.Vector3());
assert(dowel.distanceTo(new T.Vector3(14, 8, 8)) < 1e-6);
// The pump has a 30 mm impeller inside a 33 mm radius opening. Check
// the annulus as well as the centre to catch ribs crossing the aperture.
for (const radius of [0, 12, 24, 31]) {
  for (let i = 0; i < (radius ? 36 : 1); i++) {
    const theta = (i * Math.PI) / 18;
    test(
      [-221, 149 + radius * Math.cos(theta), -10 + radius * Math.sin(theta)],
      [1, 0, 0],
      26,
      ['pumpSupport'],
      'pump',
    );
  }
}
for (const [x, z] of extraSeats)
  test([x, -104, z], [0, 1, 0], 42, ['sump', 'crankcase', 'caseBase'], 'additional pan seat');
test([214, accessBore[1], accessBore[0]], [1, 0, 0], 24, ['sump'], 'sump plug');
test([111, -135, -103], [1, 0, 0], 30, ['sump', 'sumpBracket'], 'cable bracket');
test([-106, -146, 3], [0, 1, 0], 16, ['sump', 'sumpClip'], 'double clip');
for (const [x, z] of panSeats)
  test([x, -89, z], [0, 1, 0], 25, ['sump', 'crankcase', 'caseBase'], 'pan seat');
for (const [u, v] of senderMounts)
  test([levelSeat[0] + u, -151, levelSeat[1] + v], [0, 1, 0], 26, ['sump', 'level'], 'level stud');
test([levelSeat[0], -146, levelSeat[1]], [0, 1, 0], 57, ['sump'], 'level opening');
test([181, -182, 54], [0, 1, 0], 36, ['sump'], 'drain opening');
for (const z of [-88, 93]) test([-193, 31, z], [1, 0, 0], 386, ['crankcase'], 'balance');
for (const x of [-136.5, -45.5, 45.5, 136.5]) {
  for (let i = 0; i < 24; i++)
    test(
      [x + 40.8 * Math.sin((i * Math.PI) / 12), 80, 40.8 * Math.cos((i * Math.PI) / 12)],
      [0, 1, 0],
      149,
      ['crankcase', 'gasket'],
      'bore',
    );
}
// The pickup strainer must fit beneath the step inside the sump.
for (let i = 0; i < 32; i++) {
  const a = (i * Math.PI) / 16;
  test([36 + 33 * Math.cos(a), -153, 33 * Math.sin(a)], [0, 1, 0], 17, ['sump'], 'pickup');
}
for (const [x, y] of oilCenters)
  test([x, y, 80], [0, 0, 1], 59, ['crankcase', 'oilHousing', 'gallerySeals'], 'oil port');
for (const [x, y] of filterHoles)
  test([x, y, 103], [0, 0, 1], 34, ['crankcase', 'oilHousing', 'gallerySeals'], 'filter mount');
test(valveSeat, [0, 0, -1], 23, ['crankcase'], 'valve seat');
for (const [y, z] of timingSeats) test([199, y, z], [1, 0, 0], 41, ['caseBase'], 'timing bolt');
for (const z of [-44, 44]) {
  test([230, 350, z], [1, 0, 0], 14, ['caseTop'], 'cam actuator opening');
  for (const s of [-1, 1])
    test([233, 350 + s * 23, z - s * 14], [1, 0, 0], 18, ['caseTop'], 'actuator screw');
}
for (const [u, v] of flangeStuds)
  test([outletX + u, 270 + v, -111], [0, 0, 1], 39, ['headCasting', 'turbineGasket'], 'flange stud');

// The installed vehicle retains two axle passages, a five-hole pattern on
// each flange and a service opening above the pump inside the saddle tank.
for (const sign of [-1, 1]) {
  test([100 + sign * 708, -57, -163], [sign, 0, 0], 102, ['wheelHubs', 'uprights'], 'front driveshaft');
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5;
    test(
      [100 + sign * 770, -57 + 56 * Math.cos(a), -163 + 56 * Math.sin(a)],
      [sign, 0, 0],
      35,
      ['wheelHubs'],
      'wheel bolt',
    );
  }
}
for (let i = 0; i < 16; i++) {
  const a = (i * Math.PI) / 8,
    x = Math.cos(a),
    y = Math.sin(a);
  test(
    [100 + 34 * x, -57 + 34 * y, -840],
    [0, 0, -1],
    980,
    ['airDucts', 'ventilation'],
    'rear console tunnel',
  );
  for (const [cx, cy, r] of [
    [151, 133, 10],
    [200, 163, 10],
    [39, 159, 10],
    [71, 133, 6],
  ]) {
    test(
      [cx + r * x, cy + r * y, -602],
      [0, 0, 1],
      70,
      ['bayFirewall', 'bulkheadHeat', 'hvacCase'],
      'climate pass-through',
    );
  }
  test([-269 + 65 * x, 20, -2105 + 65 * y], [0, -1, 0], 185, ['saddleTank'], 'fuel pump');
  test(
    [100 + 34 * x, -57 + 34 * y, -1830],
    [0, 0, -1],
    700,
    ['fuelTank', 'fuelRoute', 'energy'],
    'propeller shaft tunnel',
  );
  test([216 + 31 * x, -124 + 31 * y, -1950], [0, 0, -1], 430, ['fuelTank', 'fuelRoute'], 'exhaust tunnel');
}
console.log('intersections along clearance samples', bad);
assert.equal(bad, 0);
assert.deepEqual(Object.values(families).flat().sort(), [...assemblyIds].sort());
assert.deepEqual(Object.keys(groups), meshIds);
checkCatalog(groups);
for (const id of partIds) {
  const entry = catalog[id];
  assert(
    references(entry.plates, entry.callout).every((ref) => ref.drawing && ref.realOEM),
    id,
  );
  assert(entry.title && entry.description && entry.plates?.length && entry.callout, id);
  assert(
    entry.plates.every((plate) => /^\d{2}_[A-Z0-9]\d{3}$/.test(plate)),
    id,
  );
}
const sockets = new Map<string, T.Matrix4>(),
  plugs = new Map<string, T.Matrix4>();
for (const [id, group] of Object.entries(groups)) {
  assert(group.children.length, id);
  group.traverse((object) => {
    const [kind, key] = object.name.split(':');
    if (kind === 'socket' || kind === 'plug') {
      const registry = kind === 'socket' ? sockets : plugs;
      assert(!registry.has(key), key);
      registry.set(key, object.matrixWorld);
    }
  });
}
assert.deepEqual([...sockets.keys()].sort(), [...plugs.keys()].sort());
for (const [key, matrix] of sockets) {
  const plug = plugs.get(key);
  assert(plug, key);
  assert(
    matrix.elements.every((n, i) => Math.abs(n - plug.elements[i]) < 1e-6),
    key,
  );
}
for (const x of [-136.5, -45.5, 45.5, 136.5]) {
  for (const prefix of ['di', 'coil', 'port']) assert(plugs.has(prefix + x));
}
for (const id of [
  'heaterPump',
  'level',
  'pressure',
  'knockLeft',
  'knockRight',
  'vanos-1',
  'vanos1',
  'servo',
  'wastegate',
  'bypass',
  'iat',
  'pump',
  'map',
  'crank',
  'boost',
  'thermostat',
  'ac',
  'shutoff',
  'throttle',
  'temperature',
  'oilValve',
  'blind',
  'headTemp',
  'regulatingProbe',
  'monitorProbe',
  'filterPressure',
  'purge',
  'auxPump',
  'coolantValve',
])
  assert(plugs.has(id), id);
console.log(sockets.size, 'matching electrical connector pairs');

// Use the browser decoder on a newly encoded preview. AO is the only field
// that needs the native baker. Coordinate resolution is 1/64 mm.
const raw = gunzipSync(encode(true, groups));
const decoded = decodeGeometry(new DataView(raw.buffer, raw.byteOffset, raw.byteLength));
checkMotion(decoded);
const parts: Record<string, { geometry: T.BufferGeometry }> = {};
for (const id of meshIds) {
  const box = new T.Box3().setFromObject(groups[id], true);
  assert(!box.isEmpty(), id);
  const geometry = decoded[id];
  assert(geometry.boundingBox, id);
  for (const end of ['min', 'max'] as const) {
    assert(geometry.boundingBox[end].distanceTo(box[end]) < 0.04, id);
  }
  parts[id] = { geometry };
}
const offsets = positions(parts);
for (let f = 0; f <= 100; f++) {
  const t = f / 100;
  const locations: Record<string, T.Vector3> = {};
  for (let id of partIds) {
    let p = position(new T.Vector3(), id, t, offsets[id]);
    locations[id] = p;
    if (!f) assert(p.length() < 1e-8, id);
    if (f === 100) assert(p.distanceTo(offsets[id]) < 1e-7, id);
    let q = p.clone();
    compactView(id, q, t);
    assert([...p, ...q].every(Number.isFinite), id);
  }
  // Pistons only move sideways when completely outside the four bores.
  let p = locations.pistons,
    b = bounds(parts, 'pistons');
  if (p.x < -0.001 && b.max.x + p.x > -200 && b.min.z + p.z < 110) assert(p.y + b.min.y > 225);
  if (p.z + b.min.z < 95) assert(p.y + b.max.y < locations.gasket.y + 225.6);
}

// Project the actual vertices. Projecting the corners of a box would give
// false positives on bent cables, diagonal shafts and other thin parts.
function projectedBounds(
  id: string,
  shift = offsets[id],
  { yaw, pitch } = { yaw: initYaw, pitch: initPitch },
) {
  const right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new T.Vector3(
    -Math.sin(yaw) * Math.sin(pitch),
    Math.cos(pitch),
    -Math.cos(yaw) * Math.sin(pitch),
  );
  const result = new T.Box2(),
    vertex = new T.Vector3(),
    point = new T.Vector2();
  const vertices = decoded[id].attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertex.fromBufferAttribute(vertices, i).add(shift);
    result.expandByPoint(point.set(vertex.dot(right), vertex.dot(up)));
  }
  return result;
}
function area(rect: T.Box2) {
  const size = rect.getSize(new T.Vector2());
  return size.x * size.y;
}
// The housing preset uses visible subparts only. Compare projected
// groups at full separation so each casting can be picked independently.
const housingBoxes = new Map<AssemblyId, T.Box2>();
for (const id of casingParts) {
  const root = parentOf[id];
  const travel = casingTravel[root];
  assert(travel, root);
  const delta = new T.Vector3(...travel);
  const bounds = housingBoxes.get(root) ?? new T.Box2();
  housingBoxes.set(root, bounds.union(projectedBounds(id, delta)));
}
assert.deepEqual([...housingBoxes.keys()].sort(), Object.keys(casingTravel).sort());
for (const [id, rect] of housingBoxes) {
  for (const [other, box] of housingBoxes) {
    if (id !== other) assert(!rect.intersectsBox(box), id + ' crosses ' + other + ' in housing view');
  }
}
for (const root of Object.keys(breakdowns) as (keyof typeof breakdowns)[]) {
  const group = breakdowns[root];
  const pose = initialPose({ kind: 'assembly', id: root });
  const previous = new Map<string, T.Box2>();
  for (const id of Object.keys(group)) {
    const rect = projectedBounds(id, offsets[id], pose);
    for (const [other, box] of previous) {
      const overlap = area(box.clone().intersect(rect));
      assert(overlap < 0.15 * Math.min(area(rect), area(box)), id + ' obscures ' + other);
    }
    previous.set(id, rect);
  }
}
console.log(
  assemblyIds.length,
  'assemblies,',
  Object.keys(breakdowns).length,
  'detail views,',
  rays,
  'bidirectional clearance checks and 101 animation positions verified',
);
