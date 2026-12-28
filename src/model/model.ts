import { climate } from './vehicle/climate.ts';
import { bodywork } from './vehicle/bodywork.ts';
import { exhaustLine } from './vehicle/exhaustLine.ts';
import { fuel } from './vehicle/fuel.ts';
import { energy } from './vehicle/energy.ts';
import { suspension } from './vehicle/suspension.ts';
import { xdrive } from './vehicle/xdrive.ts';
import { transmission } from './vehicle/transmission.ts';
import { lowTemp } from './accessories/lowTemp.ts';
import { reservoir } from './accessories/reservoir.ts';
import { radiator } from './accessories/radiator.ts';
import * as T from 'three';
import { primitives } from './primitives.ts';
import { fasteners } from './fasteners.ts';
import { frontLoom } from './vehicle/frontLoom.ts';
import { rearLoom } from './vehicle/rearLoom.ts';
import { bodyWiring } from './vehicle/bodyWiring.ts';
import { buildCrankDrive } from './crank/index.ts';
import { castings } from './castings/index.ts';
import { profiles } from './profiles.ts';
import { buildHead } from './head/index.ts';
import { buildAccessories } from './accessories/index.ts';
import { buildInduction } from './induction/index.ts';
import { createConnectors } from './electrical/connectors.ts';
import { electrics } from './electrical/index.ts';
import { materials } from './materials.ts';
import { meshIds, type MeshId } from '../catalog/index.ts';
import type { Palette } from './types.ts';

export type BaseTools = ReturnType<typeof primitives> & {
  T: typeof T;
  m: Palette;
  part: (id: MeshId) => T.Group;
  unit: (id: MeshId) => T.Group;
};
export type ModelTools = BaseTools &
  ReturnType<typeof fasteners> &
  ReturnType<typeof profiles> &
  ReturnType<typeof createConnectors>;

export function build() {
  const groups: Record<string, T.Group> = {};
  const m = Object.fromEntries(
    Object.entries(materials).map(([name, [color, metalness]]) => [
      name,
      new T.MeshStandardMaterial({ color, metalness, name }),
    ]),
  ) as Palette;
  for (const id of meshIds) {
    const group = new T.Group();
    group.name = id;
    groups[id] = group;
  }
  const part = (id: MeshId) => {
    if (!groups[id]) throw new Error('Unknown component: ' + id);
    return groups[id];
  };
  // Keep the solids of each repeated component together for quantity tests.
  const unit = (id: MeshId) => {
    const instance = new T.Group();
    part(id).add(instance);
    return instance;
  };
  const base: BaseTools = { T, part, unit, m, ...primitives(m) };
  const api: ModelTools = { ...base, ...fasteners(base), ...profiles(base), ...createConnectors(base) };
  buildHead(api);
  castings(api);
  buildCrankDrive(api);
  buildAccessories(api);
  buildInduction(api);
  radiator(api);
  reservoir(api);
  lowTemp(api);
  electrics(api);
  transmission(api);
  xdrive(api);
  suspension(api);
  energy(api);
  fuel(api);
  exhaustLine(api);
  bodywork(api);
  climate(api);
  bodyWiring(api);
  frontLoom(api);
  rearLoom(api);
  api.checkConnections();
  return groups;
}
