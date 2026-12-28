import assert from 'node:assert/strict';
import { CatmullRomCurve3, Mesh, Raycaster, TubeGeometry, Vector3, type Group } from 'three';
import type { MeshId } from '../src/catalog/index.ts';

export function checkBodyWiring(groups: Record<string, Group>) {
  // Measure the installed curves, including the local dashboard transform.
  function runs(id: MeshId) {
    const wires: { ends: Vector3[]; knots: Vector3[]; radius: number }[] = [];
    groups[id].traverse((object) => {
      if (!(object instanceof Mesh && object.geometry instanceof TubeGeometry)) return;
      const { path, radius } = object.geometry.parameters;
      assert(path instanceof CatmullRomCurve3, id);
      const knots = path.points.map((_, i) =>
        path.getPoint(i / (path.points.length - 1)).applyMatrix4(object.matrixWorld),
      );
      wires.push({ ends: [knots[0], knots.at(-1)!], knots, radius });
    });
    return wires;
  }
  const same = (a: Vector3, b: Vector3) => a.distanceTo(b) < 0.01;
  const ends = (id: MeshId) => runs(id).flatMap((w) => w.ends);
  const dashboard = runs('dashLoom');
  const dashTips = dashboard.flatMap((w) => w.ends);
  const passages = runs('bulkheadLoom');
  const forward = new Vector3(0, 0, 1);
  const trace = (id: MeshId, start: Vector3, axis: Vector3, near: number, far: number) =>
    new Raycaster(start, axis, near, far).intersectObject(groups[id], true).length > 0;

  // Each dash tee feeds both a sill coupling and an engine-bay branch.
  // Inspect cable envelope, stamped metal and sealing lip independently.
  assert.equal(passages.length, 2);
  for (const [x, y, bore] of [
    [-474, 216, 34],
    [711, 243, 46],
  ]) {
    const centre = new Vector3(x, y, -567);
    const cable = passages.find((w) => w.knots.some((p) => same(p, centre)));
    assert(cable, 'firewall pass-through ' + x);
    const [tee, front] = cable.ends;
    assert.equal(dashTips.filter((p) => same(p, tee)).length, 2, 'dash junction ' + x);
    const branch = x < 0 ? 'coolingLoom' : 'steeringLoom';
    assert(
      ends(branch).some((p) => same(p, front)),
      branch,
    );
    assert(
      ends('chassisLoom').some((p) => same(p, front)),
      'wheel lead ' + x,
    );
    if (x > 0) {
      assert.equal(ends('distributionLoom').filter((p) => same(p, front)).length, 2, 'battery leads');
      assert(
        ends('dmeBodyLoom').some((p) => same(p, front)),
        'DME lead',
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const at = (r: number) => new Vector3(x + r * Math.cos(a), y + r * Math.sin(a), -580);
      assert(!trace('bayFirewall', at(cable.radius + 2), forward, 0, 40), 'wire crosses firewall metal');
      assert(trace('bayFirewall', at(bore + 5), forward, 0, 40), 'missing firewall collar');
      assert(trace('bulkheadLoom', at(bore - 4), forward, 0, 40), 'missing cable grommet');
    }
    const rear = x < 0 ? 'fuelSignalLoom' : 'rearSupplyLoom';
    const rearTips = ends(rear);
    const sill = dashboard.find(
      (w) => w.ends.some((p) => same(p, tee)) && w.ends.some((p) => rearTips.some((q) => same(p, q))),
    );
    assert(sill, 'sill feed ' + rear);
    const face = sill.ends.find((p) => !same(p, tee))!;
    const start = face.clone().add(new Vector3(9, 0, -8));
    assert(trace('dashLoom', start, forward, 7.9, 8.1), 'sill connector face ' + rear);
  }

  // Check the supply spur actually joins the long cross-dash cable.
  const climate = ends('climateSupplyLoom');
  assert(
    climate.some((p) => dashboard.some((w) => w.knots.slice(1, -1).some((q) => same(p, q)))),
    'HVAC tee',
  );
  const connections = [
    ['dashLoom', 'bcp--416-216', 'bcp'],
    ['dashLoom', 'bcp--457-216', 'bcp'],
    ['feedPressureLoom', 'bcp--375-165', 'bcp'],
    ['feedPressureLoom', 'fuel-feed-pressure', 'feedPressure'],
    ['distributionLoom', 'battery-monitor', 'ibsLead'],
    ['climateSupplyLoom', 'climateMain', 'hvacLoom'],
  ] as const;
  for (const [id, key, receiver] of connections) {
    const plug = groups[id].getObjectByName('plug:' + key);
    const socket = groups[receiver].getObjectByName('socket:' + key);
    assert(plug && socket, key);
    const seat = socket.getWorldPosition(new Vector3());
    assert(same(seat, plug.getWorldPosition(new Vector3())), key);
    const axis = new Vector3(0, 0, -1).transformDirection(plug.matrixWorld);
    if (receiver === 'hvacLoom') {
      assert(
        ends(receiver).some((p) => same(p, seat)),
        'interior HVAC connection',
      );
    } else {
      assert(trace(receiver, plug.localToWorld(new Vector3(0, 0, 4)), axis, 3, 5), key + ' socket seat');
    }
    if (receiver === 'bcp') {
      for (const x of [-13, 0, 13])
        for (const y of [-13, 0, 13]) {
          const corner = plug.localToWorld(new Vector3(x, y, 30));
          assert(!trace('bcpLid', corner, axis, 0, 30), key + ' obstructed by cover');
        }
    }
    assert(
      ends(id).some((p) => {
        const local = plug.worldToLocal(p.clone());
        if (Math.hypot(local.x, local.y) > 0.01 || local.z < 10) return false;
        const ray = new Raycaster(p.clone().addScaledVector(axis, -1), axis, 0.2, 1.1);
        return ray.intersectObject(plug, true).length > 0;
      }),
      key + ' wire detached from plug',
    );
  }

  // The DME well and fused stud are moulded separately from the named sockets.
  const down = new Vector3(0, -1, 0);
  const dme = ends('dmeBodyLoom').find((p) => p.z > 0);
  assert(dme && same(dme, new Vector3(350, 356, 80)), 'sixth DME well');
  assert(trace('dmeBodyLoom', dme.clone().add(new Vector3(7, 3, 0)), down, 1, 2), 'DME boot');
  assert(trace('dme', dme.clone().add(new Vector3(3, 0, 0)), down, 30, 31), 'DME contact');
  const cable = ends('distributionLoom').find((p) => same(p, new Vector3(488, 499, -266)));
  assert(cable, 'positive supply lead');
  const back = forward.clone().negate();
  const lug = cable.clone().add(new Vector3(-15, 0, 10));
  assert(trace('batteryBox', lug, back, 13, 14), 'fused stud');
  assert(!trace('distributionLoom', lug, back, 10, 14), 'blocked ring terminal bore');
  for (const x of [-6, 6])
    assert(trace('distributionLoom', lug.clone().add(new Vector3(x, 0, 0)), back, 11, 12), 'ring terminal');
}
