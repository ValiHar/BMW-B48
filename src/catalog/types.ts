import type { Point3 } from '../model/types.ts';
import type { Plate } from './references.ts';

export interface CatalogReference {
  title: string;
  plates: Plate[];
  callout: string;
}

interface Description extends CatalogReference {
  description: string;
  fact?: string;
  anchor?: Point3;
  side?: 1 | -1;
}

// A displacement in engine coordinates or a destination in the home view.
export type Component = Description & ({ shift: Point3; target?: never } | { target: Point3; shift?: never });
export interface AssemblyDefinition extends Description {
  target: Point3;
  anchor: Point3;
  side: 1 | -1;
  fact: string;
}
