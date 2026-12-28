import {
  consumables,
  searchable,
  partRows,
  searchParts,
  groupFor,
  type SearchId,
} from '../catalog/lookup.ts';

function variantRow(v: import('../catalog/oem.ts').Variant) {
  const notes = [v.spec, v.from && 'ab ' + v.from, v.until && 'bis ' + v.until, v.ended && 'ausgelaufen']
    .filter(Boolean)
    .join(' · ');
  return `<div class="variant"><code>${v.number}</code>${notes ? `<small>${notes}</small>` : ''}</div>`;
}

export function partsList(id: SearchId) {
  const rows = partRows(id);
  if (!rows.length) return '';
  const plates = new Set(rows.map((r) => r.plate));
  const listed = new Set<string>();
  const body = rows
    .map(({ title, quantity, variants, plate, position }, i) => {
      const heading =
        plates.size > 1 && rows[i - 1]?.plate !== plate
          ? `<h4>${plate}${plate === '11_9086' ? ' · Einlass' : plate === '11_9087' ? ' · Auslass' : ''}</h4>`
          : '';
      const duplicate = plates.size > 1 && variants.length && variants.every((v) => listed.has(v.number));
      for (const v of variants) listed.add(v.number);
      return `${heading}<section><div class="item"><span>${position}</span><b>${title}</b><span>${plate === '31_0395' ? 'VIN' : quantity + '×'}</span></div>
      ${variants.some((v) => consumables.has(v.number)) ? '<small>Verbrauchsmittel · ohne eigenes 3D-Teil</small>' : ''}
      ${variants.length ? variants.map(variantRow).join('') : plate === '31_0395' ? '<small>Zuordnung mit VIN und Ausstattung erforderlich</small>' : '<small>Nicht einzeln gelistet</small>'}${duplicate ? '<small>Dieselbe Teilenummer auf einer weiteren Tafel.</small>' : ''}</section>`;
    })
    .join('');
  return `<div class="oem"><h3>BMW-Teilenummern</h3>${body}
    <p class="small">Menge je Katalogposition. Sätze können mehrere Modellteile umfassen. ${rows.some((r) => r.variants.length > 1) ? 'Mehrere Nummern können Varianten oder linke und rechte Teile bezeichnen. ' : ''}Zuordnung abhängig von Bauzeit und Ausstattung.</p></div>`;
}

export function resultRows(query: string) {
  const hits = searchParts(query);
  if (!hits.length)
    return '<p class="small">Kein Treffer im Modell. Suche nach Bezeichnung, Tafel oder Teilenummer.</p>';
  return hits
    .map((id) => {
      const parent = groupFor(id);
      const part = searchable[id];
      const rows = partRows(id);
      const plate =
        rows.find(
          (row) =>
            row.plate.replace('_', '') === query.replace(/\D/g, '') ||
            row.variants.some((v) => v.number === query.replace(/\s/g, '').toUpperCase()),
        )?.plate ?? part.plates[0];
      const position =
        plate === part.plates[0]
          ? part.callout
          : rows
              .filter((row) => row.plate === plate)
              .map((row) => row.position)
              .join(', ');
      return `<button data-result="${id}"><b>${part.title}</b><small>${parent ? searchable[parent].title + ' · ' : ''}${plate} · Pos. ${position}</small></button>`;
    })
    .join('');
}
