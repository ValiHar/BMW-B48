import * as T from 'three';
import { primitives } from './primitives.js';
import { fasteners } from './fasteners.js';
import { buildCrankDrive } from './crank/index.js';
import { castings } from './castings/index.js';
import { profiles } from './profiles.js';
import { buildHead } from './head/index.js';
import { buildAccessories } from './accessories/index.js';
import { buildInduction } from './induction/index.js';
import { createConnectors } from './electrical/connectors.js';
import { electrics } from './electrical/index.js';
import { materials } from './materials.js';
import { meshIds } from '../catalog/index.js';
export function build() {
  const m = {},
    groups = {};
  for (let [name, [color, metalness]] of Object.entries(materials))
    m[name] = new T.MeshStandardMaterial({ color, metalness, name });
  meshIds.forEach((id) => (groups[id] = new T.Group()));
  const part = (id) => {
    if (!groups[id]) throw new Error('Unknown component: ' + id);
    groups[id].name = id;
    return groups[id];
  };
  const api = { T, part, m, ...primitives(m) };
  Object.assign(api, fasteners(api), profiles(api));
  Object.assign(api, createConnectors(api));
  buildHead(api);
  castings(api);
  buildCrankDrive(api);
  buildAccessories(api);
  buildInduction(api);
  electrics(api);
  return groups;
}
