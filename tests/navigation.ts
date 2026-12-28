import { systemIds, systemOf, systems } from '../src/viewer/systems.ts';
import assert from 'node:assert/strict';
import { meshIds, breakdowns, type BreakdownId } from '../src/catalog/index.ts';
import {
  type Route,
  angles,
  familyNames,
  fragment,
  initialPose,
  Navigation,
  overview,
  engineBay,
  parseRoute,
  linkedPart,
  tab,
  title,
} from '../src/viewer/navigation.ts';

const casing: Route = { kind: 'gehaeuse' },
  crank: Route = { kind: 'kurbeltrieb' };
const block: Route = { kind: 'assembly', id: 'block' };
const routes: Route[] = [
  overview,
  engineBay,
  { kind: 'luftweg' },
  { kind: 'innenleben' },
  ...systemIds.map<Route>((id) => ({ kind: 'system', id })),
  casing,
  crank,
  ...familyNames.map<Route>((name) => ({ kind: 'group', name })),
  ...(Object.keys(breakdowns) as BreakdownId[]).map<Route>((id) => ({ kind: 'assembly', id })),
];
assert.equal(new Set(routes.map(fragment)).size, routes.length);
for (const route of routes) {
  assert.deepEqual(parseRoute(fragment(route)), route);
  assert(title(route));
}
for (const mesh of meshIds) {
  const hash = '#teil-' + mesh;
  assert.equal(linkedPart(hash), mesh);
  const nav = new Navigation();
  nav.visit(parseRoute(hash), initialPose(overview));
  assert(nav.groups.visible.has(mesh), mesh);
}
assert.equal(linkedPart('#teil-__proto__'), undefined);
for (const bad of ['#constructor', '#unknown', '#toString', '#__proto__', '#gruppe-', '#%FF'])
  assert.deepEqual(parseRoute(bad), overview);
assert.deepEqual(
  ['', '#gehaeuse', '#kurbeltrieb', '#harness'].map((hash) => tab(parseRoute(hash))),
  ['overview', 'motor', 'motor', 'motor'],
);

assert.deepEqual(parseRoute('#fahrzeug'), overview);
assert.equal(initialPose(overview).progress, 0);
const underHood = new Navigation();
const bayPose = underHood.visit(engineBay, initialPose(overview));
assert.equal(underHood.groups.filter, 0);
assert(underHood.groups.visible.has('airLid') && underHood.groups.visible.has('reservoirCaps'));
assert(!underHood.groups.visible.has('propTube'));
assert(underHood.groups.visible.has('bulkheadLoom') && !underHood.groups.visible.has('rearSupplyLoom'));
const air = parseRoute('#luftweg');
assert.equal(tab(air), 'klima');
const ducts = new Navigation();
const airPose = ducts.visit(air, initialPose(overview));
assert.equal(airPose.progress, 0);
assert.deepEqual(ducts.parent, parseRoute('#klima'));
for (const hash of ['#ventilation', '#airDucts']) {
  const view = ducts.visit(parseRoute(hash), airPose);
  assert.equal(view.progress, 0);
  assert.deepEqual(ducts.parent, air);
  assert.deepEqual(ducts.visit(ducts.parent, view), airPose);
}
const wiring = parseRoute('#vehicleHarness');
assert.equal(tab(wiring), 'bordnetz');
assert.equal(initialPose(wiring).progress, 0);
assert.equal(tab(engineBay), 'overview');
underHood.visit(parseRoute('#motor'), bayPose);
assert.deepEqual(underHood.parent, engineBay);
assert.deepEqual(underHood.visit(underHood.parent, initialPose(parseRoute('#motor'))), bayPose);
assert.deepEqual(underHood.parent, overview);
for (const id of systemIds) {
  const route = parseRoute('#' + id);
  assert.deepEqual(route, { kind: 'system', id });
  assert.equal(tab(route), id);
  assert.equal(title(route), systems[id].title);
  assert.equal(initialPose(route).progress, 0);
  for (const root of systems[id].roots) {
    assert.equal(systemOf(root), id);
  }
}
for (const mesh of meshIds) {
  assert.equal(tab(parseRoute('#teil-' + mesh)), systemOf(mesh));
}
const nav = new Navigation();
const whole = { ...initialPose(overview), progress: 0.36, yaw: -2, panX: 14, zoom: 1.75, labels: false };
const housing = nav.visit(casing, whole);
assert.equal(housing.progress, 0);
const inspected = { ...housing, progress: 0.42, panY: 5, pitch: -0.5 };
assert.equal(nav.visit(block, inspected).progress, 1);
assert.deepEqual(nav.parent, casing);
assert.deepEqual(nav.visit(nav.parent, initialPose(block)), inspected);
assert.equal(nav.visit(crank, inspected).progress * 360, 45);
assert.deepEqual(nav.visit(nav.parent, initialPose(crank)), inspected);
assert.deepEqual(nav.visit(overview, inspected), whole);
assert.deepEqual(nav.reset(), initialPose(overview));
assert.deepEqual(nav.visit(casing, whole), initialPose(casing));
assert.deepEqual(nav.parent, parseRoute('#motor'));
const enginePose = nav.visit(nav.parent, housing);
assert.deepEqual(nav.parent, overview);
nav.visit(parseRoute('#getriebe'), enginePose);
nav.visit(parseRoute('#gearboxWiring'), initialPose(parseRoute('#getriebe')));
assert.deepEqual(nav.parent, parseRoute('#getriebe'));
assert.deepEqual(nav.visit(overview, housing), whole);
assert(angles.every(({ pitch, yaw }) => Math.abs(pitch) < Math.PI / 2 && Number.isFinite(yaw)));
console.log(routes.length, 'viewer routes and', angles.length, 'camera angles verified');
