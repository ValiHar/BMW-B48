import { catalog, families, hasBreakdown, type AssemblyId, type MeshId } from '../catalog/index.ts';
import { normalize, searchable, searchParts } from '../catalog/lookup.ts';
import { auditLink } from './panels.ts';
import { resultReference } from './catalogPanel.ts';
import type { Groups, Section } from './groups.ts';
import { engineBay, familyNames, fragment, overview, parseRoute, title, type Route } from './navigation.ts';
import { systems, systemIds } from './systems.ts';
import { $, icon } from './ui.ts';

export interface ExplorerState {
  filter: number;
  query: string;
  scroll: number;
  expanded: boolean[];
  focus: string;
}

// A catalogue family can have the same members as a system under another
// name (e.g. Fahrzeugkühlung). Keep both names searchable with one result.
const destinations: { route: Route; names: string[]; note: string }[] = systemIds.map((id) => ({
  route: { kind: 'system', id },
  names: [id, systems[id].title],
  note: systems[id].roots.length + ' Baugruppen',
}));
destinations.push({
  route: { kind: 'luftweg' },
  names: ['Luftweg', 'Luftverteilung', 'Luftstrom', 'Lüftung'],
  note: 'Klima',
});
destinations.push({
  route: { kind: 'assembly', id: 'vehicleHarness' },
  names: ['Fahrzeugkabelbaum', 'Hauptkabelbaum', 'Verkabelung'],
  note: 'Bordnetz',
});
destinations.push({ route: engineBay, names: ['Motorraum'], note: 'Fahrzeug' });
for (const name of familyNames) {
  const members: AssemblyId[] = families[name];
  const alias = systemIds.find(
    (id) =>
      systems[id].roots.length === members.length &&
      systems[id].roots.every((root) => members.includes(root)),
  );
  if (alias) destinations[systemIds.indexOf(alias)].names.push(name);
  else
    destinations.push({
      route: { kind: 'group', name },
      names: [name],
      note: members.length + ' Baugruppen',
    });
}
for (const kind of ['innenleben', 'gehaeuse', 'kurbeltrieb'] as const) {
  const route = { kind };
  destinations.push({ route, names: [kind, title(route)], note: 'Motor' });
}

export function searchViews(query: string) {
  const key = normalize(query);
  if (!key) return [];
  const rank = ({ names }: (typeof destinations)[number]) =>
    names.some((name) => normalize(name) === key) ? 0 : 1;
  return destinations
    .filter(({ names }) => names.some((name) => normalize(name).includes(key)))
    .sort((a, b) => rank(a) - rank(b));
}

// Browse only the current filter, but search the entire model. A search
// result reuses the same visibility set as its row in the tree.
export function explorer(
  groups: Groups,
  navigate: (route: Route) => void,
  detail: (id: string) => void,
  update: () => void,
) {
  const { route } = groups;
  const sets = new Map<string, MeshId[]>();
  const moving = route.kind === 'kurbeltrieb';
  function eye(key: string, name: string, ids?: MeshId[]) {
    if (moving) return '';
    if (ids) sets.set(key, ids);
    if (!sets.has(key)) return '';
    return `<button class="eye" data-set="${key}" data-title="${name}"></button>`;
  }
  function swatch(id: MeshId) {
    return groups.colored ? `<i style="background:${groups.colors.get(id)}"></i>` : '';
  }
  function inspect(target: Route) {
    const label = title(target) + ' in 3D öffnen';
    const extra =
      target.kind === 'assembly'
        ? `data-explode="${target.id}"`
        : target.kind === 'system'
          ? `data-open-system="${target.id}"`
          : '';
    return `<button class="inspect" data-link="${fragment(target)}" ${extra} title="${label}" aria-label="${label}">${icon('cube', 17)}</button>`;
  }
  function row(id: MeshId) {
    const name = catalog[id].title;
    return `<div class="tree-row"><button class="name" data-part="${id}" data-mesh="${id}">${swatch(id)}${name}</button>${eye(id, name, [id])}</div>`;
  }
  function branch(
    key: string,
    name: string,
    ids: MeshId[],
    contents: string,
    target?: Route,
    expanded = false,
  ) {
    const assembly = target?.kind === 'assembly';
    return `<div class="${assembly ? 'tree-branch' : 'tree-section'}">
      <details ${expanded ? 'open' : ''}>
        <summary>${icon('down', 15)}${target ? swatch(ids[0]) : ''}<span>${name}</span><small data-count></small></summary>
        ${contents}
      </details>
      <div class="branch-actions">${target ? inspect(target) : ''}${eye(key, name, ids)}</div>
    </div>`;
  }
  function assembly(id: AssemblyId): string {
    if (!hasBreakdown(id)) return row(id);
    const ids = groups.matches(id);
    const info = `<button class="assembly-info" data-part="${id}">${icon('info', 15)} Zur Baugruppe</button>`;
    return branch(id, catalog[id].title, ids, info + ids.map(row).join(''), { kind: 'assembly', id });
  }
  function section(scope: Section, index: number): string {
    const { title: name, ids, family, system } = scope;
    const roots = groups.roots(scope);
    const leaves = route.kind === 'assembly' || route.kind === 'luftweg' || moving;
    const target: Route | undefined = system
      ? { kind: 'system', id: system }
      : family
        ? { kind: 'group', name: family }
        : undefined;
    // The engine has 41 assemblies, so keep its family level even when
    // browsing from the full vehicle. Other systems have at most five.
    let contents: string;
    if (system === 'motor') {
      const active = new Set(ids);
      contents = familyNames
        .map((family, i) => {
          const ids = families[family].flatMap((root) => groups.matches(root)).filter((id) => active.has(id));
          return ids.length ? section({ title: family, family, ids }, i) : '';
        })
        .join('');
    } else {
      contents = leaves ? ids.map(row).join('') : roots.map(assembly).join('');
    }
    if (!leaves && !target && roots.length === 1) return contents;
    return branch('section-' + (system ?? index), name, ids, contents, target, !target);
  }
  const scope = groups.filter >= 0 ? groups.filters[groups.filter + 1] : title(route);
  const links =
    route.kind === 'overview' && !route.bay
      ? '<small></small>'
      : `<button class="all-systems" data-link="${fragment(overview)}">${icon('arrow', 15)}Alle Bereiche</button>`;
  const html = `<div class="search">${icon('search', 18)}
      <input id="partSearch" type="search" aria-label="Alle Bereiche, Teile, Tafeln und BMW-Nummern durchsuchen" placeholder="Bereich, Teil, Tafel oder BMW-Nr." autocomplete="off" spellcheck="false" aria-controls="results">
    </div>
    <div class="tree">
      <div id="results" aria-live="polite" hidden></div>
      <div id="groups">
        <div class="tree-status"><b>${scope}</b>${links}</div>
        <div class="tree-restore" hidden><span aria-live="polite"></span><button data-restore>Alle einblenden</button></div>
        ${groups.rows.map(section).join('')}
        <div class="tree-key">${icon('cube', 15)}3D-Ansicht ${moving ? '' : icon('eye', 16) + 'Sichtbarkeit'}</div>
        <div class="refs"><div>${auditLink}</div></div>
        <div class="actions">
          <button data-link="#kurbeltrieb">${icon('drive', 18)} Kurbeltrieb bewegen</button>
          <button data-link="#gehaeuse">${icon('cube', 18)} Motorgehäuse ansehen</button>
        </div>
      </div>
    </div>`;

  function results(query: string) {
    const views = searchViews(query);
    const hits = searchParts(query);
    if (!views.length && !hits.length)
      return '<p class="small">Keine Treffer im Fahrzeug. Versuche eine andere Bezeichnung, Tafel oder Teilenummer.</p>';
    const links = views.map(({ route, note }) => {
      const key = route.kind === 'system' ? route.id : fragment(route).slice(1);
      return `<button class="view-hit" data-target="${key}" data-link="${fragment(route)}">${icon('cube', 17)}<b>${title(route)}</b><small>${note}</small></button>`;
    });
    const parts = hits.map((id) => {
      const name = searchable[id].title;
      return `<div class="tree-row"><button class="name" data-result="${id}"><b>${name}</b><small>${resultReference(id, query)}</small></button>${eye(id, name)}</div>`;
    });
    const count = views.length + hits.length;
    return `<div class="tree-status">${count} Treffer im Fahrzeug</div>${links.join('')}${parts.join('')}`;
  }
  let focus = '';
  function state(): ExplorerState {
    return {
      filter: groups.filter,
      query: $('partSearch').value,
      scroll: $('panel').scrollTop,
      expanded: Array.from($('groups').querySelectorAll('details'), (item) => item.open),
      focus,
    };
  }
  function bind(previous?: ExplorerState, focusSearch = false) {
    const panel = $('panel'),
      search = $('partSearch'),
      found = $('results'),
      browse = $('groups');
    const tree = $('body').querySelector<HTMLElement>('.tree')!;
    const restore = browse.querySelector<HTMLElement>('.tree-restore')!;
    function refresh() {
      const visible = groups.visible;
      restore.hidden = !groups.removed.size;
      restore.querySelector('span')!.textContent = groups.removed.size + ' ausgeblendet';
      const summary = browse.querySelector('.tree-status small');
      if (summary)
        summary.textContent = visible.size + (visible.size === 1 ? ' Teil sichtbar' : ' Teile sichtbar');
      const root = found.hidden ? browse : found;
      root.querySelectorAll<HTMLButtonElement>('[data-set]').forEach((button) => {
        const ids = sets.get(button.dataset.set!)!;
        const count = ids.filter((id) => visible.has(id)).length;
        const full = count === ids.length;
        const status = full ? 'true' : count ? 'mixed' : 'false';
        button.disabled = full && count === visible.size;
        // A toggle affects a row and its ancestors. Leave the other
        // controls in place, especially in the 700+ row vehicle tree.
        if (button.getAttribute('aria-pressed') === status && status !== 'mixed') return;
        const label = button.dataset.title + (full ? ' ausblenden' : ' einblenden');
        button.title = label;
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', status);
        button.innerHTML = icon(count ? 'eye' : 'hidden', 17);
        const row = button.closest<HTMLElement>('.tree-row,.tree-branch,.tree-section')!;
        row.classList.toggle('muted', !count);
        const badge = row.querySelector(':scope > details > summary > [data-count]');
        if (badge) badge.textContent = full ? String(count) : count + '/' + ids.length;
      });
    }
    function filter() {
      const query = search.value.trim();
      browse.hidden = !!query;
      found.hidden = !query;
      found.innerHTML = query ? results(query) : '';
      panel.scrollTop = 0;
      refresh();
    }
    tree.onclick = (e) => {
      const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button') : null;
      if (!b) return;
      const { link, part, result, set } = b.dataset;
      if (link !== undefined) return navigate(parseRoute(link));
      if (part || result) {
        focus = (result || part)!;
        return detail(focus);
      }
      if (set) groups.toggle(sets.get(set)!);
      else if (b.hasAttribute('data-restore')) groups.removed.clear();
      else return;
      refresh();
      update();
    };
    search.oninput = filter;
    const actions = () =>
      Array.from(found.querySelectorAll<HTMLButtonElement>('[data-target],[data-result]'));
    search.onkeydown = (e) => {
      if (e.key === 'Escape' && search.value) {
        e.stopPropagation();
        e.preventDefault();
        search.value = '';
        filter();
      } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        const first = actions()[0];
        if (e.key === 'Enter') first?.click();
        else first?.focus();
      }
    };
    found.onkeydown = (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const buttons = actions();
      const i = buttons.findIndex((b) => b === document.activeElement);
      if (i <= 0 && e.key === 'ArrowUp') search.focus();
      else buttons[i + (e.key === 'ArrowUp' ? -1 : 1)]?.focus();
    };
    if (previous) {
      search.value = previous.query;
      browse.querySelectorAll('details').forEach((el, i) => (el.open = previous.expanded[i]));
    }
    filter();
    if (previous) {
      const selector = found.hidden ? '[data-part]' : '[data-result]';
      const b = Array.from(tree.querySelectorAll<HTMLButtonElement>(selector)).find(
        (b) => (b.dataset.part || b.dataset.result) === previous.focus,
      );
      (b ?? search).focus({ preventScroll: true });
      panel.scrollTop = previous.scroll;
    } else if (focusSearch || matchMedia('(pointer:fine)').matches) search.focus();
  }
  return { html, state, bind };
}
