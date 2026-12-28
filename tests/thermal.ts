import { tankPorts } from '../src/model/accessories/reservoir.ts';
import assert from 'node:assert/strict';
import { Box3, Mesh, TubeGeometry, Vector3, type Group } from 'three';
import type { MeshId } from '../src/catalog/index.ts';
import { gearboxPorts, rearPorts } from '../src/model/vehicle/interfaces.ts';
import type { Point3 } from '../src/model/types.ts';

export function checkThermal(groups: Record<string, Group>) {
  const bounds = (id: MeshId) => new Box3().setFromObject(groups[id], true);
  // The tank is ahead of the rear axle. The 48 V unit sits under the
  // luggage floor, aft of the axle and above the silencer heat shield.
  const axle = bounds('rearShafts');
  assert(bounds('saddleTank').min.z > axle.max.z);
  for (const id of ['battery48', 'hybridTray', 'converter48'] as const) {
    const box = bounds(id);
    assert(box.max.z < axle.min.z, id);
    assert(box.min.y > bounds('silencerHeat').max.y, id);
  }
  assert(bounds('hvacCase').max.z < bounds('bayFirewall').min.z);
  assert(bounds('waterMatrix').max.z < bounds('hvacEvaporator').min.z);
  assert(bounds('waterMatrix').min.z > bounds('hvacHeater').max.z);
  // Look up actual curve endpoints in the installed frame. Comparing
  // catalog coordinates alone would miss translated or reversed groups.
  const ends = (id: MeshId) => {
    const points: Vector3[] = [];
    groups[id].traverse((object) => {
      if (object instanceof Mesh && object.geometry instanceof TubeGeometry) {
        const curve = object.geometry.parameters.path;
        for (const t of [0, 1]) points.push(curve.getPoint(t).applyMatrix4(object.matrixWorld));
      }
    });
    assert(points.length, id);
    return points;
  };
  const joins: [MeshId, MeshId][] = [
    ['ltPumpIn', 'ltPumpOut'],
    ['ltPumpOut', 'btFeed'],
    ['ltCowlReturn', 'btReturn'],
    ['btFeed', 'btFeedHose'],
    ['btReturn', 'btReturnHose'],
    ['btFeedHose', 'btBatteryIn'],
    ['btReturnHose', 'btConverterOut'],
    ['inverterInlet', 'ltDctHose'],
    ['inverterOutlet', 'ltCowlReturn'],
    ['dctCoolPort', 'gearboxCoolant'],
    ['heatSupplyFront', 'heatSupplyRear'],
    ['heatSupplyRear', 'heaterTubes'],
    ['heatReturn', 'heaterTubes'],
    ['gearboxCoolant', 'auxHose'],
    ['acSuctionRear', 'acSuctionFront'],
  ];
  for (const [a, b] of joins) {
    const other = ends(b);
    assert(
      ends(a).some((p) => other.some((q) => p.distanceTo(q) < 0.01)),
      a + ' / ' + b,
    );
  }
  const ports: [MeshId, Point3][] = [
    ['btBatteryIn', rearPorts.batteryIn],
    ['btConverterIn', rearPorts.batteryOut],
    ['btConverterIn', rearPorts.converterIn],
    ['btConverterOut', rearPorts.converterOut],
    ['btFeedHose', rearPorts.floorIn],
    ['btReturnHose', rearPorts.floorOut],
    ['plus48', rearPorts.positive],
    ['minus48', rearPorts.negative],
    ['earth48', rearPorts.ground],
    ['ltDctTank', tankPorts.bleed],
    ['ltTankHose', tankPorts.bottom],
    ['heatReturn', tankPorts.main],
    ['ltDctHose', gearboxPorts.cold],
    ['ltCowlReturn', gearboxPorts.coolant],
    ['gearboxCoolant', gearboxPorts.back],
    ['acLiquid', [71, 133, -534]],
    ['acSuctionRear', [39, 159, -534]],
    ['hvacEvaporator', [71, 133, -563]],
    ['hvacEvaporator', [39, 159, -563]],
  ];
  for (const [id, point] of ports)
    assert(
      ends(id).some((p) => p.distanceTo(new Vector3(...point)) < 0.01),
      id,
    );
  for (const [x, y, z] of [gearboxPorts.dcRight, gearboxPorts.dcLeft]) {
    assert(ends('underfloorPlus').some((p) => p.distanceTo(new Vector3(x, y + 14, z)) < 0.01));
  }
  console.log(
    joins.length,
    'continuous hose joints and',
    ports.length + 2,
    'thermal and electrical ports verified',
  );
}
