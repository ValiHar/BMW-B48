import { isVehicle } from '../catalog/vehicleAssemblies.ts';
import { Box3, Vector3, type BufferGeometry } from 'three';
import {
  assemblies,
  catalog,
  partIds,
  members,
  type PartId,
  type AssemblyId,
  isAssemblyId,
} from '../catalog/index.ts';
export const initYaw = 0.625,
  initPitch = 0.337;

type GeometryParts = Record<string, { geometry: BufferGeometry }>;

export function bounds(parts: GeometryParts, id: PartId) {
  const box = new Box3();
  for (const mesh of members[id] ?? [id]) {
    const bounds = parts[mesh].geometry.boundingBox;
    if (!bounds) throw Error('Missing bounds for ' + mesh);
    box.union(bounds);
  }
  return box;
}

export function positions(parts: GeometryParts) {
  const destinations: Record<string, Vector3> = {};
  const ca = Math.cos(initYaw),
    sa = Math.sin(initYaw),
    cp = Math.cos(initPitch),
    sp = Math.sin(initPitch);
  for (const id of partIds) {
    const entry = catalog[id];
    if (entry.shift) {
      destinations[id] = new Vector3(...entry.shift);
      continue;
    }
    const [u, v, d] = entry.target,
      center = bounds(parts, id).getCenter(new Vector3());
    // Align the centre stack to the cylinder axes rather than the bounding-box centres.
    let target = new Vector3(u * ca + d * sa, (v + sp * d) / cp, -u * sa + d * ca).sub(center);
    if (['shroud', 'cover', 'cams', 'valves', 'head', 'gasket', 'pan', 'crank', 'mains'].includes(id))
      target.x = target.z = 0;
    if (id === 'block') target.set(0, 0, 0);
    destinations[id] = target;
  }
  return destinations;
}
// The trajectories are explanatory. They do not specify workshop removal order.
export function position(out: Vector3, id: PartId, t: number, end: Vector3) {
  if (!isAssemblyId(id)) return out.copy(end).multiplyScalar(t * t * (3 - 2 * t));
  const ease = (a: number, b: number) => {
    let k = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const to = (a: number, b: number) => out.copy(end).multiplyScalar(ease(a, b));
  const through = (a: number, b: number, c: number, x: number, y: number, z: number) =>
    out.set(x, y, z).multiplyScalar(ease(a, b)).lerp(end, ease(b, c));
  if (isVehicle(id)) return to(0.03, 1);
  switch (id) {
    case 'block':
      return out.set(0, 0, 0);
    case 'radiator':
      return through(0, 0.28, 0.95, 0, 0, 130);
    case 'lowTemp':
      return through(0, 0.2, 0.92, 0, 0, 295);
    case 'reservoir':
      return to(0.13, 0.92);
    case 'batteryLines':
      return to(0.25, 1);
    case 'intercooler':
      return through(0, 0.27, 0.612, 0, 0, 494);
    case 'hotpipe':
      return out.set(-188 * ease(0.026, 0.161), -383 * ease(0.091, 0.267), 0).lerp(end, ease(0.28, 0.65));
    case 'coldpipe':
      return through(0.02, 0.191, 0.67, 134, -66, 66);
    case 'starter':
      return through(0.01, 0.29, 0.88, -19, 0, -184);
    case 'harness': {
      const k = ease(0.03, 0.22),
        r = ease(0.18, 0.48);
      return out.set(71 * k + 795 * r, 116 * k, 467 * k + 119 * r).lerp(end, ease(0.462, 0.926));
    }
    case 'airbox':
      // Lift the duct over the harness before it swings clear of the head.
      return through(0, 0.23, 0.87, 130, 474, 110);
    case 'aftertreatment':
      return through(0, 0.28, 0.8, 235, 0, -445);
    case 'turbo':
      return through(0.04, 0.31, 0.89, 0, 0, -410);
    case 'shroud':
      return to(0, 0.81);
    case 'belt':
      return through(0.21, 0.431, 0.74, -420, 0, 0);
    case 'ac':
      return through(0.24, 0.43, 0.75, 0, 0, 113);
    case 'water':
      return through(0.35, 0.52, 0.94, -238, 0, 0);
    case 'filter':
      return through(0.21, 0.49, 0.88, 0, 0, 638);
    case 'cartridge':
      through(0.21, 0.49, 0.88, 0, 0, 638);
      out.y -= 136 * ease(0.24, 0.48) * (1 - ease(0.49, 0.88));
      return out;
    case 'thermostat':
      return through(0.22, 0.46, 0.81, 0, 0, 466);
    case 'flywheel':
      return through(0, 0.26, 0.61, 548, 0, 0);
    case 'solenoids':
      return through(0, 0.25, 0.68, 570, 0, 0);
    case 'timingcase':
      return through(0.09, 0.33, 0.79, 399, 0, 0);
    case 'vanos':
      return through(0.18, 0.38, 0.72, 249, 0, 0);
    case 'chain':
      return through(0.17, 0.41, 0.86, 155, 0, 0);
    case 'pan':
      return to(0.03, 0.61);
    case 'oilpump':
      return through(0.31, 0.52, 0.76, 173, -84, 0);
    case 'balance':
      return through(0.46, 0.79, 0.99, 478, 0, 0);
    case 'mains':
      return to(0.37, 0.84);
    case 'crank':
      return to(0.58, 0.91);
    case 'caps':
      return through(0.41, 0.57, 0.99, 0, -165, 0);
    case 'pistons': {
      // Rise along the bores, translate only after the open big ends clear the deck.
      const slide = ease(0.73, 0.93);
      return out.set(end.x * slide, 286 * ease(0.55, 0.73) + (end.y - 286) * ease(0.93, 1), end.z * slide);
    }
    case 'low':
      return through(0.05, 0.29, 0.8, 0, 112, 199);
    case 'high':
      return through(0.115, 0.34, 0.86, 0, 179, 179);
    case 'intake':
      return through(0.19, 0.42, 0.71, 0, 0, 351);
    case 'ignition':
      return through(0.105, 0.32, 0.705, 0, 203, 0);
    case 'cover':
      return to(0.275, 0.76);
    case 'valvetronic':
      return through(0.337, 0.655, 0.96, 0, 674, 71);
    case 'cams':
      return to(0.372, 0.812);
    case 'valves':
      return to(0.393, 0.783);
    case 'inlet':
    case 'exhaust': {
      const k = ease(0.431, 0.73),
        r = ease(0.57, 0.74);
      const side = id === 'inlet' ? 1 : -1;
      return out.set(0, 464 * k - 145 * r, -side * 0.9 * r).lerp(end, ease(0.847, 0.996));
    }
    case 'headbolts': {
      const rise = 464 * ease(0.431, 0.73),
        k = ease(0.687, 0.845);
      const side = ease(0.841, 0.938);
      return out
        .set(0, rise + 239 * k, 0)
        .lerp(new Vector3(0, 703, 242), side)
        .lerp(end, ease(0.938, 1));
    }
    case 'head':
      return through(0.431, 0.73, 1, 0, 464, 0);
    case 'gasket':
      return out.set(0, 300 * ease(0.46, 0.694), 0).lerp(end, ease(0.817, 0.964));
    default:
      throw Error('Bewegungsbahn fehlt für ' + id);
  }
}
// In a subsystem view, use the spare space to keep small components readable.
const detailLayout: Partial<Record<AssemblyId, [number, number]>> = {
  headbolts: [-509, 659],
  harness: [755, 675],
  ignition: [-484, 1060],
  valvetronic: [478, 1196],
  flywheel: [446, 81],
  balance: [505, -232],
  starter: [441, 391],
  solenoids: [696, 905],
  vanos: [382, 905],
  timingcase: [730, 507],
  airbox: [-518, 477],
  high: [0, 743],
  low: [0, 508],
  intake: [0, 279],
  turbo: [507, 486],
  aftertreatment: [507, 765],
  intercooler: [0, -79],
  hotpipe: [-455, -26],
  coldpipe: [425, -20],
  cartridge: [-409, -425],
  filter: [-398, -170],
  pan: [37, -453],
  oilpump: [55, -158],
  belt: [-590, -265],
  water: [-305, -183],
  thermostat: [-56, -162],
  ac: [-180, -413],
};
export function compactView(id: PartId, p: Vector3, t: number) {
  if (!isAssemblyId(id)) return;
  const uv = detailLayout[id];
  if (!uv) return;
  const [u, v] = assemblies[id].target,
    x = uv[0] - u,
    y = uv[1] - v;
  const r = Math.max(0, (t - 0.44) / 0.56),
    f = r * r * (3 - 2 * r);
  p.x += Math.cos(initYaw) * x * f;
  p.z -= Math.sin(initYaw) * x * f;
  p.y += (y * f) / Math.cos(initPitch);
}
