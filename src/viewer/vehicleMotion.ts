import type { Vector3 } from 'three';
import type { AssemblyId } from '../catalog/index.ts';
import type { Point3 } from '../model/types.ts';

// Keep the engine assembled in this view. The paths lift body stampings,
// drop the floor layers and pull the transverse driveline out along +X.
const travel: Partial<Record<AssemblyId, Point3>> = {
  hood: [-500, 970, 0],
  engineBay: [-1010, 530, 0],
  frontPanel: [0, 0, 1240],
  radiator: [0, 0, 500],
  reservoir: [-560, 360, 240],
  lowTemp: [0, 170, 830],
  transmission: [820, 190, 0],
  shiftControl: [910, 700, 0],
  gearboxWiring: [1320, 315, 0],
  engineMounts: [60, 920, 0],
  transfer: [380, -230, 0],
  frontDrives: [0, -615, 0],
  propShaft: [0, -540, 0],
  rearAxle: [0, 0, -700],
  subframe: [0, -1040, 0],
  struts: [-210, -205, 0],
  steering: [0, 370, -640],
  energy: [0, 720, -500],
  lowVoltage: [290, 930, -540],
  powerCables: [770, 80, -50],
  vehicleHarness: [1240, 620, -280],
  batteryLines: [760, -280, 0],
  fuelTank: [-265, -265, -255],
  delivery: [-435, 460, -180],
  fuelRoute: [-630, -100, 0],
  tailpipe: [0, -1160, 0],
  heatFloor: [380, -730, 0],
  refrigerant: [-445, -150, 1010],
  climate: [-400, 390, -820],
  heaterCircuit: [-720, 300, -860],
  ventilation: [0, 1580, -1050],
  airDucts: [0, 1060, -910],
};
export function vehiclePosition(out: Vector3, id: AssemblyId, t: number) {
  const offset = travel[id];
  return offset ? out.fromArray(offset).multiplyScalar(t * t * (3 - 2 * t)) : out.set(0, 0, 0);
}
