import assert from 'node:assert/strict';
import { ExtrudeGeometry, Mesh, Raycaster, TubeGeometry, Vector3, type Group } from 'three';
import type { MeshId } from '../src/catalog/index.ts';
import type { Point3 } from '../src/model/types.ts';

export function checkAirflow(groups: Record<string, Group>) {
  // Read the split faces of the actual rolled lips in installed coordinates.
  // Nominal centres alone miss a rotated elbow or a displaced child group.
  function lips(id: MeshId) {
    const faces: { p: Vector3; n: Vector3 }[] = [];
    groups[id].traverse((o) => {
      if (
        !(o instanceof Mesh && o.geometry instanceof ExtrudeGeometry) ||
        o.geometry.parameters.options.depth !== 6
      )
        return;
      faces.push({
        p: new Vector3(0, 0, 3).applyMatrix4(o.matrixWorld),
        n: new Vector3(0, 0, 1).transformDirection(o.matrixWorld),
      });
    });
    return faces;
  }
  const joins: [MeshId, MeshId][] = [
    ['ductColdLeft', 'driverGrille'],
    ['ductColdLeft', 'centreGrille'],
    ['ductColdRight', 'passengerGrille'],
    ['ductAdapter', 'ductRearCentre'],
    ['ductRearCentre', 'rearGrille'],
    ['ductSideAdapters', 'ductFloorLeft'],
    ['ductSideAdapters', 'ductFloorRight'],
    ['ductFloorLeft', 'ductRearLeft'],
    ['ductFloorRight', 'ductRearRight'],
  ];
  for (const [from, to] of joins) {
    const other = lips(to);
    const matches = lips(from).filter(({ p, n }) =>
      other.some((b) => n.dot(b.n) > 0.99999 && p.clone().addScaledVector(n, 6).distanceTo(b.p) < 0.01),
    );
    assert.equal(matches.length, to === 'passengerGrille' ? 2 : 1, from + ' → ' + to);
  }

  // Check for walls across the branches on both sides. Cast both ways
  // since the box and each duct consist of one-sided triangles.
  let passages = 0;
  function open(ids: MeshId[], ...path: Point3[]) {
    for (let i = 1; i < path.length; i++) {
      const a = new Vector3(...path[i - 1]),
        b = new Vector3(...path[i]);
      for (const [from, to] of [
        [a, b],
        [b, a],
      ]) {
        const ray = new Raycaster(from, to.clone().sub(from).normalize(), 0, from.distanceTo(to));
        for (const id of ids) {
          const hit = ray.intersectObject(groups[id], true)[0];
          assert(!hit, id + ' blocked near ' + hit?.point.toArray().map(Math.round));
        }
      }
      passages++;
    }
  }
  // Air entering the firewall reaches the filter before the blower.
  // The old return elbow ran straight through the BCP fuse box.
  open(
    ['freshIntake', 'hvacIntake', 'hvacSeals', 'airQuality', 'bayFirewall', 'bcp'],
    [-173, 255, -530],
    [-173, 255, -560],
    [-204, 290, -605],
    [-204, 290, -672],
    [-190, 269, -682],
    [-148, 255, -702],
  );
  const filterRay = new Raycaster(new Vector3(-204, 290, -605), new Vector3(0, 0, -1), 0, 67);
  assert(filterRay.intersectObject(groups.pollenFilter, true).length, 'air stream misses the filter');
  open(['hvacCase', 'hvacSeals'], [100, 247, -665], [100, 338, -665], [100, 426, -635]);
  open(
    ['hvacCase', 'ductDistributor', 'ductAdapter', 'ductRearCentre'],
    [100, 69, -785],
    [100, 69, -839],
    [100, 47, -891],
    [100, 34, -999],
    [100, 32, -1415],
  );
  for (const side of [-1, 1]) {
    const x = (d: number) => 100 + side * d;
    const cold = side === 1 ? 'ductColdLeft' : 'ductColdRight';
    open(['hvacCase', 'hvacSeals', cold], [x(72), 247, -735], [x(72), 344, -735], [x(159), 344, -735]);
    open(
      [cold, side === 1 ? 'centreGrille' : 'passengerGrille'],
      [x(72), 344, -735],
      [x(72), 344, -786],
      [x(78), 322, -810],
      [x(78), 322, -850],
    );
    open(
      [cold, 'freshIntake', 'bcp', side === 1 ? 'driverGrille' : 'passengerGrille'],
      [x(159), 344, -735],
      [x(205), side === 1 ? 371 : 386, -728],
      [x(267), side === 1 ? 391 : 406, -716],
      [x(343), side === 1 ? 392 : 407, -706],
      [x(431), 374, -704],
      [x(514), 342, -709],
      [x(550), 326, -727],
      [x(558), 321, -745],
      [x(566), 320, -784],
      [x(569), 320, -806],
    );
    open(
      ['hvacCase', side === 1 ? 'ductFootLeft' : 'ductFootRight'],
      [x(107), 100, -781],
      [x(107), 100, -845],
      [x(122), 100, -871],
      [x(155), 96, -884],
      [x(209), 81, -885],
      [x(271), 62, -875],
      [x(370), 52, -866],
      [x(452), 34, -860],
    );
    open(
      [
        'ductDistributor',
        'ductSideAdapters',
        side === 1 ? 'ductFloorLeft' : 'ductFloorRight',
        side === 1 ? 'ductRearLeft' : 'ductRearRight',
      ],
      [x(77), 47, -874],
      [x(77), 47, -910],
      [x(84), 29, -934],
      [x(89), 8, -958],
      [x(89), 8, -997],
      [x(107), -7, -1087],
      [x(178), -12, -1159],
      [x(236), -14, -1242],
      [x(241), -13, -1375],
      [x(241), -13, -1416],
      [x(246), -22, -1467],
      [x(247), -21, -1503],
    );
  }
  open(
    ['ductRearCentre', 'rearGrille'],
    [100, 32, -1415],
    [100, 36, -1521],
    [100, 49, -1570],
    [100, 90, -1613],
    [100, 132, -1661],
  );

  // A mated plug is only useful if a branch actually reaches its boot.
  const ends: Vector3[] = [];
  groups.hvacLoom.traverse((o) => {
    if (o instanceof Mesh && o.geometry instanceof TubeGeometry) {
      for (const t of [0, 1]) ends.push(o.geometry.parameters.path.getPoint(t).applyMatrix4(o.matrixWorld));
    }
  });
  const targets = [
    'hvacHeater',
    'hvacBlower',
    'hvacRegulator',
    'hvacOutput',
    'hvacSwitch',
    'hvacQuality',
    ...[0, 1, 2, 3].map((i) => 'hvacFlap' + i),
    ...[0, 1, 2].map((i) => 'hvacProbe' + i),
  ];
  for (const key of targets) {
    const plug = groups.hvacLoom.getObjectByName('plug:' + key);
    assert.ok(plug, key);
    assert.ok(
      ends.some((p) => {
        const q = plug.worldToLocal(p.clone());
        return Math.hypot(q.x, q.y) < 0.01 && q.z > 12 && q.z < 22;
      }),
      key,
    );
  }
  const vehicle = groups.hvacLoom.getObjectByName('socket:climateMain');
  assert.ok(vehicle);
  assert(ends.some((p) => p.distanceTo(vehicle.getWorldPosition(new Vector3())) < 0.01));
  console.log(
    joins.length + 1,
    'vent and floor duct joins,',
    passages,
    'open air passages and',
    targets.length,
    'HVAC branches verified',
  );
}
