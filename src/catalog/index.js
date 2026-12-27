import { assemblies, families } from './assemblies.js';
import { breakdowns } from './components.js';

export { assemblies, families, breakdowns };
export const assemblyIds = Object.keys(assemblies);
export const components = Object.assign({}, ...Object.values(breakdowns));
export const catalog = { ...assemblies, ...components };

// A mesh belongs to exactly one assembly. Only the leaf meshes are shipped.
export const parentOf = {};
export const members = {};
for (const id of assemblyIds) {
  members[id] = breakdowns[id] ? Object.keys(breakdowns[id]) : [id];
  for (const child of members[id]) {
    if (parentOf[child] || (breakdowns[id] && assemblies[child])) throw Error('Duplicate part ID ' + child);
    parentOf[child] = id;
  }
}
export const meshIds = Object.keys(parentOf);
