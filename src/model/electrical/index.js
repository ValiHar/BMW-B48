import { controller } from './controller.js';
import { blockSensors } from './sensors.js';
import { sensorCables, injectionCables, gearboxCable, powerCables } from './routes.js';

// Colour key from 12_2916. Only the sleeves use identification colours.
// Clips follow the tangent of the same centreline as the cable.
export function electrics(api) {
  const { T, cyl, m, part } = api;
  blockSensors(api);
  const outlets = controller(api);
  function run(group, material, points, radius = 3, clips = []) {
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
  }
  const wiring = { ...api, outlets, run };
  sensorCables(wiring);
  injectionCables(wiring);
  gearboxCable(wiring);
  powerCables(wiring);
  const duct = part('duct');
  for (const z of [40, 109]) {
    api.box(duct, m.black, -220, 378, z, 30, 30, 8, 2);
    api.bolt(duct, -220, 394, z, 'y', 4.4);
  }
  api.box(duct, m.rubber, -220, 374, 74, 25, 24, 85, 5);
  api.box(duct, m.black, -220, 386, 74, 28, 9, 86, 3);
  for (const z of [54, 68, 82, 96]) api.box(duct, m.dark, -220, 391, z, 22, 2, 4, 1);
  api.checkConnections();
}
