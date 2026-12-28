import { Groups } from './groups.ts';
import {
  parentOf,
  type MeshId,
  assemblies,
  type BreakdownId,
  families,
  hasBreakdown,
} from '../catalog/index.ts';
import { casingView } from './casings.ts';
import { initPitch, initYaw } from './motion.ts';

export type Family = keyof typeof families;
export type Panel = '' | 'tree' | 'detail' | 'about' | 'list';
export type Route =
  | { kind: 'overview' }
  | { kind: 'fahrzeug' }
  | { kind: 'innenleben' }
  | { kind: 'gehaeuse' }
  | { kind: 'kurbeltrieb' }
  | { kind: 'group'; name: Family }
  | { kind: 'assembly'; id: BreakdownId };

export const overview: Route = { kind: 'overview' };
export const familyNames = Object.keys(families) as Family[];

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

export function linkedPart(hash: string) {
  const id = hash.slice('#teil-'.length);
  return hash.startsWith('#teil-') && Object.hasOwn(parentOf, id) ? (id as MeshId) : undefined;
}

export function parseRoute(hash: string): Route {
  const mesh = linkedPart(hash);
  if (mesh) {
    const parent = parentOf[mesh];
    return hasBreakdown(parent) ? { kind: 'assembly', id: parent } : overview;
  }
  const id = hash.slice(1);
  if (id === 'fahrzeug' || id === 'gehaeuse' || id === 'kurbeltrieb' || id === 'innenleben')
    return { kind: id };
  if (hasBreakdown(id)) return { kind: 'assembly', id };
  const name = familyNames.find((name) => id === 'gruppe-' + families[name][0]);
  return name ? { kind: 'group', name } : overview;
}

export function title(route: Route) {
  switch (route.kind) {
    case 'overview':
      return 'Übersicht';
    case 'fahrzeug':
      return 'Fahrzeug';
    case 'innenleben':
      return 'Innenleben';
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

export type LabelMode = 'auto' | 'parts' | 'compact';
export function individualLabels(pose: Pose) {
  return pose.labelMode === 'parts' || (pose.labelMode === 'auto' && pose.zoom >= 1.45);
}

export function initialPose(route: Route, portrait = false) {
  const vehicle = route.kind === 'fahrzeug';
  const running = route.kind === 'kurbeltrieb';
  // The trim and the defrost controls face the occupants. Start on
  // the cabin side so the driver sees the adjustable vanes and keys.
  const detailYaw = route.kind === 'assembly' && route.id === 'ventilation' ? initYaw - Math.PI : initYaw;
  return {
    progress: running
      ? 45 / 360
      : vehicle || route.kind === 'gehaeuse' || route.kind === 'innenleben'
        ? 0
        : 1,
    yaw: running ? 0.38 : vehicle ? (portrait ? 0.26 : 1.05) : detailYaw,
    pitch: running ? 0.2 : vehicle ? (portrait ? 0.99 : 0.55) : initPitch,
    zoom: 1,
    panX: 0,
    panY: 0,
    labels: true,
    labelMode: 'auto' as LabelMode,
  };
}
export type Pose = ReturnType<typeof initialPose>;

// Each view retains its own camera and slider. The back control goes up
// one level, even when arriving via a direct link with no browser history.
export class Navigation {
  current: Route = overview;
  private saved = new Map<string, Pose>();
  private origin: Route = overview;
  private views = new Map<string, Groups>();
  get groups() {
    const key = fragment(this.current);
    const previous = this.views.get(key);
    if (previous) return previous;
    const groups = new Groups(this.current);
    this.views.set(key, groups);
    return groups;
  }

  get parent(): Route {
    return this.current.kind === 'assembly' || this.current.kind === 'kurbeltrieb' ? this.origin : overview;
  }

  visit(next: Route, pose: Pose, from?: Route, portrait = false): Pose {
    const previous = this.current;
    this.saved.set(fragment(previous), pose);
    this.current = next;
    if (from) this.origin = from;
    else if (previous.kind !== 'assembly' && previous.kind !== 'kurbeltrieb') this.origin = previous;
    return this.saved.get(fragment(next)) ?? initialPose(next, portrait);
  }
  reset() {
    this.saved.clear();
    this.views.clear();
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
