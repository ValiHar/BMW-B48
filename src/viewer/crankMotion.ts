import { BufferGeometry, Mesh } from 'three';
import { boreSpacing, crankRadius, rodLength } from '../model/dimensions.ts';
import type { MeshId } from '../catalog/index.ts';

const pistons: MeshId[] = ['crowns', 'pins', 'rings'];
const connectingRods: MeshId[] = ['rods', 'rodShells', 'rodCaps', 'rodBolts'];
export const movingParts = new Set<MeshId>(['crank', ...pistons, ...connectingRods]);

// X follows the crankshaft. At zero degrees 1/4 are at TDC and 2/3 are
// at BDC. The wrist pin stays on the bore axis while the big end orbits.
export function crankPose(angle: number, phase: number) {
  const start = phase * crankRadius;
  const y = start * Math.cos(angle);
  const z = start * Math.sin(angle);
  const rise = Math.sqrt(rodLength ** 2 - z ** 2);
  const tilt = Math.atan2(-z, rise);
  const travel = crankRadius + rodLength - y - rise;
  return {
    travel,
    pistonOffset: y + rise - start - rodLength,
    tilt,
    // Pivot around the original big end before translating to the new journal.
    rodY: y - start * Math.cos(tilt),
    rodZ: z - start * Math.sin(tilt),
  };
}

// The two outer cylinders share one transform, the two inner ones another.
// Only the index lists change. Keep the original buffers for the exploded view.
export function splitPairs(source: BufferGeometry) {
  if (!source.index) throw Error('The crank drive needs indexed geometry');
  const outer: number[] = [],
    inner: number[] = [];
  const x = source.attributes.position;
  const indices = source.index.array;
  for (let i = 0; i < indices.length; i += 3) {
    const pair = Math.abs(x.getX(indices[i])) > boreSpacing ? outer : inner;
    pair.push(indices[i], indices[i + 1], indices[i + 2]);
  }
  return [outer, inner].map((pair) => {
    const g = new BufferGeometry();
    for (const [name, data] of Object.entries(source.attributes)) g.setAttribute(name, data);
    g.setIndex(pair);
    g.boundingSphere = source.boundingSphere;
    return g;
  });
}

export function makeCrankMotion(parts: Record<string, Mesh>) {
  const meshes: Mesh[] = [];
  const pairs = [1, -1].map((phase) => ({ phase, pistons: new Array<Mesh>(), rods: new Array<Mesh>() }));
  function instance(id: MeshId, geometry: BufferGeometry) {
    const mesh = new Mesh(geometry, parts[id].material);
    mesh.name = id;
    const parent = parts[id].parent;
    if (!parent) throw Error('Detached crank component ' + id);
    parent.add(mesh);
    meshes.push(mesh);
    return mesh;
  }
  const shaft = instance('crank', parts.crank.geometry);
  for (const [kind, ids] of [
    ['pistons', pistons],
    ['rods', connectingRods],
  ] as const) {
    for (const id of ids) {
      splitPairs(parts[id].geometry).forEach((geometry, i) => {
        pairs[i][kind].push(instance(id, geometry));
      });
    }
  }
  function pose(angle: number) {
    for (const id of movingParts) parts[id].visible = false;
    for (const mesh of meshes) mesh.visible = true;
    shaft.rotation.x = angle;
    return pairs.map((pair) => {
      const { travel, pistonOffset, tilt, rodY, rodZ } = crankPose(angle, pair.phase);
      for (const piston of pair.pistons) piston.position.y = pistonOffset;
      for (const rod of pair.rods) {
        rod.rotation.x = tilt;
        rod.position.set(0, rodY, rodZ);
      }
      return travel;
    });
  }
  function hide() {
    for (const mesh of meshes) mesh.visible = false;
  }
  hide();
  return { pose, hide };
}
