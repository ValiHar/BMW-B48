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
  ptoDowel: ['27_0279', '04'],
  ptoPlugs: ['27_0279', '05'],
  propRepair: ['27_0279', '06'],
  propAsaBolts: ['26_0278', '02'],
  rearMountBolts: ['33_3325', '03'],
  frontLeftHubBolt: ['31_2289', '12'],
  frontRightHubBolt: ['31_2289', '12'],
  knucklePinch: ['31_2285', '11, 12'],
  dualMass: ['21_0363', '01'],
  flywheelScrews: ['21_0363', '02'],
  baySillLinks: ['41_3871', '07'],
  bayYBolts: ['51_B287', '16'],
  clampSet: ['18_1919', '03'],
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
  probeClip: ['11_9080', '15, 16, 20'],
  dme: ['12_3513', '01'],
  frontSeal: ['11_9078', '14'],
  caseVertical: ['11_9079', '08'],
  fuelPump: ['11_9080', '03'],
  fuelFeed: ['11_9080', '21'],
  servo: ['11_9081', '07–09'],
  fuelPumpTappet: ['11_9081', '20'],
  ballStuds: ['11_9089', '05'],
  throttleSeal: ['13_2526', '05'],
  sumpBracket: ['12_2912', '05'],
  sumpClipBolt: ['12_2912', '06'],
  heatHose: ['17_1821', '10'],
  waterPipe: ['17_1821', '11–14'],
  shutoff: ['17_1823', '07'],
};
export type SearchId = PartId | 'engine';
export const searchable: Record<SearchId, CatalogReference> = {
  engine: { title: 'BMW B48A20P', plates: ['11_9077'], callout: '01' },
  ...catalog,
};
const pad = (n: number) => String(n).padStart(2, '0');
function rowsFor(plate: Plate, callout: string) {
  if (callout === '–') return [{ plate, position: callout, ...drawings[plate][callout] }];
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
// Related hardware and service supplies are also searchable. Each retains
// its own drawing quantity, even when supplied with a larger assembly.
function companion(plate: Plate, number: string, title: string, quantity = 1, position = '–') {
  return { plate, position, title, quantity, variants: [{ number }] };
}
function sealant(plate: Plate, position: string) {
  return companion(plate, '83190404517', 'Dichtmittel Loctite 5970 · 50 ml', 1, position);
}
export const consumables = new Set(['83190404517', '83192210339', '83195B305D6']);
const related: Partial<Record<MeshId, ReturnType<typeof companion>[]>> = {
  fuelPumpTappet: [companion('11_9077', '11328629250', 'Rollenstößel')],
  headPins: [companion('11_9077', '07119942082', 'Zylinderstift · 4 × 16 mm')],
  caseBase: [sealant('11_9047', '11')],
  sump: [sealant('11_9079', '17')],
  crankcase: [sealant('11_9500', '03')],
  caseDowels: [companion('11_9500', '11112245180', 'Passhülse · 14,5 mm', 2)],
  frontSeal: [companion('11_9500', '11118664905', 'Wellendichtring · 55 × 68 × 8 mm')],
  headCasting: [companion('11_9081', '83192210339', 'Schraubensicherung mittelfest · 10 ml', 4)],
  charger: [companion('11_9091', '83195B305D6', 'Turboladeradditiv · 17 ml')],
  sensors1: [companion('12_2894', '12527507258', 'Dreipoliges Buchsengehäuse')],
  servoLead: [companion('12_2916', '07129904319', 'Sechskantmutter M5')],
  injectionLead: [companion('12_2916', '07129907489', 'Schraube 6 × 20')],
};
export function partRows(id: SearchId) {
  if (hasBreakdown(id)) return [];
  const { plates, callout } = searchable[id];
  const rows = rowsFor(plates[0], callout);
  if (id === 'engine') return rows;
  if (plates[0] === '61_9871') rows.push(...rowsFor('61_7535', callout));
  if (exhaustPositions[id]) rows.push(...rowsFor('11_9087', exhaustPositions[id]));
  if (otherDrawings[id]) rows.push(...rowsFor(...otherDrawings[id]));
  rows.push(...(related[id] ?? []));
  return rows;
}

// Ignore BMW number grouping, drawing separators and accents.
export const normalize = (s: string) =>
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
