import assert from 'node:assert/strict';
import { Box3, Mesh, TubeGeometry, Vector3, type Group } from 'three';
import type { MeshId } from '../src/catalog/index.ts';

export function checkRearLoom(groups: Record<string, Group>) {
  const harness = ['rearSupplyLoom', 'fuelSignalLoom', 'rearDriveLoom', 'storageSignalLoom'] as const;
  const clearance = ['rearVent', 'rearShafts', 'saddleTank', 'charcoal', 'rearCrossmember'].map((id) => ({
    id,
    bounds: new Box3().setFromObject(groups[id], true),
  }));
  // Inspect the installed tube paths, including any inherited transforms.
  function ends(id: MeshId, checkSpace = false) {
    const points: Vector3[] = [];
    groups[id].traverse((object) => {
      if (!(object instanceof Mesh && object.geometry instanceof TubeGeometry)) return;
      const { path, radius } = object.geometry.parameters;
      for (const t of [0, 1]) points.push(path.getPoint(t).applyMatrix4(object.matrixWorld));
      if (checkSpace) {
        for (const p of path.getSpacedPoints(Math.ceil(path.getLength() / 5))) {
          p.applyMatrix4(object.matrixWorld);
          for (const { id: other, bounds } of clearance)
            assert(bounds.distanceToPoint(p) > radius, id + ' intersects ' + other);
        }
      }
    });
    return points;
  }
  const rear = harness.flatMap((id) => ends(id, true).map((p) => ({ p, id })));
  const touches = (a: Vector3, b: Vector3) => a.distanceTo(b) < 0.01;
  const dash = ends('dashLoom');
  for (const id of ['rearSupplyLoom', 'fuelSignalLoom'])
    assert(
      rear.some((end) => end.id === id && dash.some((p) => touches(end.p, p))),
      id + ' coupling at dashboard',
    );

  // Every free end must stop in the cable gland of a mated plug.
  // A correct socket transform alone would miss a detached cable.
  const open = rear.filter(
    ({ p }) => !dash.some((q) => touches(p, q)) && !rear.some(({ p: q }) => p !== q && touches(p, q)),
  );
  const connections = [
    ['fuelSignalLoom', 'rear-ifm-in', 'ifm'],
    ['fuelSignalLoom', 'rear-ifm-out', 'ifm'],
    ['fuelSignalLoom', 'rear-fuel-module', 'fuelModule'],
    ['rearDriveLoom', 'rear-height', 'rearRideSensor'],
    ['rearDriveLoom', 'rear-coupling', 'rearClutch'],
    ['storageSignalLoom', 'rear-storage', 'battery48'],
    ['storageSignalLoom', 'rear-converter', 'converter48'],
  ] as const;
  assert.equal(open.length, connections.length);
  for (const [loom, key, receiver] of [
    ...connections,
    ['rearActuator', 'rear-motor', 'rearClutch'] as const,
  ]) {
    const plug = groups[loom].getObjectByName('plug:' + key);
    const socket = groups[receiver].getObjectByName('socket:' + key);
    assert(plug && socket, key);
    assert(touches(plug.getWorldPosition(new Vector3()), socket.getWorldPosition(new Vector3())), key);
    const bounds = new Box3().setFromObject(plug, true);
    const tips =
      loom === 'rearActuator' ? ends(loom) : open.filter((end) => end.id === loom).map((end) => end.p);
    assert(
      tips.some((p) => {
        const local = plug.worldToLocal(p.clone());
        return local.z > 10 && Math.hypot(local.x, local.y) < 0.01 && bounds.distanceToPoint(p) < 0.1;
      }),
      key + ' cable gland',
    );
  }
}
