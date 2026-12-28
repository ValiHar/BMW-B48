import { engineViews } from './navigation.ts';
import type { Groups } from './groups.ts';
import { $ } from './ui.ts';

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
  const focused = groups.route.kind === 'system';
  $('context').hidden = !focused && !groups.canShowCasing;
  $('context').title = focused
    ? 'Fahrzeug als Orientierung in Einbaulage'
    : 'Gehäuse als Orientierung in Einbaulage';
  $('context').setAttribute('aria-label', $('context').title);
  $('restore').hidden = !groups.removed.size;
  $('restore').textContent = groups.removed.size + ' einblenden';
  $('colors').setAttribute('aria-pressed', String(groups.colored));
  const names = groups.isEngine
    ? ['Gesamt', 'Innenleben', 'Gehäuse', 'Kurbeltrieb', 'Kabelbaum']
    : groups.filters;
  const active = groups.route.kind === 'innenleben' ? 0 : groups.filter;
  filters.hidden = !names.length;
  if (filters.dataset.names !== names.join('/')) {
    filters.dataset.names = names.join('/');
    filters.replaceChildren(
      ...names.map((name, i) => {
        const b = document.createElement('button');
        b.textContent = name;
        b.dataset.filter = String(i - 1);
        if (groups.isEngine) b.dataset.view = engineViews[i].kind;
        b.onclick = () => select(i - 1);
        return b;
      }),
    );
  }
  Array.from(filters.children).forEach((el, i) => el.setAttribute('aria-pressed', String(i === active + 1)));
}
