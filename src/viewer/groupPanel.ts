import { fittedView } from './connections.ts';
import { engineViews, type Route } from './navigation.ts';
import type { Groups } from './groups.ts';
import { $ } from './ui.ts';

export function groupControls(
  groups: Groups,
  select: (i: number) => void,
  navigate: (target: Route) => void,
) {
  const filters = $('filters');
  const units = groups.units.length;
  const noun =
    groups.route.kind === 'assembly' || groups.route.kind === 'luftweg'
      ? units === 1
        ? 'Teil'
        : 'Teile'
      : units === 1
        ? 'Baugruppe'
        : 'Baugruppen';
  $('pieceCount').textContent = units + ' ' + noun;
  $('pieces').setAttribute('aria-label', units + ' ' + noun + ' verwalten');
  const focused = groups.route.kind === 'system';
  const fitted = fittedView(groups.route);
  $('context').hidden = !focused && !fitted && !groups.canShowCasing;
  $('context').title = fitted
    ? 'Angeschlossene Bauteile in Einbaulage'
    : focused
      ? 'Fahrzeug als Orientierung in Einbaulage'
      : 'Gehäuse als Orientierung in Einbaulage';
  $('context').setAttribute('aria-label', $('context').title);
  $('restore').hidden = !groups.removed.size;
  $('restore').textContent = groups.removed.size + ' einblenden';
  $('colors').setAttribute('aria-pressed', String(groups.colored));
  const names = groups.isEngine
    ? ['Gesamt', 'Innenleben', 'Gehäuse', 'Kurbeltrieb', 'Kabelbaum']
    : groups.filters;
  const route = groups.route;
  const climate =
    (route.kind === 'system' && route.id === 'klima') ||
    (route.kind === 'assembly' && ['airDucts', 'ventilation', 'climate'].includes(route.id));
  const harness = route.kind === 'system' && route.id === 'bordnetz';
  if (climate) names.push('Luftweg');
  const active = groups.route.kind === 'innenleben' ? 0 : groups.filter;
  filters.hidden = !names.length;
  const key = [route.kind, ...names].join('/');
  if (filters.dataset.names !== key) {
    filters.dataset.names = key;
    filters.replaceChildren(
      ...names.map((name, i) => {
        const b = document.createElement('button');
        b.textContent = name;
        b.dataset.filter = String(i - 1);
        if (groups.isEngine) b.dataset.view = engineViews[i].kind;
        if (climate && name === 'Luftweg') {
          b.dataset.view = 'luftweg';
          b.onclick = () => navigate({ kind: 'luftweg' });
        } else if (harness && name === 'Kabelbaum') {
          b.dataset.view = 'vehicleHarness';
          b.onclick = () => navigate({ kind: 'assembly', id: 'vehicleHarness' });
        } else b.onclick = () => select(i - 1);
        return b;
      }),
    );
  }
  Array.from(filters.children).forEach((el, i) => el.setAttribute('aria-pressed', String(i === active + 1)));
}
