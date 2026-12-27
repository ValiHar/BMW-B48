import { assemblies, breakdowns, families } from '../catalog/index.js';
import { casingView } from './casings.js';
import { initPitch, initYaw } from './motion.js';

export type Assembly = keyof typeof breakdowns;
export type Family = keyof typeof families;
export type Panel = '' | 'detail' | 'about' | 'list';
export type Route =
  | { kind: 'overview' }
  | { kind: 'gehaeuse' }
  | { kind: 'kurbeltrieb' }
  | { kind: 'group'; name: Family }
  | { kind: 'assembly'; id: Assembly };

export const overview: Route = { kind: 'overview' };
export const familyNames = Object.keys(families) as Family[];
export function isAssembly(id: string): id is Assembly {
  return Object.hasOwn(breakdowns, id);
}

export function fragment(route: Route): string {
  switch (route.kind) {
    case 'overview':
      return '';
    case 'assembly':
      return '#' + route.id;
    case 'group':
      return '#gruppe-' + families[route.name][0];
    default:
      return '#' + route.kind;
  }
}

export function parseRoute(hash: string): Route {
  const id = hash.slice(1);
  if (id === 'gehaeuse' || id === 'kurbeltrieb') return { kind: id };
  if (isAssembly(id)) return { kind: 'assembly', id };
  const name = familyNames.find((name) => id === 'gruppe-' + families[name][0]);
  return name ? { kind: 'group', name } : overview;
}

export function title(route: Route) {
  switch (route.kind) {
    case 'overview':
      return 'Übersicht';
    case 'assembly':
      return assemblies[route.id].title;
    case 'group':
      return route.name;
    case 'gehaeuse':
      return casingView;
    case 'kurbeltrieb':
      return 'Kurbeltrieb';
  }
}

export function tab(route: Route) {
  switch (route.kind) {
    case 'kurbeltrieb':
      return 'drive';
    case 'gehaeuse':
      return 'housing';
    case 'assembly':
      return route.id === 'harness' ? 'wiring' : 'overview';
    default:
      return 'overview';
  }
}

export function initialPose(route: Route) {
  const running = route.kind === 'kurbeltrieb';
  return {
    progress: running ? 45 / 360 : route.kind === 'gehaeuse' ? 0 : 1,
    yaw: running ? 0.38 : initYaw,
    pitch: running ? 0.2 : initPitch,
    zoom: 1,
    panX: 0,
    panY: 0,
    labels: true,
  };
}
export type Pose = ReturnType<typeof initialPose>;

// Each view retains its own camera and slider. The back control goes up
// one level, even when arriving via a direct link with no browser history.
export class Navigation {
  current: Route = overview;
  private saved = new Map<string, Pose>();
  private origin: Route = overview;

  get parent(): Route {
    return this.current.kind === 'assembly' || this.current.kind === 'kurbeltrieb' ? this.origin : overview;
  }

  visit(next: Route, pose: Pose, from?: Route): Pose {
    const previous = this.current;
    this.saved.set(fragment(previous), pose);
    this.current = next;
    if (from) this.origin = from;
    else if (previous.kind === 'group' || previous.kind === 'gehaeuse' || previous.kind === 'overview')
      this.origin = previous;
    return this.saved.get(fragment(next)) ?? initialPose(next);
  }
  reset() {
    this.saved.clear();
    this.current = overview;
    this.origin = overview;
    return initialPose(overview);
  }
}

const halfTurn = Math.PI;
// +Z is the inlet and +X is the flywheel. Keep a tiny offset at the
// poles so the camera's up vector still defines a unique orientation.
export const angles = [
  { name: 'Perspektive', yaw: initYaw, pitch: initPitch },
  { name: 'Einlassseite', yaw: 0, pitch: 0 },
  { name: 'Abgasseite', yaw: halfTurn, pitch: 0 },
  { name: 'Riementrieb', yaw: -halfTurn / 2, pitch: 0 },
  { name: 'Getriebeseite', yaw: halfTurn / 2, pitch: 0 },
  { name: 'Von oben', yaw: 0, pitch: halfTurn / 2 - 0.001 },
  { name: 'Von unten', yaw: 0, pitch: -halfTurn / 2 + 0.001 },
];
