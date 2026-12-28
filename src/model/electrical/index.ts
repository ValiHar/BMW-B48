import type { Group } from 'three';
import type { Finish, Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { supply } from './supply.ts';
import { controller } from './controller.ts';
import { blockSensors } from './sensors.ts';
import { sensorCables, injectionCables, gearboxCable, powerCables } from './routes.ts';

// Colour key from 12_2916. Only the sleeves use identification colours.
// Clips follow the tangent of the same centreline as the cable.
function prepareWiring(api: ModelTools) {
  const { T, cyl, m } = api;
  blockSensors(api);
  const outlets = controller(api);
  function run(group: Group, material: Finish, points: Point3[], radius = 3, clips: number[] = []) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const tube = new T.TubeGeometry(curve, Math.max(12, points.length * 5), radius, 10, false);
    group.add(new T.Mesh(tube, material));
    for (const at of clips) {
      const center = curve.getPointAt(at),
        axis = curve.getTangentAt(at);
      for (const side of [-1, 0, 1]) {
        const p = center.clone().addScaledVector(axis, side * 3);
        const band = cyl(
          group,
          side ? m.black : m.dark,
          p.x,
          p.y,
          p.z,
          radius + (side ? 1 : 1.55),
          3.1,
          'y',
          12,
        );
        band.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis);
      }
    }
    return curve;
  }
  return { ...api, outlets, run };
}

export type WiringTools = ReturnType<typeof prepareWiring>;

export function electrics(api: ModelTools) {
  const wiring = prepareWiring(api);
  supply(api);
  sensorCables(wiring);
  injectionCables(wiring);
  gearboxCable(wiring);
  powerCables(wiring);
  // Open carrier with a snap-on lid around the upper sensor branch.
  const { part, m } = api;
  const duct = part('duct');
  api.box(duct, m.rubber, -220, 363, 74, 26, 4, 85, 1);
  for (const s of [-1, 1]) {
    api.box(duct, m.black, -220 + s * 12, 375, 74, 3, 22, 85, 1);
    for (const z of [55, 91]) api.box(duct, m.dark, -220 + s * 14, 384, z, 4, 10, 9, 1);
  }
  for (const z of [45, 104]) {
    api.box(duct, m.black, -204, 376, z, 8, 10, 12, 1);
    api.ring(duct, m.black, -196, 376, z, 9, 3.3, 12, 'y', 18);
    api.ring(duct, m.steel, -196, 382, z, 6, 3.2, 1, 'y', 18);
    api.screw(part('ductScrews'), [-196, 382.5, z], [0, 1, 0], 6, 20);
  }
  api.box(duct, m.black, -220, 388, 74, 28, 4, 86, 2);
  for (const z of [54, 68, 82, 96]) api.box(duct, m.dark, -220, 391, z, 22, 2, 4, 1);
  api.checkConnections();
}
