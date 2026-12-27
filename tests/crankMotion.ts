import assert from 'node:assert/strict';
import { Mesh, Scene, Vector3, type BufferGeometry } from 'three';
import { makeCrankMotion, movingParts } from '../src/viewer/crankMotion.ts';
import { boreSpacing, crankRadius, rodLength } from '../src/model/dimensions.ts';

export function checkMotion(decoded: Record<string, BufferGeometry>) {
  const parts: Record<string, Mesh> = {},
    scene = new Scene();
  for (const id of movingParts) {
    parts[id] = new Mesh(decoded[id]);
    scene.add(parts[id]);
  }
  const rig = makeCrankMotion(parts);
  const pair = (id: string) =>
    scene.children.filter((m): m is Mesh => m instanceof Mesh && m.name === id && m.visible);
  function indices(geometry: BufferGeometry) {
    assert(geometry.index && geometry.index.count > 0);
    return geometry.index;
  }
  rig.pose(0);
  for (const id of movingParts) {
    const meshes = pair(id);
    assert.equal(
      meshes.reduce((n, m) => n + indices(m.geometry).count, 0),
      indices(decoded[id]).count,
    );
    if (id === 'crank') continue;
    assert.equal(meshes.length, 2);
    meshes.forEach(({ geometry }, i) => {
      const x = geometry.attributes.position;
      assert(
        indices(geometry).array.every((k) => Math.abs(x.getX(k)) > boreSpacing === (i === 0)),
        id,
      );
    });
  }
  const shaft = pair('crank')[0],
    pins = pair('pins'),
    rods = pair('rods');
  for (let degree = 0; degree <= 360; degree++) {
    const travel = rig.pose((degree * Math.PI) / 180);
    scene.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      assert(travel[i] >= -1e-8 && travel[i] <= 94.6 + 1e-8);
      if (degree % 180 === 0) assert(Math.abs(travel[i] - (i === (degree / 180) % 2 ? 0 : 94.6)) < 1e-8);
      const y = i === 0 ? crankRadius : -crankRadius;
      const journal = new Vector3(0, y, 0);
      const wrist = new Vector3(0, y + rodLength, 0);
      const bottom = shaft.localToWorld(journal.clone());
      const top = pins[i].localToWorld(wrist.clone());
      assert(bottom.distanceTo(rods[i].localToWorld(journal)) < 1e-8);
      assert(top.distanceTo(rods[i].localToWorld(wrist)) < 1e-8);
      assert(Math.abs(top.distanceTo(bottom) - 148.2) < 1e-8);
      assert(Math.abs(top.z) < 1e-8);
      assert(Math.abs(rodLength + crankRadius - top.y - travel[i]) < 1e-8);
    }
  }
  rig.hide();
  assert(scene.children.every((m) => !m.visible));
  console.log('Crank journals and wrist pins aligned from 0° to 360°');
}
