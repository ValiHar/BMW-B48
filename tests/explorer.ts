import { systems, systemIds } from '../src/viewer/systems.ts';
import { explorer, searchViews } from '../src/viewer/explorer.ts';
import { isVehicle } from '../src/catalog/vehicleAssemblies.ts';
import assert from 'node:assert/strict';
import { assemblyIds, families, hasBreakdown, members, meshIds, type MeshId } from '../src/catalog/index.ts';
import { casingParts } from '../src/viewer/casings.ts';
import { movingParts } from '../src/viewer/crankMotion.ts';
import { Groups } from '../src/viewer/groups.ts';
import {
  familyNames,
  individualLabels,
  initialPose,
  Navigation,
  overview,
  type Route,
} from '../src/viewer/navigation.ts';
import { distribute, placeColumn, type Box } from '../src/viewer/placement.ts';
import { labelTarget, markerPositions, nearby, type Surface } from '../src/viewer/surface.ts';

let views = 0;
function verify(route: Route, expected: Iterable<MeshId>) {
  const groups = new Groups(route);
  const scope = new Set(expected);
  assert.deepEqual(groups.visible, scope);
  assert.equal(groups.all.length, scope.size, 'A part must occur in exactly one section');
  assert.equal(groups.colors.size, scope.size);
  assert(groups.sections.every((section) => section.ids.length > 0));
  for (let i = -1; i < groups.filters.length - 1; i++) {
    groups.choose(i);
    const visible = groups.visible;
    assert(visible.size > 0);
    const tree = explorer(
      groups,
      () => {},
      () => {},
      () => {},
    ).html;
    const listed = [...tree.matchAll(/data-mesh="([^"]+)"/g)].map((hit) => hit[1]);
    assert.deepEqual(listed.sort(), [...visible].sort(), 'Explorers must list every item exactly once');
    assert.deepEqual(new Set(groups.rows.flatMap((row) => row.ids)), visible);
    for (const id of visible) assert(scope.has(id));
    groups.toggle([...visible]);
    assert.deepEqual(groups.visible, visible, 'Cannot hide the last visible part');
    if (visible.size > 1) {
      const [first] = visible;
      groups.toggle([first]);
      assert(!groups.visible.has(first));
      groups.reveal(first);
      assert.deepEqual(groups.visible, visible);
    }
  }
  views++;
}
verify(overview, meshIds);
const installed = new Groups(overview);
installed.choose(0);
assert(installed.visible.has('gearboxBody') && installed.visible.has('hoodSkin'));
assert(!installed.visible.has('propTube') && !installed.visible.has('saddleTank'));
installed.choose(1);
assert(installed.visible.has('propTube') && !installed.visible.has('hoodSkin'));
assert.equal(initialPose(overview).progress, 0);
const added = assemblyIds.filter(isVehicle);
const vehicle = new Set([...added, ...families.Fahrzeugkühlung].flatMap((id) => members[id]));
const engineMeshes = meshIds.filter((id) => !vehicle.has(id));
const motor: Route = { kind: 'system', id: 'motor' };
assert.deepEqual(new Set(new Groups(motor).all), new Set(engineMeshes));
assert.deepEqual(systemIds.flatMap((id) => systems[id].roots).sort(), [...assemblyIds].sort());
for (const id of systemIds) {
  const route: Route = { kind: 'system', id };
  verify(
    route,
    systems[id].roots.flatMap((root) => members[root]),
  );
  assert.deepEqual(searchViews(systems[id].title)[0].route, route);
}
assert.equal(labelTarget('extractorVents', false), 'extractorVents');
assert.equal(labelTarget('driverGrille', false), 'ventilation');
assert.equal(labelTarget('driverGrille', true), 'driverGrille');
const panel = explorer(
  installed,
  () => {},
  () => {},
  () => {},
).html;
assert(panel.includes('id="partSearch"'));

assert.equal(engineMeshes.length + vehicle.size, meshIds.length);
verify({ kind: 'gehaeuse' }, casingParts);
verify({ kind: 'kurbeltrieb' }, movingParts);
verify({ kind: 'luftweg' }, [
  ...members.ventilation.filter((i) => i !== 'extractorVents'),
  ...members.climate,
  'waterMatrix',
  ...members.airDucts,
]);
assert.deepEqual(searchViews('Luftweg')[0].route, { kind: 'luftweg' });
assert.deepEqual(searchViews('Hauptkabelbaum')[0].route, { kind: 'assembly', id: 'vehicleHarness' });
for (const name of familyNames)
  verify(
    { kind: 'group', name },
    families[name].flatMap((id) => members[id]),
  );
for (const id of assemblyIds.filter(hasBreakdown)) verify({ kind: 'assembly', id }, members[id]);

const nav = new Navigation();
nav.visit(motor, initialPose(overview));
const engine = nav.groups;
assert.equal(engine.units.length, assemblyIds.length - families.Fahrzeugkühlung.length - added.length);
engine.colored = true;
engine.toggle(['endCovers']);
engine.reveal('block');
assert(!engine.visible.has('endCovers'), 'Selecting a partially hidden assembly preserves hidden parts');
engine.hide(engine.matches('block'));
assert(!engine.visible.has('crankcase'));
engine.reveal('block');
assert(engine.visible.has('crankcase'));
const pose = initialPose(overview);
const inside: Route = { kind: 'innenleben' };
const mounted = nav.visit(inside, pose);
assert.equal(mounted.progress, 0);
const internal = nav.groups;
assert(internal.visible.has('crank'));
assert.equal(internal.units.length, 13);
assert(internal.casingOpacity(0) > 0 && internal.casingOpacity(1) === 0);
assert([...internal.visible].every((id) => !casingParts.has(id)));
verify(
  inside,
  internal.units.flatMap((id) => members[id]),
);
internal.toggle(['crank']);
nav.visit(motor, mounted);
assert(engine.visible.has('crank'));
assert(!internal.visible.has('crank'));
assert(!individualLabels(pose));
assert(individualLabels({ ...pose, zoom: 1.45 }));
assert(!individualLabels({ ...pose, zoom: 4, labelMode: 'compact' }));
assert(individualLabels({ ...pose, labelMode: 'parts' }));
const harness = nav.visit({ kind: 'assembly', id: 'harness' }, pose);
nav.groups.choose(1);
assert(nav.groups.visible.has('dme'));
assert(!nav.groups.visible.has('ground'));
nav.groups.toggle(['dme']);
nav.groups.choose(-1);
assert(nav.groups.visible.has('dme'));
nav.groups.choose(1);
assert(!nav.groups.visible.has('dme'));
nav.groups.reveal('ground');
assert(nav.groups.visible.has('ground'));
nav.visit(nav.parent, harness);
assert.equal(nav.groups, engine);
assert(nav.groups.colored);
nav.reset();
assert(!nav.groups.colored && !nav.groups.removed.size);

// A ring with a gap in its middle and a thin second mesh in the same assembly.
const image: Surface = { width: 27, height: 22, owner: new Uint16Array(27 * 22) };
function pixel(x: number, y: number, id: MeshId) {
  image.owner[y * image.width + x] = meshIds.indexOf(id) + 1;
}
for (let y = 2; y <= 18; y++) {
  for (let x = 2; x <= 18; x++) {
    if (x <= 4 || y <= 4 || x >= 16 || y >= 16) pixel(x, y, 'crankcase');
  }
  pixel(24, y, 'endCovers');
}
const grouped = markerPositions(image, false, 270, 220, 0, 220);
assert.deepEqual(
  grouped.map((dot) => dot.id),
  ['block'],
);
const marks = markerPositions(image, true, 270, 220, 0, 220);
assert.deepEqual(
  marks.map((dot) => dot.id),
  ['crankcase', 'endCovers'],
);
for (const { x, y, id } of marks) assert.equal(nearby(image, x / 270, y / 220, 270, 220, 2), id);
assert(!nearby(image, 105 / 270, 105 / 220, 270, 220, 8));
assert.equal(nearby(image, 239 / 270, 0.5, 270, 220, 8), 'endCovers');
assert.equal(markerPositions(image, true, 270, 220, 200, 220).length, 0);
assert.equal(distribute(marks, 270, 110, 1, false, false).flat().length, 2);

const boxes: Box[] = marks.map((mark, i) => ({
  ...mark,
  x: 160,
  y: 120 + i,
  left: 5,
  width: 90,
  height: 42,
  top: 0,
}));
assert(placeColumn(boxes, 50, 195, 8));
assert(boxes[0].top >= 50 && boxes[1].top + 42 <= 195);
assert(boxes[0].top + 50 <= boxes[1].top);
assert(!placeColumn(boxes, 50, 130, 8));
const throughLabel = { ...boxes[0], x: 55 };
assert(placeColumn([throughLabel], 20, 220, 8));
assert(throughLabel.top + 42 < throughLabel.y || throughLabel.top > throughLabel.y);
console.log(views, 'group scopes, visibility, zoom modes, surface picking and label placement verified');
