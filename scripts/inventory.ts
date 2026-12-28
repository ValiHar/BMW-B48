import { checkSystems } from './systems.ts';
import { isVehicle } from '../src/catalog/vehicleAssemblies.ts';
import { vehicleDrawings } from '../src/catalog/vehicleReferences.ts';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { parentOf, meshIds, type MeshId } from '../src/catalog/index.ts';
import { consumables, partRows, searchParts } from '../src/catalog/lookup.ts';
import { references, type Plate } from '../src/catalog/references.ts';
import { drawings } from '../src/catalog/oem.ts';
import { counted, paired, bothValveTrains } from './quantities.ts';

// Use a fixed source extract independent of the model. Repeated source rows
// survive the join, including identical references for different build options.
const input = readFileSync('assets/catalog.tsv', 'utf8').trimEnd().split(/\r?\n/).slice(1);
type Target = MeshId | 'engine';
const targets: Target[] = ['engine', ...meshIds.filter((id) => !isVehicle(parentOf[id]))];
const mappings = targets.flatMap((id) =>
  partRows(id)
    .filter((row) => !Object.hasOwn(vehicleDrawings, row.plate))
    .map((row) => ({ id, row })),
);
const matched = new Set<Target>();
const matchedNumbers = new Set<string>();
const sources = new Set<string>();
const workPlates = new Set<string>();
const report = [
  [
    'Quelle',
    'Zeile',
    'Tafel',
    'Position',
    'BMW-Nummer',
    'Katalogmenge',
    'Ab',
    'Bis',
    'Auswahl',
    'Bauteil',
    'Darstellung',
    'Mengentest',
    'Modell-IDs',
    '3D-Ansicht',
    'Quelltafel',
  ],
];
let primary = 0,
  supplies = 0,
  notices = 0;
for (const line of input) {
  const fields = line.split('\t');
  assert.equal(fields.length, 9, line);
  const [source, index, code, pos, num, qty] = fields;
  assert(Object.hasOwn(drawings, code), line);
  const plate = code as Plate;
  const [ref] = references([plate]);
  sources.add(code);
  const book = source === '61EE';
  if (book) {
    assert.equal(Number(index), 9 + primary++, line);
    workPlates.add(code);
  } else assert.equal(source, 'BMW Sklep');
  const sourceUrl = book ? ref.realOEM : ref.drawing;
  if (!qty) {
    assert(
      !book &&
        ((code === '11_7898' && pos === '01' && num === '01104444444') ||
          (code === '18_1484' && ['04', '05'].includes(pos) && num === '84210300311')),
      line,
    );
    report.push([
      ...fields,
      code === '11_7898' ? 'Kühlmittelhinweis' : 'Nicht angeboten',
      'Kataloghinweis',
      '–',
      '',
      '',
      sourceUrl,
    ]);
    notices++;
    continue;
  }

  const candidates = mappings.filter(
    ({ row }) =>
      row.plate === plate && (num ? row.variants.some((v) => v.number === num) : row.variants.length === 0),
  );
  let hits = candidates.filter(({ row }) => row.position === pos);
  // A companion entry may refer back to a numbered position on this sheet.
  if (!hits.length && pos === '–') hits = candidates;
  assert(hits.length, 'Keine Modellzuordnung für ' + line);
  const ids = [...new Set(hits.map((hit) => hit.id))];
  const [first] = ids;
  const service = consumables.has(num);
  if (service && book) supplies++;
  const usingKit = plate === '13_2528' && pos === '–' && num === '13517632572';
  for (const { id, row } of hits) {
    // One bolt is supplied per companion entry. Position 04 lists two.
    if (usingKit) assert.equal(qty, '1');
    assert.equal(row.quantity, usingKit ? 2 : Number(qty), 'Menge ' + line);
    if (num) {
      assert(searchParts(num).includes(id), 'Suche ' + line);
      matchedNumbers.add(num);
    }
    if (!service) matched.add(id);
  }
  const combined =
    ids.length > 1 ||
    partRows(first).filter(
      (row) =>
        row.plate === plate && row.position !== '–' && !row.variants.some((v) => consumables.has(v.number)),
    ).length > 1;
  const representation = service
    ? 'Verbrauchsmittel'
    : first === 'engine'
      ? 'Gesamtmotor'
      : !num
        ? 'Im Satz erhältlich'
        : pos === '–'
          ? 'Beistellteil'
          : combined
            ? 'Gruppiert'
            : hits[0].row.variants.length > 1 && !paired.has(first)
              ? 'Gemeinsame Variantenansicht'
              : Number(qty) > 1
                ? 'Mehrfachteil'
                : 'Einzelposition';
  const tested =
    !service &&
    pos !== '–' &&
    ids.every(
      (id) =>
        id !== 'engine' &&
        (counted.has(id) || paired.has(id)) &&
        (bothValveTrains.has(id) || partRows(id)[0].plate === plate),
    );
  report.push([
    ...fields,
    hits[0].row.title,
    representation,
    service ? '–' : usingKit ? '1 je Beistellung, 2 an Pos. 04' : tested ? 'Gruppe geprüft' : 'Katalogwert',
    ids.join(' '),
    'https://valihar.github.io/BMW-B48/#teil-' + first,
    sourceUrl,
  ]);
}
assert.equal(primary, 490);
assert.equal(supplies, 10);
assert.equal(workPlates.size, 47);
assert.equal(sources.size, 54);
assert.equal(input.length, 536);
assert.equal(notices, 3);
for (const id of targets) assert(matched.has(id), 'Ohne Quellzeile: ' + id);
for (const { row } of mappings)
  for (const { number } of row.variants) assert(matchedNumbers.has(number), 'Ohne Quellnummer: ' + number);
const csv =
  report.map((row) => row.map((field) => '"' + field.replaceAll('"', '""') + '"').join(',')).join('\n') +
  '\n';
const path = 'docs/parts.csv';
if (process.argv.includes('--check')) {
  assert(readFileSync(path, 'utf8') === csv, 'Teileliste veraltet. Bitte npm run inventory ausführen.');
} else writeFileSync(path, csv);
console.log(
  primary,
  '61EE rows including',
  supplies,
  'supplies,',
  input.length - primary,
  'additional rows,',
  notices,
  'notices,',
  matchedNumbers.size,
  'numbers,',
  matched.size - 1,
  'mesh targets,',
  counted.size + paired.size,
  'counted groups',
);

checkSystems(process.argv.includes('--check'));
