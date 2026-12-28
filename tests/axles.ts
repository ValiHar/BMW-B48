import assert from 'node:assert/strict';
import { Raycaster, Vector3, type Group } from 'three';

export function checkAxles(groups: Record<string, Group>) {
  // Negative local Y runs down a screw from the seating face to its end.
  // Trace both ways through the assembled meshes, including the inner faces.
  function bores(id: string, depths: number[], seats: string[]) {
    const bolts = groups[id].children;
    assert.equal(bolts.length, depths.length, id);
    for (const [index, depth] of depths.entries()) {
      // Some hardware packs also contain non-screw parts or tapped fixings.
      if (!depth) continue;
      const matrix = bolts[index].matrixWorld;
      const axis = new Vector3(0, -1, 0).transformDirection(matrix);
      const head = new Vector3().setFromMatrixPosition(matrix);
      const tip = head.clone().addScaledVector(axis, depth);
      const traces = [
        new Raycaster(head, axis, 0.1, depth - 0.1),
        new Raycaster(tip, axis.clone().negate(), 0.1, depth - 0.1),
      ];
      for (const seat of seats)
        for (const trace of traces) {
          const hit = trace.intersectObject(groups[seat], true)[0];
          assert(!hit, `${seat} blocks ${id}[${index}] at ${hit?.point.toArray()}`);
        }
    }
  }
  bores('propDiscBolts', [58, 58, 58], ['propDisc', 'propTube', 'ptoHousing']);
  bores('propAsaBolts', [47, 47, 47], ['propDisc', 'propTube', 'ptoHousing']);
  bores('propBearingBolts', [22, 22], ['propBearing']);
  bores('ptoMountBolts', [60, 60, 60], ['ptoHousing', 'ptoDowel']);
  bores('ptoShortBolt', [45], ['ptoHousing']);
  bores('ptoShieldBolts', [16, 16], ['ptoShield', 'ptoHousing']);
  bores('ptoCarrierBolts', [35, 35, 35], ['ptoShaft']);
  bores('rearWeightBolts', [60, 60], ['rearCrossmember', 'rearWeights']);
  bores('rearMountBolts', [80, 80, 80], ['rearCrossmember', 'rearDiff']);
  bores('rearCarrierBolts', [95, 95], ['rearCrossmember', 'rearBushes']);
  bores('rearDamperBolt', [65], ['rearCrossmember', 'rearDamper']);
  bores('rearClutchBolts', [35, 35, 35, 35], ['rearClutch', 'rearDiff']);
  bores('rearTankBolts', [20, 20, 20, 20], ['rearTank']);
  bores('rearFrontBolt', [95], ['rearClutch']);
  bores('rearHubBolts', [72, 72], ['rearShafts']);
  bores('frontLeftHubBolt', [66], ['frontLeftShaft', 'wheelHubs']);
  bores('frontRightHubBolt', [66], ['frontRightShaft', 'wheelHubs']);
  bores('hubFix', Array(8).fill(45), ['uprights', 'wheelHubs']);
  bores('rackFix', [45, 45, 45, 0, 0, 0, 0, 0], ['electricRack', 'axleCarrier']);
  bores('armFix', [0, 40, 40, 79, 0, 40, 40, 79], ['axleCarrier', 'armBushes', 'lowerArms', 'rollBar']);
  bores(
    'carrierFix',
    [100, 61, 0, 0, 100, 100, 61, 0, 0, 100],
    ['axleCarrier', 'motorBearingFix', 'gearBearing', 'rackBoots', 'lowerArms'],
  );
  bores('gearBearingFix', [25, 25, 25, 25, 55, 55, 55, 20], ['gearBearing']);
  bores('rearRideScrews', [16, 16, 16, 16], ['rearRideBracket', 'rearRideClip', 'rearRideLink']);
  bores('rideSensorFix', [3.9, 3.9, 3.9, 16], ['rideSensor', 'lowerArms']);
  assert.equal(groups.rideSensor.children.length, 3);
  for (const id of ['rearRideSensor', 'rearRideBracket', 'rearRideLink', 'rearRideClip']) {
    assert.equal(groups[id].children.length, 1, id);
  }
  // Confirm the bearing surfaces still exist at each lip, even if a
  // newly-opened bore has passed the clearance checks above.
  for (const [x, radius] of [
    [94, 22.5],
    [255, 25],
    [276, 17],
  ]) {
    const trace = new Raycaster(new Vector3(x, -50, -212), new Vector3(0, -1, 0));
    const hit = trace.intersectObject(groups.ptoShaft, true)[0];
    assert(hit && Math.abs(hit.point.y + 87 - radius) < 0.3, `PTO land at X=${x}`);
  }
}
