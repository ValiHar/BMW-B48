import { counted, paired, bothValveTrains, vehicleCounted } from '../scripts/quantities.ts';
import assert from 'node:assert/strict';
import { meshIds } from '../src/catalog/index.ts';
import { drawings } from '../src/catalog/oem.ts';
import { partRows, searchParts, groupFor } from '../src/catalog/lookup.ts';
import { references, type Plate } from '../src/catalog/references.ts';

import type { Group } from 'three';
export function checkCatalog(groups: Record<string, Group>) {
  const mapped = new Set<string>(),
    numbers = new Set<string>();
  for (const id of ['engine', ...meshIds] as const) {
    const rows = partRows(id);
    assert(rows.length, id);
    for (const { plate, position, title, quantity, variants } of rows) {
      mapped.add(plate + '/' + position);
      assert(title && Number.isInteger(quantity) && quantity > 0, id);
      assert(searchParts(plate).includes(id), id);
      for (const v of variants) {
        assert.match(v.number, /^[A-Z0-9]{11}$/);
        for (const date of [v.from, v.until]) if (date) assert.match(date, /^(0[1-9]|1[012])\/\d{4}$/);
        assert(searchParts(v.number).includes(id), id + ' ' + v.number);
        numbers.add(v.number);
      }
    }
  }
  for (const plate of Object.keys(drawings) as Plate[]) {
    const items = drawings[plate];
    const [{ drawing, realOEM }] = references([plate]);
    const url = new URL(drawing);
    assert.equal(new URL(realOEM).searchParams.get('diagId'), plate);
    assert.equal(new URL(realOEM).pathname, '/bmw/de/showparts');
    if (drawing !== realOEM) {
      assert.equal(url.host, 'www.bmw-etk.info');
      assert(url.pathname.startsWith('/teile-katalog/prd/BMW/VT/P/U11/'));
      assert(url.pathname.endsWith('/62969/' + plate.slice(0, 2) + '/' + plate + '/'));
    }
    for (const n of Object.keys(items)) assert(mapped.has(plate + '/' + n), plate + '/' + n);
  }
  assert.equal(searchParts('11 22 8 507 622')[0], 'flywheelScrews');
  assert.equal(searchParts('12528626671')[0], 'dummyPlug');
  assert.equal(searchParts('b48a20p')[0], 'engine');
  assert.equal(groupFor('dummyPlug'), 'harness');
  assert.deepEqual(searchParts('   '), []);
  assert.deepEqual(
    partRows('adjuster').map((r) => r.position),
    ['07', '08'],
  );
  assert.deepEqual(
    partRows('followers').map((r) => r.position),
    ['08', '07'],
  );
  for (const id of paired) {
    const row = partRows(id)[0];
    assert.equal(row.variants.length, 2, id);
    assert.equal(groups[id].children.length, row.quantity * 2, id);
  }
  for (const id of [...counted, ...vehicleCounted]) {
    // Alternative part numbers do not add extra fasteners or bearings.
    const rows = partRows(id);
    const count = rows
      .filter((row) => bothValveTrains.has(id) || row.plate === rows[0].plate)
      .reduce((n, row) => n + row.quantity, 0);
    assert.equal(groups[id].children.length, count, id);
  }
  assert(searchParts('28005A7A3B9').includes('dctWiring'));
  assert(searchParts('16115A44A09').includes('saddleTank'));
  assert.equal(partRows('roadSprings')[0].variants.length, 0);
  console.log(vehicleCounted.size, 'vehicle quantities verified');
  console.log(
    Object.keys(drawings).length,
    'drawings,',
    mapped.size,
    'positions,',
    numbers.size,
    'BMW numbers',
  );
}
