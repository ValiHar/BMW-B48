import assert from 'node:assert/strict';
import { members, meshIds } from '../src/catalog/index.ts';
import { distributeSystems, placeSystemRow, type Box } from '../src/viewer/placement.ts';
import { markerPositions, nearby, systemMarkers, type Surface } from '../src/viewer/surface.ts';
import { systemIds, systemOf, systems } from '../src/viewer/systems.ts';

// Put all systems on the same half of the vehicle. Even the one with
// a single exposed pixel needs an anchor on a part that belongs to it.
const width = 600,
  height = 400;
const image: Surface = { width, height, owner: new Uint16Array(width * height) };
for (const [i, id] of systemIds.entries()) {
  const [first, second] = systems[id].roots;
  const pixel = (30 + 30 * i) * width + 70;
  image.owner[pixel] = meshIds.indexOf(members[first][0]) + 1;
  if (i) image.owner.fill(meshIds.indexOf(members[second][0]) + 1, pixel + 25, pixel + 50);
}
const marks = systemMarkers(markerPositions(image, false, width, height, 0, height, 1));
const all = new Set(systemIds);
assert.deepEqual(new Set(marks.map((mark) => mark.id)), all);
assert.equal(marks.length, all.size);
for (const mark of marks) {
  const mesh = nearby(image, mark.x / width, mark.y / height, width, height, 1);
  assert(mesh);
  assert.equal(systemOf(mesh), mark.id);
}
for (const stacked of [false, true]) {
  const columns = distributeSystems(marks, width, height / 2, 5, stacked);
  assert(columns.every((column) => column.length <= 5));
  assert.equal(columns.flat().length, all.size);
}

// Two close dots at different heights can give crossing lines if the
// row is simply sorted left to right. Swapping the slots untangles them.
const row: Box[] = [
  { id: 'motor', x: 151, y: 582, area: 25, left: 0, top: 0, width: 53, height: 30 },
  { id: 'kuehlung', x: 154, y: 508, area: 22, left: 0, top: 0, width: 65, height: 34 },
  { id: 'karosserie', x: 193, y: 620, area: 52, left: 0, top: 0, width: 69, height: 30 },
  { id: 'getriebe', x: 223, y: 570, area: 13, left: 0, top: 0, width: 62, height: 30 },
  { id: 'fahrwerk', x: 255, y: 598, area: 38, left: 0, top: 0, width: 67, height: 30 },
];
placeSystemRow(row, 390, 660, true);
assert.equal(row[0].id, 'kuehlung');
for (const [i, box] of row.entries()) {
  assert(box.left >= 0 && box.left + box.width <= 390);
  assert.equal(box.top, 660);
  if (i) assert(row[i - 1].left + row[i - 1].width < box.left);
}
console.log(marks.length, 'vehicle system labels and mobile placement verified');
