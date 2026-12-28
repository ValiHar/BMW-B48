import type { Group } from 'three';
import type { suspension as catalogue } from '../../catalog/components/suspension.ts';
import type { ModelTools } from '../model.ts';
import type { Axis, Point3 } from '../types.ts';
import { frontMounts } from './frontMounts.ts';
import { frontAxle } from './frontAxle.ts';
import { frontStruts } from './frontStruts.ts';
import { frontSteering } from './frontSteering.ts';

type Assemblies = typeof catalogue;
type FrontId = { [K in keyof Assemblies]: keyof Assemblies[K] }[keyof Assemblies];

// In the installation frame, the car centreline is at x = 100. Positive
// X points towards the driver's side (LHD), positive Z towards the grille.
function fixtures(api: ModelTools) {
  const { T, part, m, cyl, ring } = api;
  function local(parent: Group, point: Point3, axis?: Point3) {
    const group = new T.Group();
    group.position.set(...point);
    if (axis) group.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...axis).normalize());
    parent.add(group);
    return group;
  }
  function item(id: FrontId, point: Point3 = [0, 0, 0], axis?: Point3) {
    return local(part(id), point, axis);
  }
  function rod(parent: Group, start: Point3, end: Point3, r: number, material = m.steel) {
    const direction = new T.Vector3(...end).sub(new T.Vector3(...start));
    const joint = local(parent, start, direction.toArray());
    return cyl(joint, material, 0, direction.length() / 2, 0, r, direction.length(), 'y', 12);
  }
  function nut(parent: Group, point: Point3, axis: Axis, size: number, sign = 1) {
    const group = local(parent, point);
    cyl(group, m.steel, 0, 0, 0, size * 1.03, 2, axis, 14);
    ring(
      group,
      m.light,
      axis === 'x' ? size * 0.49 * sign : 0,
      axis === 'y' ? size * 0.49 * sign : 0,
      axis === 'z' ? size * 0.49 * sign : 0,
      size * 0.94,
      size / 2,
      size * 0.83,
      axis,
      6,
    );
  }
  return { ...api, local, item, rod, nut };
}
export type FrontTools = ReturnType<typeof fixtures>;

export function suspension(api: ModelTools) {
  const tools = fixtures(api);
  frontMounts(tools);
  frontAxle(tools);
  frontStruts(tools);
  frontSteering(tools);
}
