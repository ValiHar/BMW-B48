import { systems, isSystem, systemOf, type SystemId } from './systems.ts';
import { fittedView } from './connections.ts';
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
export type Panel = '' | 'detail' | 'about' | 'list';
export type Route =
  | { kind: 'overview'; bay?: true }
  | { kind: 'system'; id: SystemId }
  | { kind: 'innenleben' }
  | { kind: 'gehaeuse' }
  | { kind: 'kurbeltrieb' }
  | { kind: 'luftweg' }
  | { kind: 'group'; name: Family }
  | { kind: 'assembly'; id: BreakdownId };

export const overview: Route = { kind: 'overview' };
export const engineBay: Route = { kind: 'overview', bay: true };
export const bayAngle = { yaw: 0.095, pitch: 0.67 };
export const motor: Route = { kind: 'system', id: 'motor' };
export const engineViews: Route[] = [
  motor,
  { kind: 'innenleben' },
  { kind: 'gehaeuse' },
  { kind: 'kurbeltrieb' },
  { kind: 'assembly', id: 'harness' },
];
export const familyNames = Object.keys(families) as Family[];

export function fragment(route: Route): string {
  switch (route.kind) {
    case 'overview':
      return route.bay ? '#motorraum' : '';
    case 'system':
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
    return hasBreakdown(parent) ? { kind: 'assembly', id: parent } : { kind: 'system', id: systemOf(mesh) };
  }
  const id = hash.slice(1);
  if (id === 'fahrzeug') return overview;
  if (id === 'motorraum') return engineBay;
  if (id === 'luftweg') return { kind: id };
  if (isSystem(id)) return { kind: 'system', id };
  if (id === 'gehaeuse' || id === 'kurbeltrieb' || id === 'innenleben') return { kind: id };
  if (hasBreakdown(id)) return { kind: 'assembly', id };
  const name = familyNames.find((name) => id === 'gruppe-' + families[name][0]);
  return name ? { kind: 'group', name } : overview;
}

export function title(route: Route) {
  switch (route.kind) {
    case 'overview':
      return route.bay ? 'Motorraum' : 'Fahrzeug';
    case 'system':
      return systems[route.id].title;
    case 'innenleben':
      return 'Innenleben';
    case 'assembly':
      return assemblies[route.id].title;
    case 'group':
      return route.name;
    case 'luftweg':
      return 'Luftweg';
    case 'gehaeuse':
      return casingView;
    case 'kurbeltrieb':
      return 'Kurbeltrieb';
  }
}

export function tab(route: Route): SystemId | 'overview' {
  switch (route.kind) {
    case 'luftweg':
      return 'klima';
    case 'overview':
      return 'overview';
    case 'system':
      return route.id;
    case 'assembly':
      return systemOf(route.id);
    case 'group':
      return systemOf(families[route.name][0]);
    default:
      return 'motor';
  }
}

function parentRoute(route: Route): Route {
  if (route.kind === 'system' || route.kind === 'overview') return overview;
  // The legacy transmission family spans both Getriebe and xDrive.
  if (route.kind === 'group' && route.name === 'Kraftübertragung') return overview;
  const id = tab(route);
  return id === 'overview' ? overview : { kind: 'system', id };
}

export type LabelMode = 'auto' | 'parts' | 'compact';
export function individualLabels(pose: Pose) {
  return pose.labelMode === 'parts' || (pose.labelMode === 'auto' && pose.zoom >= 1.45);
}

export function initialPose(route: Route, portrait = false) {
  const vehicle = route.kind === 'overview';
  const bay = vehicle && route.bay;
  const long =
    route.kind === 'system' && ['xdrive', 'kuehlung', 'bordnetz', 'tank-abgas', 'klima'].includes(route.id);
  const running = route.kind === 'kurbeltrieb';
  const air = route.kind === 'luftweg';
  const connected = fittedView(route);
  const loom = route.kind === 'assembly' && route.id === 'vehicleHarness';
  // The trim and the defrost controls face the occupants. Start on
  // the cabin side so the driver sees the adjustable vanes and keys.
  function orientation() {
    if (route.kind === 'system' && route.id === 'klima')
      return portrait ? { yaw: -2.93, pitch: 0.99 } : { yaw: -2.5, pitch: 0.81 };
    if (air) return { yaw: -2.63, pitch: 0.63 };
    if (bay) return bayAngle;
    if (running) return { yaw: 0.38, pitch: 0.2 };
    if ((vehicle || long || loom) && portrait) return { yaw: 0.26, pitch: 0.99 };
    if (loom) return { yaw: 0.87, pitch: 0.62 };
    if (vehicle || long) return { yaw: 1.05, pitch: 0.55 };
    const cabin = route.kind === 'assembly' && route.id === 'ventilation';
    return { yaw: cabin ? initYaw - Math.PI : initYaw, pitch: initPitch };
  }
  const installed =
    connected ||
    air ||
    vehicle ||
    route.kind === 'system' ||
    route.kind === 'gehaeuse' ||
    route.kind === 'innenleben';
  return {
    progress: running ? 45 / 360 : installed ? 0 : 1,
    ...orientation(),
    zoom: 1,
    panX: 0,
    panY: 0,
    labels: true,
    labelMode: ((bay || air || connected) && !portrait ? 'compact' : 'auto') as LabelMode,
  };
}
export type Pose = ReturnType<typeof initialPose>;

// Each view retains its own camera and slider. The back control goes up
// one level, even when arriving via a direct link with no browser history.
export class Navigation {
  current: Route = overview;
  private saved = new Map<string, Pose>();
  private parents = new Map<string, Route>();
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
    return this.parents.get(fragment(this.current)) ?? parentRoute(this.current);
  }

  visit(next: Route, pose: Pose, from?: Route, portrait = false): Pose {
    const previous = this.current;
    this.saved.set(fragment(previous), pose);
    this.current = next;
    if (next.kind === 'system') {
      const source = from ?? previous;
      if (source.kind === 'overview' && source.bay) this.parents.set(fragment(next), engineBay);
      else if (tab(source) !== next.id) this.parents.delete(fragment(next));
    }
    if (next.kind === 'assembly' || next.kind === 'kurbeltrieb') {
      const source = from ?? previous;
      // Preserve the exact inspection that led to a detail. Unrelated
      // global search hits and direct links go up to their own system.
      const nested =
        source.kind === 'group' ||
        source.kind === 'luftweg' ||
        source.kind === 'gehaeuse' ||
        source.kind === 'innenleben';
      const compatible =
        source.kind === 'group' && source.name === 'Kraftübertragung'
          ? ['getriebe', 'xdrive'].includes(tab(next))
          : tab(source) === tab(next);
      if (nested && compatible) this.parents.set(fragment(next), source);
      else if (fragment(previous) !== fragment(next)) this.parents.delete(fragment(next));
    }
    return this.saved.get(fragment(next)) ?? initialPose(next, portrait);
  }
  reset(portrait = false) {
    this.saved.clear();
    this.views.clear();
    this.current = overview;
    this.parents.clear();
    return initialPose(overview, portrait);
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
