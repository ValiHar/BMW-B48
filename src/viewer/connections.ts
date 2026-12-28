import { members, type MeshId } from '../catalog/index.ts';
import { systemOf } from './systems.ts';
import type { Route } from './navigation.ts';

// Only show the hardware which an installed branch actually reaches.
// Reference meshes stay outside the active selection and catalogue counts.
const terminals: Partial<Record<MeshId, MeshId[]>> = {
  bulkheadLoom: ['bayFirewall'],
  dashLoom: ['bcp'],
  dmeBodyLoom: ['dme'],
  distributionLoom: ['batteryBox', 'agm', 'ibsLead'],
  climateSupplyLoom: ['hvacCase', 'hvacLoom'],
  feedPressureLoom: ['feedPressure'],
  steeringLoom: ['electricRack'],
  chassisLoom: ['wheelSpeed', 'rideSensor'],
  coolingLoom: ['radiatorFan', 'acPressure'],
  fuelSignalLoom: ['fuelModule', 'ifm'],
  rearDriveLoom: ['rearClutch', 'rearActuator', 'rearRideSensor'],
  storageSignalLoom: ['battery48', 'converter48'],
};

export function fittedView(route: Route) {
  return (
    route.kind === 'assembly' &&
    (route.id === 'vehicleHarness' || route.id === 'airDucts' || route.id === 'ventilation')
  );
}
const airSource = ['hvacCase', 'hvacIntake', 'hvacBlower', 'hvacCovers'] as const;

export function connections(route: Route, visible: Set<MeshId>, filtered: boolean) {
  const related = new Set<MeshId>();
  if (route.kind === 'assembly') {
    if (route.id === 'vehicleHarness') {
      for (const id of visible) for (const end of terminals[id] ?? []) related.add(end);
    } else if (route.id === 'airDucts' || route.id === 'ventilation') {
      if (visible.size === 1 && visible.has('extractorVents')) return related;
      for (const id of airSource) related.add(id);
      const other = route.id === 'ventilation' ? 'airDucts' : 'ventilation';
      for (const id of members[other]) if (id !== 'extractorVents') related.add(id);
    }
  } else if (route.kind === 'system' && route.id === 'bordnetz') {
    for (const id of visible)
      for (const end of terminals[id] ?? []) if (systemOf(end) !== route.id) related.add(end);
  } else if (filtered && (route.kind === 'system' || route.kind === 'group')) {
    if (members.airDucts.some((id) => visible.has(id)) && !visible.has('hvacCase'))
      for (const id of airSource) related.add(id);
  } else if (route.kind === 'system' && route.id !== 'motor' && route.id !== 'karosserie') {
    for (const id of members.vehicleHarness) {
      const ends = terminals[id];
      if (!ends) continue;
      if (ends.every((end) => visible.has(end))) related.add(id);
      // The A/C pressure sensor and the radiator fan share a branch
      // between two systems. Show its far socket along with the lead.
      if (id === 'coolingLoom' && ends.some((end) => visible.has(end))) {
        related.add(id);
        for (const end of ends) if (!visible.has(end)) related.add(end);
      }
    }
  }
  return related;
}
