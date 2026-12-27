import { assemblies, families, type AssemblyId } from './assemblies.ts';
import { breakdowns } from './components.ts';
import type { Component } from './types.ts';

export { assemblies, families, breakdowns };
export type { AssemblyId };
type Breakdowns = typeof breakdowns;
export type BreakdownId = keyof Breakdowns;
type ComponentId = { [K in keyof Breakdowns]: keyof Breakdowns[K] }[keyof Breakdowns];
export type PartId = AssemblyId | ComponentId;
// Assemblies without a breakdown have one mesh with the assembly ID.
export type MeshId = ComponentId | Exclude<AssemblyId, BreakdownId>;

export const assemblyIds = Object.keys(assemblies) as AssemblyId[];
const components = Object.fromEntries(
  Object.values(breakdowns).flatMap((group) => Object.entries(group)),
) as Record<ComponentId, Component>;
export const catalog: Record<PartId, Component> = { ...assemblies, ...components };
export const partIds = Object.keys(catalog) as PartId[];

// A mesh belongs to exactly one assembly. Only the leaf meshes are shipped.
export const parentOf: Record<string, AssemblyId> = {};
export const members: Record<string, MeshId[]> = {};
for (const id of assemblyIds) {
  const hasParts = hasBreakdown(id);
  members[id] = hasParts ? (Object.keys(breakdowns[id]) as ComponentId[]) : [id];
  for (const child of members[id]) {
    if (parentOf[child] || (hasParts && Object.hasOwn(assemblies, child)))
      throw Error('Duplicate part ID ' + child);
    parentOf[child] = id;
  }
}
export const meshIds = Object.keys(parentOf) as MeshId[];

export function hasBreakdown(id: string): id is BreakdownId {
  return Object.hasOwn(breakdowns, id);
}

export function isPartId(id: string): id is PartId {
  return Object.hasOwn(catalog, id);
}

export function isAssemblyId(id: string): id is AssemblyId {
  return Object.hasOwn(assemblies, id);
}
