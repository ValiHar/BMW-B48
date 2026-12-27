import { assemblies, catalog, families, breakdowns, members, parentOf } from '../catalog/index.js';
import { references } from '../catalog/references.js';
import { partRows } from '../catalog/lookup.js';
import { partsList } from './catalogPanel.js';
export { resultRows } from './catalogPanel.js';
import { icon } from './ui.js';
const motionButton = `<button id="motion">${icon('drive', 18)} Kurbeltrieb bewegen</button>`;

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
  const plates = [...new Set([...part.plates, ...partRows(id).map((row) => row.plate)])];
  const refs = references(plates, part.callout)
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
    ${['pistons', 'crank', 'caps'].includes(parentOf[id] ?? id) ? motionButton : ''}
    <button id="solo" class="${drill ? '' : 'main'}">${alone ? 'Zur Übersicht' : 'Einzeln ansehen'}</button>
    <button id="all">Baugruppen</button>
  </div>
  ${drill ? `<div class="components">${componentList(id, 'data-component')}</div>` : partsList(id)}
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
  return `<input id="partSearch" type="search" aria-label="Name, Tafel oder Teilenummer" placeholder="Name, Tafel oder Teilenummer" autocomplete="off">
    <div id="results" aria-live="polite" hidden></div>
    <div id="groups"><button id="showall">Gesamter Motor · ${Object.keys(assemblies).length} Gruppen</button>
    ${motionButton}<button id="casings">${icon('cube', 18)} Motorgehäuse ansehen</button>${selected}<p class="small">Mit dem Würfel öffnest du die Einzelteile einer Baugruppe.</p>${sections.join('')}</div>`;
}

export const aboutPanel = `
<p>BMW X1 xDrive23i · U11 · Europa. Der aufgeladene Reihenvierzylinder arbeitet mit variablem Ventilhub, verstellbaren Nockenwellen und zwei Einspritzsystemen.</p>
<dl>
  <dt>Hubraum</dt><dd>1.998 cm³</dd>
  <dt>Bohrung × Hub</dt><dd>82 × 94,6 mm</dd>
  <dt>Pleuellänge</dt><dd>148,2 mm</dd>
  <dt>Verdichtung</dt><dd>11,1 : 1</dd>
  <dt>Ventile</dt><dd>4 je Zylinder</dd>
  <dt>Benzinmotor</dt><dd>150 kW · 204 PS<br>5.000–6.500 min⁻¹</dd>
  <dt>Drehmoment</dt><dd>320 Nm<br>1.500–4.000 min⁻¹</dd>
  <dt>E-Motor · 48 V</dt><dd>14 kW · 55 Nm</dd>
  <dt>Systemleistung</dt><dd>160 kW · 218 PS</dd>
  <dt>Systemmoment</dt><dd>360 Nm</dd>
</dl>
<p>Im Miller-Verfahren schließen die Einlassventile früher. Die Saugrohreinspritzung ergänzt die Direkteinspritzung. Der 48-V-Motor sitzt im Doppelkupplungsgetriebe außerhalb des Modells.</p>
<p>„Motorgehäuse ansehen“ blendet die Anbauteile aus. Der Regler trennt die Guss- und Deckelteile und legt die Dichtflächen frei.</p>
<p>Das Kolbensymbol öffnet den Kurbeltrieb. Drehe die Kurbelwelle mit dem Regler oder starte die Zeitlupe. Der Kolbenweg wird ab dem oberen Totpunkt für die Zylinderpaare 1 und 4 sowie 2 und 3 angezeigt.</p>
${partsList('engine')}
<p class="small">Unter „Baugruppen“ kannst du nach Bezeichnung, Tafel oder BMW-Teilenummer suchen. Der Würfel öffnet eine Explosionsansicht. Ziehen dreht das Modell, das Mausrad oder zwei Finger ändern die Vergrößerung.</p>
<div class="refs">
  ${externalLink('https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3', 'BMW X1 · technische Daten')}
  ${externalLink('https://www.press.bmwgroup.com/france/article/attachment/T0395413FR/556080#page=23', 'BMW · Motorentechnik')}
  ${externalLink(references(['11_9077'], '01')[0].realOEM, 'B48A20P · Tafel 11_9077')}
  ${externalLink(references(['11_9055'], '04')[0].realOEM, 'Pleuelsatz · Tafel 11_9055')}
  ${externalLink('https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX', 'Teilekatalog U11 · 61EE')}
</div>
<p class="small">Lernmodell für die Katalogvariante 61EE. Die Farben unterscheiden die Kabelstränge nach Zeichnung. Konturen, Schlauch- und Kabelwege, Steckerzuordnung sowie einzelne Einbauorte sind angenähert. Bauzeit und Ausstattung beeinflussen die Teileauswahl. Keine Montageanleitung.</p>`;
