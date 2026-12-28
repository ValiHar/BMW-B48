import type { Point3 } from '../model/types.ts';
import { members, type AssemblyId, type MeshId } from '../catalog/index.ts';

// The housing spans several catalog groups. Keep their usual detail views
// available, while hiding the rotating parts, most sensors, brackets and hoses.
export const casingView = 'Motorgehäuse';
export const casingParts = new Set<MeshId>([
  ...members.shroud,
  'lid',
  'lidSeal',
  'lidBolts',
  'filler',
  'headCasting',
  'gasket',
  'crankcase',
  'endCovers',
  'blockPlug',
  'coverDecal',
  'coverClip',
  'caseBase',
  'caseTop',
  'caseBolts',
  'caseVertical',
  'caseDowels',
  'crankSeal',
  ...members.pan,
]);

// Keep the bored faces coaxial when separating the layers. Move the
// chain cover far enough sideways to reveal the end of the block.
export const casingTravel: Partial<Record<AssemblyId, Point3>> = {
  shroud: [0, 592, 0],
  cover: [0, 438, 0],
  head: [0, 279, 0],
  gasket: [0, 140, 0],
  block: [0, 0, 0],
  timingcase: [418, 54, 0],
  pan: [0, -178, 0],
};
