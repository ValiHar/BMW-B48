import {
  assemblies,
  meshIds,
  catalog,
  families,
  hasBreakdown,
  members,
  parentOf,
  type PartId,
  type BreakdownId,
} from '../catalog/index.ts';
import { drawings } from '../catalog/oem.ts';
import { references } from '../catalog/references.ts';
import { partRows } from '../catalog/lookup.ts';
import { partsList } from './catalogPanel.ts';
export { resultRows } from './catalogPanel.ts';
import { icon } from './ui.ts';
const motionButton = `<button id="motion">${icon('drive', 18)} Kurbeltrieb bewegen</button>`;

function externalLink(href: string, label: string) {
  return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

const auditLink =
  externalLink('https://github.com/ValiHar/BMW-B48/blob/main/docs/parts.csv', 'Teileliste Motor') +
  externalLink('https://github.com/ValiHar/BMW-B48/blob/main/docs/systems.csv', 'Teileliste Fahrzeug');
function componentList(id: BreakdownId, attribute: 'data-component' | 'data-part') {
  return members[id]
    .map((child) => {
      const { title, callout } = catalog[child];
      return `<button ${attribute}="${child}"><span>${callout}</span>${title}</button>`;
    })
    .join('');
}
export function partPanel(id: PartId, alone: string, canHide: boolean, showParent: boolean) {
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
  const drill = hasBreakdown(id);
  return `<p>${part.description}</p>
  <div class="fact">${icon('cube', 17)}${fact}</div>
  <div class="actions">
    ${drill ? `<button id="explode" class="main">${icon('cube', 17)} ${members[id].length} Einzelteile aufklappen</button>` : ''}
    ${['pistons', 'crank', 'caps'].includes(parentOf[id] ?? id) ? motionButton : ''}
    <button id="solo" class="${drill ? '' : 'main'}">${alone ? 'Zur Übersicht' : 'Einzeln ansehen'}</button>
    ${canHide ? '<button id="hidePart">Ausblenden</button>' : ''}
    ${showParent ? '<button id="parentView">' + assemblies[parentOf[id]].title + ' erkunden</button>' : ''}
    <button id="all">Baugruppen</button>
  </div>
  ${drill ? `<div class="components">${componentList(id, 'data-component')}</div>` : partsList(id)}
  <div class="refs">Teilekatalog · RealOEM und BMW Sklep${refs}</div>`;
}

export function menuPanel(assembly: BreakdownId | '') {
  const selected = assembly
    ? `<section><div class="section"><h3>${assemblies[assembly].title}</h3></div>
    <div class="components">${componentList(assembly, 'data-part')}</div></section>`
    : '';
  const sections = Object.entries(families).map(([name, group], i) => {
    const rows = group
      .map((id) => {
        const title = catalog[id].title;
        return `<div class="part-row">
        <button data-part="${id}">${title}</button>
        ${hasBreakdown(id) ? `<button data-explode="${id}" title="${title} aufklappen" aria-label="${title} aufklappen">${icon('cube', 15)} ${members[id].length}</button>` : ''}
      </div>`;
      })
      .join('');
    return `<div class="group-row"><details id="family-${i}" ${group.some((member) => member === assembly) ? 'open' : ''}>
      <summary>${icon('down', 16)}<span>${name}</span><small>${group.length}</small></summary>
      <div class="parts">${rows}</div>
    </details><button data-show="${i}" aria-label="${name} zusammen ansehen">Ansehen</button></div>`;
  });
  return `<div class="search">${icon('search', 18)}<input id="partSearch" type="search" aria-label="Name, Tafel oder Teilenummer" placeholder="Name, Tafel oder Teilenummer" autocomplete="off"></div>
    <div id="results" aria-live="polite" hidden></div>
    <div id="groups">${selected}
    <div class="catalog-label"><h3>Bereiche</h3><button id="vehicle">Fahrzeug</button><button id="showall">Gesamter Motor</button></div>
    ${sections.join('')}
    <p class="small">Die Fahrzeugansicht zeigt die Einbaulage der Baugruppen. Abmessungen und Leitungswege sind angenähert. Der Würfel zeigt die Einzelteile einer Baugruppe.</p>
    <div class="refs">${auditLink}</div>
    <div class="quick">${motionButton}<button id="casings">${icon('cube', 18)} Motorgehäuse ansehen</button></div></div>`;
}

export const aboutPanel = `
<p>BMW X1 xDrive23i · U11 · Europa. Der aufgeladene Reihenvierzylinder arbeitet mit variablem Ventilhub, verstellbaren Nockenwellen und zwei Einspritzsystemen.</p>
<dl>
  <dt>Teilekatalog</dt><dd>${Object.keys(drawings).length} Tafeln · ${new Set([...meshIds, 'engine' as const].flatMap((id) => partRows(id).flatMap((r) => r.variants.map((v) => v.number)))).size} Nummern</dd>
  <dt>Modell</dt><dd>${meshIds.length} Teile und Teilesätze</dd>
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
<p>Im Miller-Verfahren schließen die Einlassventile früher. Die Saugrohreinspritzung ergänzt die Direkteinspritzung. Der 48-V-Motor sitzt im Doppelkupplungsgetriebe. Öffne „Fahrzeug“, um dem Kraftfluss bis zur Hinterachse zu folgen.</p>
<p>„Gehäuse“ blendet die Anbauteile aus. Der Regler trennt die Guss- und Deckelteile und legt die Dichtflächen frei.</p>
<p>„Kurbeltrieb“ öffnet die Bewegungsansicht. Drehe die Kurbelwelle mit dem Regler oder starte die Zeitlupe. Der Kolbenweg wird ab dem oberen Totpunkt für die Zylinderpaare 1 und 4 sowie 2 und 3 angezeigt.</p>
${partsList('engine')}
<p class="small">Unter „Baugruppen“ kannst du nach Bezeichnung, Tafel oder BMW-Teilenummer suchen. Der Würfel öffnet eine Explosionsansicht. Ziehen dreht das Modell. Mit Umschalt und Ziehen verschiebst du es. Mausrad oder zwei Finger ändern die Vergrößerung. Die Tasten 1 bis 7 wechseln den Blickwinkel. Mit / öffnest du die Suche und mit Esc gehst du zurück.</p>
<p class="small">Über die Teilezahl öffnest du die Gruppen. Mit dem Auge blendest du einzelne Teile oder ganze Gruppen aus. Die Palette färbt zusammengehörige Teile ein. Beim Kabelbaum und im Innenleben zeigt das Schichtensymbol das Gehäuse im Hintergrund.</p>
<p class="small">Mit L schaltest du Beschriftungen ein und aus. Über den Pfeil am Etikett kannst du Einzelteile, kompakte Namen oder Katalogdaten wählen. Automatisch erscheinen ab 1,45-facher Vergrößerung die Namen der Einzelteile.</p>
<div class="refs">
  ${externalLink('https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3', 'BMW X1 · technische Daten')}
  ${externalLink('https://www.press.bmwgroup.com/france/article/attachment/T0395413FR/556080#page=23', 'BMW · Motorentechnik')}
  ${auditLink}
  ${externalLink(references(['11_9077'], '01')[0].realOEM, 'B48A20P · Tafel 11_9077')}
  ${externalLink(references(['11_9055'], '04')[0].realOEM, 'Pleuelsatz · Tafel 11_9055')}
  ${externalLink('https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX', 'Teilekatalog U11 · 61EE')}
</div>
<p class="small">Lernmodell für die Katalogvariante 61EE. Die Farben unterscheiden die Kabelstränge nach Zeichnung. Konturen, Schlauch- und Kabelwege, Steckerzuordnung sowie einzelne Einbauorte sind angenähert. Bauzeit und Ausstattung beeinflussen die Teileauswahl. Keine Montageanleitung.</p>`;
