import { $ } from './ui.ts';
import { overview, tab, type Route } from './navigation.ts';
import { systems, systemIds, type SystemId } from './systems.ts';

// Preserve native touch scrolling. The edge buttons and arrow keys also
// make every system reachable on small screens without a touch gesture.
export function systemNav(navigate: (route: Route) => void, highlight: (id: SystemId | '') => void) {
  const strip = $('systems'),
    previous = $('navPrevious'),
    next = $('navNext');
  const buttons = new Map<SystemId | 'overview', HTMLButtonElement>([['overview', $('overview')]]);
  $('overview').onclick = () => navigate(overview);
  for (const id of systemIds) {
    const button = document.createElement('button');
    button.dataset.system = id;
    button.textContent = systems[id].title;
    button.onclick = () => navigate({ kind: 'system', id });
    button.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') highlight(id);
    };
    button.onpointerleave = () => highlight('');
    strip.append(button);
    buttons.set(id, button);
  }
  let active: HTMLButtonElement | undefined;
  function edges() {
    previous.hidden = strip.scrollLeft < 2;
    next.hidden = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
  }
  function reveal(b: HTMLButtonElement) {
    const left = b.offsetLeft,
      right = left + b.offsetWidth;
    if (left < strip.scrollLeft + 36 || right > strip.scrollLeft + strip.clientWidth - 36)
      strip.scrollLeft = left - (strip.clientWidth - b.offsetWidth) / 2;
    edges();
  }
  function scroll(direction: number) {
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.68,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  previous.onclick = () => scroll(-1);
  next.onclick = () => scroll(1);
  strip.addEventListener('scroll', edges, { passive: true });
  const entries = [...buttons.values()];
  strip.onkeydown = (e) => {
    const index = entries.indexOf(e.target as HTMLButtonElement);
    if (index < 0) return;
    const target = (
      { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: entries.length - 1 } as Record<
        string,
        number
      >
    )[e.key];
    if (target === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    const button = entries[(target + entries.length) % entries.length];
    button.focus({ preventScroll: true });
    reveal(button);
  };
  strip.addEventListener('focusin', (e) => {
    if (e.target instanceof HTMLButtonElement) reveal(e.target);
  });
  new ResizeObserver(() => active && reveal(active)).observe(strip);
  document.fonts.ready.then(() => active && reveal(active));
  return (route: Route) => {
    const current = buttons.get(tab(route))!;
    if (current === active) return;
    active?.removeAttribute('aria-current');
    active = current;
    current.setAttribute('aria-current', 'page');
    reveal(current);
  };
}
