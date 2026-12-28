import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { meshIds, parentOf, type MeshId } from '../src/catalog/index.ts';
import { partRows } from '../src/catalog/lookup.ts';
import { isVehicle } from '../src/catalog/vehicleAssemblies.ts';

const views = meshIds.flatMap((id) => partRows(id).map((row) => ({ id, row })));
const reportPath = 'docs/systems.csv';
const counts = [53, 73, 92, 13, 84, 107, 599, 92, 1516, 134];

function classify(
  kind: string,
  plate: string,
  position: string,
  numbered: boolean,
  mapped: boolean,
  quantityMatches: boolean,
) {
  if (kind === 'Connector') return 'Anschluss offen';
  if (kind === 'Placeholder') return 'Kataloghinweis';
  if (kind === 'Consumable') return 'Betriebsstoff';
  if (!numbered) return mapped ? 'Form ohne Teilenummer' : 'VIN erforderlich';
  if (!mapped) return 'Offen';
  if (!quantityMatches) return 'Menge abweichend';
  if (plate === '31_2286' && ['01', '06', '07'].includes(position)) return 'Nur Vorderachse';
  return 'Modellposition';
}

export function checkSystems(check: boolean) {
  const [header, ...lines] = readFileSync('assets/systems.tsv', 'utf8').trimEnd().split(/\r?\n/);
  const report = [[...header.split('\t'), 'Zuordnung', 'Modell-IDs', '3D-Ansicht', 'Quelltafel']];
  const linked = new Set<MeshId>();
  const lookup = new Map<string, number>();
  const totals = counts.map(() => 0);
  const locations = new Set<string>();
  const numbers = new Set<string>();
  const statusCounts = new Map<string, number>();
  for (const line of lines) {
    const fields = line.split('\t');
    assert.equal(fields.length, 13);
    const [system, index, plate, position, number, qty, , , kind] = fields;
    const i = Number(system.slice(0, 2)) - 1;
    assert.equal(Number(index), 2 + totals[i]++, line);
    assert.match(plate, /^\d{2}_[A-Z0-9]{4}$/);
    locations.add(plate);
    if (number) {
      assert.match(number, /^[A-Z0-9]{11}$/);
      numbers.add(number);
    }
    // Reusing a number on a different plate does not prove installation here.
    // Connector listings describe circuits, not one instance per repair number.
    const pos = position === '--' || !position ? '–' : position;
    const matches = views.filter(
      ({ row: r }) =>
        r.plate === plate &&
        r.position === pos &&
        (number ? r.variants.some((v) => v.number === number) : !r.variants.length && kind === 'Unresolved'),
    );
    const selected = matches.filter(({ row: r }) => r.quantity === Number(qty));
    // Unnumbered companion positions can point back to a kit already
    // drawn elsewhere. Expose that link without claiming another instance.
    const related =
      pos === '–' && number && (kind === 'Companion' || kind === 'Engine list') && !matches.length
        ? views.filter(({ row }) => row.variants.some((v) => v.number === number))
        : [];
    const candidates = selected.length ? selected : matches.length ? matches : related;
    const ids = [...new Set(candidates.map((v) => v.id))];
    const status = related.length
      ? 'Beistellverweis'
      : classify(kind, plate, position, !!number, ids.length > 0, selected.length > 0);
    statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);
    if (status === 'Modellposition') lookup.set(system, (lookup.get(system) ?? 0) + 1);
    if (matches.length && kind !== 'Connector') for (const id of ids) linked.add(id);
    report.push([
      ...fields,
      status,
      ids.join(' '),
      ids.length ? 'https://valihar.github.io/BMW-B48/#teil-' + ids[0] : '',
      'https://www.realoem.com/bmw/enUS/showparts?diagId=' + plate + '&id=61EE-EUR---U11-BMW-X1+23iX',
    ]);
  }
  assert.deepEqual(totals, counts);
  assert.equal(locations.size, 253);
  assert.equal(numbers.size, 1683);
  for (const id of meshIds)
    if (isVehicle(parentOf[id])) assert(linked.has(id), 'Fehlende Quellzeile für ' + id);
  const csv =
    report.map((row) => row.map((field) => '"' + field.replaceAll('"', '""') + '"').join(',')).join('\n') +
    '\n';
  if (check)
    assert.equal(readFileSync(reportPath, 'utf8') === csv, true, 'Bitte npm run inventory ausführen.');
  else writeFileSync(reportPath, csv);
  console.log('Vehicle systems', Object.fromEntries(lookup), Object.fromEntries(statusCounts));
}
