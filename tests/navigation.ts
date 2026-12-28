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
  { kind: 'innenleben' },
  { kind: 'fahrzeug' },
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
  ['overview', 'housing', 'drive', 'wiring'],
);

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
assert.deepEqual(nav.parent, overview);
assert(angles.every(({ pitch, yaw }) => Math.abs(pitch) < Math.PI / 2 && Number.isFinite(yaw)));
console.log(routes.length, 'viewer routes and', angles.length, 'camera angles verified');
