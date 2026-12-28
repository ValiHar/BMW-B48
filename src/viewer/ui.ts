import { icons } from './icons.ts';
type Icon = keyof typeof icons;

interface Elements {
  view: HTMLCanvasElement;
  slider: HTMLInputElement;
  shellOpacity: HTMLInputElement;
  pct: HTMLOutputElement;
  partSearch: HTMLInputElement;
  showReference: HTMLInputElement;
  leaders: SVGSVGElement;
  cameraList: HTMLDivElement;
}
type Control =
  | 'overview'
  | 'navPrevious'
  | 'navNext'
  | 'family'
  | 'tag'
  | 'pieces'
  | 'parentView'
  | 'hidePart'
  | 'colors'
  | 'shellToggle'
  | 'context'
  | 'restore'
  | 'labelSettings'
  | 'play'
  | 'reset'
  | 'fit'
  | 'zoomin'
  | 'zoomout'
  | 'save'
  | 'fullscreen'
  | 'about'
  | 'list'
  | 'close'
  | 'return'
  | 'camera'
  | 'solo'
  | 'all'
  | 'explode'
  | 'motion'
  | 'casings'
  | 'vehicle'
  | 'showall'
  | 'backList'
  | 'start'
  | 'end'
  | 'home';
type Block =
  | 'app'
  | 'labels'
  | 'labelTools'
  | 'labelOptions'
  | 'systems'
  | 'scopeBar'
  | 'shellControl'
  | 'pieceCount'
  | 'filters'
  | 'hint'
  | 'hintName'
  | 'hintGroup'
  | 'hintRef'
  | 'shade'
  | 'dock'
  | 'panel'
  | 'body'
  | 'heading'
  | 'familyName'
  | 'quantity'
  | 'travel'
  | 'tools'
  | 'note'
  | 'loading'
  | 'groups'
  | 'results'
  | 'geometry'
  | 'viewer'
  | 'backLabel'
  | 'cameraName'
  | 'returnLabel'
  | 'cameraWrap'
  | 'header';
type Nodes = Elements & Record<Control, HTMLButtonElement> & Record<Block, HTMLElement>;
export function $<K extends keyof Nodes>(id: K): Nodes[K] {
  const element = document.getElementById(id);
  if (!element) throw Error('Missing element #' + id);
  return element as Nodes[K];
}
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
export function icon(name: Icon, size = 21) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="${size}" height="${size}" aria-hidden="true">${icons[name]}</svg>`;
}
export function setButton(id: Control, ic: Icon, label: string) {
  const b = $(id);
  b.title = label;
  b.setAttribute('aria-label', label);
  b.innerHTML = icon(ic);
}
