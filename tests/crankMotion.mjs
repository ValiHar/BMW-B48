import assert from 'node:assert/strict';
import { Mesh, Scene, Vector3 } from 'three';
import { makeCrankMotion, movingParts } from '../src/viewer/crankMotion.js';
import { boreSpacing, crankRadius, rodLength } from '../src/model/dimensions.js';

export function checkMotion(decoded) {
  const parts = {},
    scene = new Scene();
  for (const id of movingParts) {
    parts[id] = new Mesh(decoded[id]);
    scene.add(parts[id]);
  }
  const rig = makeCrankMotion(parts);
  const pair = (id) => scene.children.filter((m) => m.name === id && m.visible);
  rig.pose(0);
  for (const id of movingParts) {
    const meshes = pair(id);
    assert.equal(
      meshes.reduce((n, m) => n + m.geometry.index.count, 0),
      decoded[id].index.count,
    );
    if (id === 'crank') continue;
    assert.equal(meshes.length, 2);
    meshes.forEach(({ geometry }, i) => {
      const x = geometry.attributes.position;
      assert(geometry.index.count > 0);
      assert(
        geometry.index.array.every((k) => Math.abs(x.getX(k)) > boreSpacing === (i === 0)),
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
