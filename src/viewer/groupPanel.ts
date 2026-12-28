import { catalog, hasBreakdown, type MeshId, type PartId, type AssemblyId } from '../catalog/index.ts';
import type { Route } from './navigation.ts';
import type { Groups } from './groups.ts';
import { $, icon } from './ui.ts';

export function groupControls(groups: Groups, select: (i: number) => void) {
  const filters = $('filters');
  const units = groups.units.length;
  const noun =
    groups.route.kind === 'assembly'
      ? units === 1
        ? 'Teil'
        : 'Teile'
      : units === 1
        ? 'Baugruppe'
        : 'Baugruppen';
  $('pieceCount').textContent = units + ' ' + noun;
  $('pieces').setAttribute('aria-label', units + ' ' + noun + ' verwalten');
  $('context').hidden = !groups.canShowCasing;
  $('restore').hidden = !groups.removed.size;
  $('restore').textContent = groups.removed.size + ' einblenden';
  $('colors').setAttribute('aria-pressed', String(groups.colored));
  const names = groups.isEngine ? ['Gesamt', 'Innenleben', 'Fahrzeug'] : groups.filters;
  const active = groups.route.kind === 'innenleben' ? 0 : groups.filter;
  filters.hidden = !names.length;
  if (filters.dataset.names !== names.join('/')) {
    filters.dataset.names = names.join('/');
    filters.replaceChildren(
      ...names.map((name, i) => {
        const b = document.createElement('button');
        b.textContent = name;
        b.dataset.filter = String(i - 1);
        b.onclick = () => select(i - 1);
        return b;
      }),
    );
  }
  Array.from(filters.children).forEach((el, i) => el.setAttribute('aria-pressed', String(i === active + 1)));
}

export function tree(
  groups: Groups,
  navigate: (route: Route) => void,
  detail: (id: PartId) => void,
  update: () => void,
) {
  const sets: MeshId[][] = [];
  const actions: (() => void)[] = [];
  function action(fn: () => void) {
    return `data-action="${actions.push(fn) - 1}"`;
  }
  function eye(title: string, ids: MeshId[]) {
    const index = sets.push(ids) - 1;
    return `<button class="eye" data-set="${index}" data-title="${title}"></button>`;
  }
  function swatch(id: MeshId) {
    return groups.colored ? `<i style="background:${groups.colors.get(id)}"></i>` : '';
  }
  function link(title: string, route: Route) {
    return `<button class="inspect" ${action(() => navigate(route))}
      aria-label="${title} öffnen" title="${title} öffnen">${icon('cube', 16)}</button>`;
  }
  function row(id: MeshId) {
    const title = catalog[id].title;
    return `<div class="tree-row">
      <button class="name" data-mesh="${id}" ${action(() => detail(id))}>${swatch(id)}${title}</button>
      ${eye(title, [id])}
    </div>`;
  }
  function branch(id: AssemblyId) {
    if (!hasBreakdown(id)) return row(id);
    const title = catalog[id].title;
    const ids = groups.matches(id);
    return `<div class="tree-branch">
      <details>
        <summary>${icon('down', 15)}${swatch(ids[0])}<span>${title}</span><small data-count></small></summary>
        ${ids.map(row).join('')}
      </details>
      <div class="branch-actions">${link(title, { kind: 'assembly', id })}${eye(title, ids)}</div>
    </div>`;
  }
  const sections = groups.rows.map((section) => {
    const { title, ids, family } = section;
    const content = groups.route.kind === 'assembly' ? ids.map(row) : groups.roots(section).map(branch);
    return `<div class="tree-section">
      <details ${family ? '' : 'open'}>
        <summary>${icon('down', 16)}${family ? swatch(ids[0]) : ''}<span>${title}</span><small data-count></small></summary>
        ${content.join('')}
      </details>
      <div class="branch-actions">${family ? link(title, { kind: 'group', name: family }) : ''}${eye(title, ids)}</div>
    </div>`;
  });
  const html = `<div class="tree">
    <div class="tree-status"><span aria-live="polite"></span><button data-restore>Alle einblenden</button></div>
    ${sections.join('')}
    <p class="small">Öffne eine Gruppe mit dem Pfeil. Der Würfel zeigt sie separat. Mit dem Auge blendest du Teile ein und aus.</p>
  </div>`;
  function bind() {
    const root = $('body').querySelector<HTMLElement>('.tree')!;
    const restore = root.querySelector<HTMLButtonElement>('[data-restore]')!;
    const buttons = root.querySelectorAll<HTMLButtonElement>('[data-set]');
    function refresh() {
      const visible = groups.visible;
      root.querySelector('.tree-status span')!.textContent =
        visible.size + ' von ' + (visible.size + groups.removed.size) + ' sichtbar';
      restore.disabled = !groups.removed.size;
      for (const b of buttons) {
        const ids = sets[Number(b.dataset.set)];
        const count = ids.filter((id) => visible.has(id)).length;
        const full = count === ids.length;
        b.title = b.dataset.title + (full ? ' ausblenden' : ' einblenden');
        b.setAttribute('aria-label', b.title);
        b.setAttribute('aria-pressed', full ? 'true' : count ? 'mixed' : 'false');
        b.disabled = full && !groups.canHide(ids);
        b.innerHTML = icon(count ? 'eye' : 'hidden', 17);
        const row = b.closest<HTMLElement>('.tree-row,.tree-branch,.tree-section')!;
        row.classList.toggle('muted', !count);
        const label = row.querySelector(':scope > details > summary > [data-count]');
        if (label) label.textContent = count + '/' + ids.length;
      }
    }
    restore.onclick = () => {
      groups.removed.clear();
      refresh();
      update();
    };
    buttons.forEach(
      (b) =>
        (b.onclick = () => {
          groups.toggle(sets[Number(b.dataset.set)]);
          refresh();
          update();
        }),
    );
    root
      .querySelectorAll<HTMLButtonElement>('[data-action]')
      .forEach((b) => (b.onclick = actions[Number(b.dataset.action)]));
    refresh();
  }
  return { html, bind };
}
