import type { CatalogReference } from './types.ts';
import type { Plate } from './references.ts';
import { catalog, hasBreakdown, parentOf, type PartId, type MeshId } from './index.ts';
import { drawings } from './oem.ts';

// Valve positions 07 and 08 swap sides on the exhaust drawing.
// Only add the second plate for components represented by both sets.
const exhaustPositions: Partial<Record<MeshId, string>> = {
  stemSeals: '03',
  springs: '04',
  seats: '05, 06',
  adjuster: '08',
  followers: '07',
};
// Link the same installed object across drawings without duplicating any meshes.
const otherDrawings: Partial<Record<MeshId, [Plate, string]>> = {
  pressurePipes: ['18_1952', '02'],
  locatingPin: ['11_9083', '02'],
  rodShells: ['11_9083', '07, 08'],
  crankSensor: ['11_9078', '08'],
  triggerWheel: ['11_9078', '13'],
  gasket: ['11_9500', '02'],
  pressure: ['12_2894', '02'],
  level: ['11_9079', '06'],
  levelSeal: ['11_9079', '05'],
  senderStuds: ['12_2894', '03'],
  vanosMotors: ['11_9080', '06'],
  vanosSeals: ['11_9080', '07'],
  vanosBolts: ['11_9080', '08'],
  portAdapter: ['13_2533', '06'],
  probeClip: ['11_9080', '15, 16'],
};
export type SearchId = PartId | 'engine';
export const searchable: Record<SearchId, CatalogReference> = {
  engine: { title: 'BMW B48A20P', plates: ['11_9077'], callout: '01' },
  ...catalog,
};
const pad = (n: number) => String(n).padStart(2, '0');
function rowsFor(plate: Plate, callout: string) {
  return callout.split(', ').flatMap((range) => {
    const [first, last = first] = range.split('–').map(Number);
    return Array.from({ length: last - first + 1 }, (_, i) => {
      const position = pad(first + i);
      const item = drawings[plate][position];
      if (!item) throw Error('Katalogposition fehlt ' + plate + ' / ' + position);
      return { plate, position, ...item };
    });
  });
}
export function partRows(id: SearchId) {
  if (hasBreakdown(id)) return [];
  const { plates, callout } = searchable[id];
  const rows = rowsFor(plates[0], callout);
  if (id === 'engine') return rows;
  if (exhaustPositions[id]) rows.push(...rowsFor('11_9087', exhaustPositions[id]));
  if (otherDrawings[id]) rows.push(...rowsFor(...otherDrawings[id]));
  return rows;
}

// Ignore BMW number grouping, drawing separators and accents.
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/×/g, 'x')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');
const entries = (Object.keys(searchable) as SearchId[]).map((id) => {
  const part = searchable[id];
  const keys = [part.title, ...part.plates];
  for (const row of partRows(id)) {
    keys.push(row.plate, row.title);
    for (const v of row.variants) keys.push(v.number, v.spec || '');
  }
  return { id, keys: keys.map(normalize) };
});
export function searchParts(query: string) {
  const term = normalize(query);
  if (!term) return [];
  const hits = [];
  for (const { id, keys } of entries) {
    const match = keys.find((key) => key.includes(term));
    if (!match) continue;
    hits.push({ id, rank: keys.includes(term) ? 0 : keys[0].startsWith(term) ? 1 : 2 });
  }
  return hits.sort((a, b) => a.rank - b.rank).map(({ id }) => id);
}
export function groupFor(id: SearchId) {
  const parent = parentOf[id];
  return parent && parent !== id ? parent : null;
}
