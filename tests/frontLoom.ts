import assert from 'node:assert/strict';
import { Mesh, Raycaster, TubeGeometry, Vector3, type Group } from 'three';

export function checkFrontLoom(groups: Record<string, Group>) {
  const cables = ['chassisLoom', 'steeringLoom', 'coolingLoom'];
  const ends = (id: string) => {
    const points: Vector3[] = [];
    groups[id].traverse((object) => {
      if (!(object instanceof Mesh && object.geometry instanceof TubeGeometry)) return;
      const { path } = object.geometry.parameters;
      for (const t of [0, 1]) points.push(path.getPoint(t).applyMatrix4(object.matrixWorld));
    });
    return points;
  };
  const same = (a: Vector3, b: Vector3) => a.distanceTo(b) < 0.01;
  const bulkhead = ends('bulkheadLoom');
  const tips = cables.flatMap((id) => {
    const points = ends(id);
    const source = points.filter((p) => bulkhead.some((q) => same(p, q)));
    assert.equal(source.length, id === 'chassisLoom' ? 2 : 1, id + ' bulkhead feeds');
    return points
      .filter((p) => !source.includes(p) && !points.some((q) => q !== p && same(p, q)))
      .map((p) => ({ p, id }));
  });
  // Two ends mate to the opposite faces of the fan relay base.
  const relay = groups.coolingLoom.getObjectByName('relay:K5');
  assert(relay);
  for (const x of [-18, 18]) {
    const face = relay.localToWorld(new Vector3(x, 0, 0));
    assert(
      tips.some(({ p, id }) => id === 'coolingLoom' && same(p, face)),
      'fan relay ' + x,
    );
  }
  const connections = [
    ['chassisLoom', 'speed-left', 'wheelSpeed'],
    ['chassisLoom', 'speed-right', 'wheelSpeed'],
    ['chassisLoom', 'front-height', 'rideSensor'],
    ['steeringLoom', 'eps-power', 'electricRack'],
    ['steeringLoom', 'eps-signal', 'electricRack'],
    ['coolingLoom', 'cooling-fan', 'radiatorFan'],
    ['coolingLoom', 'ac-line-pressure', 'acPressure'],
  ];
  assert.equal(tips.length, connections.length + 2, 'unmatched front cable ends');
  for (const [id, key, receiver] of connections) {
    const plug = groups[id].getObjectByName('plug:' + key);
    const socket = groups[receiver].getObjectByName('socket:' + key);
    assert(plug && socket, key);
    // Trace back into the real part. Equal transforms alone could hide
    // a socket and its matching plug both floating above the receiver.
    const axis = new Vector3(0, 0, -1).transformDirection(plug.matrixWorld);
    const start = plug.localToWorld(new Vector3(0, 0, 4));
    assert(
      new Raycaster(start, axis, 2.9, 5.1).intersectObject(groups[receiver], true).length,
      key + ' socket seat',
    );
    assert(
      tips.some(({ p, id: wire }) => {
        if (wire !== id) return false;
        const local = plug.worldToLocal(p.clone());
        if (Math.hypot(local.x, local.y) > 0.01 || local.z < 10) return false;
        const ray = new Raycaster(p.clone().addScaledVector(axis, -1), axis, 0.2, 1.1);
        return ray.intersectObject(plug, true).length > 0;
      }),
      key + ' cable end',
    );
  }
}
