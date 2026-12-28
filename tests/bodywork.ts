import assert from 'node:assert/strict';
import { Groups } from '../src/viewer/groups.ts';
import { engineBay, initialPose } from '../src/viewer/navigation.ts';
import { Raycaster, Vector3, Quaternion, type Group, type Vector3Tuple } from 'three';

export function checkBodywork(groups: Record<string, Group>) {
  checkEngineBay(groups);
  const y = new Vector3(0, 1, 0);
  function ray(id: string, origin: Vector3, direction: Vector3, length: number) {
    return new Raycaster(origin, direction, 0, length).intersectObject(groups[id], true).length;
  }
  function passage(ids: string[], from: Vector3Tuple, axis: Vector3Tuple, length: number, r: number) {
    const vector = new Vector3(...axis).normalize();
    const plane = new Quaternion().setFromUnitVectors(y, vector);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const p = new Vector3(r * Math.cos(a), 0, r * Math.sin(a))
        .applyQuaternion(plane)
        .add(new Vector3(...from));
      for (const id of ids) {
        assert(
          !ray(id, p, vector, length) &&
            !ray(id, p.clone().addScaledVector(vector, length), vector.clone().negate(), length),
          id + ' obstructs passage at ' + from.join(', '),
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    // The suspension model supplies the actual bolt axes. Assert that
    // each has a punched seat, with sheet metal immediately outside it.
    const fixes = groups.topFix.children.find((g) => Math.sign(g.position.x - 100) === s);
    assert(fixes);
    const bolts = fixes.children.filter(
      (c) => c.type === 'Group' && Math.hypot(c.position.x, c.position.z) > 50,
    );
    assert.equal(bolts.length, 5);
    for (const bolt of bolts) {
      const center = bolt.getWorldPosition(new Vector3());
      const axis = fixes.localToWorld(y.clone()).sub(fixes.getWorldPosition(new Vector3())).normalize();
      const p = center.clone().addScaledVector(axis, -10);
      passage(['bayTowers', 'strutTops'], p.toArray(), axis.toArray(), 21, 3.98);
      const rim = new Vector3().crossVectors(axis, new Vector3(0, 0, 1)).normalize();
      assert(ray('bayTowers', p.clone().addScaledVector(rim, 9.5), axis, 21) > 0);
    }
    passage(['bayInnerRails', 'bayOuterRails'], [100 + 487 * s, 165, 59], [0, 1, 0], 100, 5.95);
    for (const height of [185, 232])
      passage(
        ['bayInnerRails', 'bayOuterRails', 'bayNutPlate', 'bayScrewPlate'],
        [100 + 426 * s, height, 427],
        [s, 0, 0],
        80,
        5.95,
      );
    for (const z of [-479, -375]) passage(['bayTowers'], [100 + 620 * s, 458, z], [0, 1, 0], 30, 3.98);
  }
  for (const z of [-152, -65])
    passage(['bayInnerRails', 'bayOuterRails'], [-389, 174, z], [0, 1, 0], 53, 5.95);
  for (const [x, y0, r] of [
    [-173, 255, 54],
    [442, 246, 74],
    [150, 142, 38],
  ]) {
    passage(['bayFirewall', 'bayFirewallBrace'], [x, y0, -580], [0, 0, 1], 90, r);
  }
}

// A single photograph constrains visible ordering, not hidden dimensions.
// Cast through landmarks from the same direction as the Motorraum camera
// to detect a mirrored installation or a panel covering a service point.
function checkEngineBay(groups: Record<string, Group>) {
  const { yaw, pitch } = initialPose(engineBay);
  const eye = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const parts = [...new Groups(engineBay).visible].map((id) => groups[id]);
  function visible(id: string, target: Vector3Tuple) {
    const start = new Vector3(...target).addScaledVector(eye, 2000);
    const [hit] = new Raycaster(start, eye.clone().negate(), 0, 2100).intersectObjects(parts, true);
    assert(hit, id + ' is missing');
    let node = hit.object;
    while (node.parent) node = node.parent;
    assert.equal(node === groups[id], true, id + ' is obscured by ' + node.name);
    return hit.point;
  }
  const washer = visible('panelLights', [-461, 458, 30]);
  const cover = visible('trimPanel', [-52, 443, 109]);
  const filter = visible('airLid', [355, 472, 120]);
  const inner = visible('reservoirCaps', [525, 447, -2]);
  const outer = visible('reservoirCaps', [627, 447, 147]);
  const scoop = visible('snorkel', [24, 464, 448]);
  const positive = visible('batteryBox', [354, 520, -184]);
  visible('filler', [-86, 447, 39]);
  assert(washer.x < cover.x && cover.x < filter.x && filter.x < inner.x && inner.x < outer.x);
  assert(positive.z < filter.z && inner.z < outer.z && outer.z < scoop.z);
}
