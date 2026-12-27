export const aboutPanel =
  '<p>Vierzylinder-Turbobenziner im BMW X1 xDrive23i (U11).</p><dl><dt>Hubraum</dt><dd>1.998 cm³</dd><dt>Bohrung × Hub</dt><dd>82 × 94,6 mm</dd><dt>Verbrennungsmotor</dt><dd>204 PS</dd><dt>Mit 48-V-System</dt><dd>218 PS</dd></dl><p>Zum Drehen ziehen, zum Zoomen Mausrad oder zwei Finger verwenden. Über „Baugruppen“ lässt sich ein ganzes System oder ein einzelnes Teil auswählen.</p><div class="refs"><a href="https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3" target="_blank" rel="noopener noreferrer">BMW-Pressemappe zum X1 ↗</a><a href="https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX" target="_blank" rel="noopener noreferrer">Teilekatalog U11 · 61EE ↗</a></div><p class="small">Eigenständiges 3D-Lernmodell nach BMW-Daten und Teilezeichnungen. Die Katalogvariante 61EE dient als Referenz. Baujahr und Ausstattung können Details verändern. Konturen, Innenkanäle, Schlauchwege und Abstände sind angenähert. Die Farben der Kabelstränge folgen der Teilezeichnung. Ihre Verlegung, die Steckerbelegung und einzelne Kleinteile sind schematisch. Das Getriebe mit dem 48-V-Elektromotor ist ausgelassen. Die Bewegung erklärt die Anordnung. Sie ist keine Montageanleitung.</p>';
import { assemblies, catalog, families, breakdowns, members, parentOf } from '../catalog/index.js';
import { references } from '../catalog/references.js';
import { icon } from './ui.js';

function externalLink(href, label) {
  return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

function componentList(id, attribute) {
  return members[id]
    .map((child) => {
      const { title, callout } = catalog[child];
      return `<button ${attribute}="${child}"><span>${callout}</span>${title}</button>`;
    })
    .join('');
}
export function partPanel(id, alone) {
  const part = catalog[id];
  const refs = references(part.plates, part.callout)
    .map(
      ({ code, position, realOEM, drawing }) =>
        `<div>${externalLink(realOEM, code + (position ? ' · Pos. ' + position : ''))}
    ${drawing ? externalLink(drawing, 'Zeichnung') : ''}</div>`,
    )
    .join('');
  const fact = part.fact ?? assemblies[parentOf[id]].title + ' · Pos. ' + part.callout;
  const drill = breakdowns[id];
  return `<p>${part.description}</p>
  <div class="fact">${icon('cube', 17)}${fact}</div>
  <div class="actions">
    ${drill ? `<button id="explode" class="main">${icon('cube', 17)} ${members[id].length} Einzelteile aufklappen</button>` : ''}
    <button id="solo" class="${drill ? '' : 'main'}">${alone ? 'Zur Übersicht' : 'Einzeln ansehen'}</button>
    <button id="all">Baugruppen</button>
  </div>
  ${drill ? `<div class="components">${componentList(id, 'data-component')}</div>` : ''}
  <div class="refs">Teilekatalog · RealOEM und BMW Sklep${refs}</div>`;
}

export function menuPanel(assembly) {
  const selected = assembly
    ? `<section><div class="section"><h3>${assemblies[assembly].title}</h3></div>
    <div class="components">${componentList(assembly, 'data-part')}</div></section>`
    : '';
  const sections = Object.entries(families).map(([name, group], i) => {
    const rows = group
      .map((id) => {
        const title = assemblies[id].title;
        return `<div class="part-row">
        <button data-part="${id}">${title}</button>
        ${breakdowns[id] ? `<button data-explode="${id}" title="${title} aufklappen" aria-label="${title} aufklappen">${icon('cube', 15)} ${members[id].length}</button>` : ''}
      </div>`;
      })
      .join('');
    return `<section><div class="section"><h3>${name}</h3><button data-show="${i}">Ansehen</button></div><div class="parts">${rows}</div></section>`;
  });
  return `<button id="showall">Gesamter Motor · ${Object.keys(assemblies).length} Gruppen</button>
    ${selected}<p class="small">Mit dem Würfel öffnest du die Einzelteile einer Baugruppe.</p>${sections.join('')}`;
}
