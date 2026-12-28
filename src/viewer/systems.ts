import { families, assemblyIds, parentOf, type PartId, type AssemblyId } from '../catalog/index.ts';
import { isVehicle } from '../catalog/vehicleAssemblies.ts';

// The catalogue groups the gearbox and both axles on the same branch.
// Separate them for exploration, keeping each assembly in just one system.
export const systems = {
  motor: {
    title: 'Motor',
    roots: assemblyIds.filter(
      (id) => !isVehicle(id) && !families.Fahrzeugkühlung.some((root) => root === id),
    ),
  },
  getriebe: { title: 'Getriebe', roots: ['transmission', 'shiftControl', 'gearboxWiring'] },
  xdrive: { title: 'xDrive', roots: ['transfer', 'frontDrives', 'propShaft', 'rearAxle'] },
  fahrwerk: { title: 'Fahrwerk', roots: families.Fahrwerk },
  kuehlung: { title: 'Kühlung', roots: families.Fahrzeugkühlung },
  bordnetz: { title: 'Bordnetz', roots: families.Bordnetz },
  'tank-abgas': { title: 'Tank & Abgas', roots: families['Tank und Abgas'] },
  karosserie: { title: 'Karosserie', roots: families.Karosserie },
  klima: { title: 'Klima', roots: families.Klimaanlage },
} satisfies Record<string, { title: string; roots: AssemblyId[] }>;
export type SystemId = keyof typeof systems;
export const systemIds = Object.keys(systems) as SystemId[];
export function isSystem(id: string): id is SystemId {
  return Object.hasOwn(systems, id);
}
const byAssembly = new Map<AssemblyId, SystemId>();
for (const system of systemIds) {
  for (const root of systems[system].roots) {
    if (byAssembly.has(root)) throw Error('Duplicate system assignment for ' + root);
    byAssembly.set(root, system);
  }
}
export function systemOf(id: PartId): SystemId {
  const system = byAssembly.get(parentOf[id] ?? id);
  if (!system) throw Error('Missing system for ' + id);
  return system;
}
