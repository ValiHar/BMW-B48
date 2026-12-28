import type { Group } from 'three';
import type { Finish, Axis, Point3 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { cylinderCenters } from '../dimensions.ts';
import { intake } from './intake.ts';
import { evaporation } from './evaporation.ts';
import { injection } from './injection.ts';
import { exhaust } from './exhaust.ts';
import { turbo } from './turbo.ts';
import { chargeAir } from './chargeAir.ts';
import { airbox } from './airbox.ts';

function inductionTools(api: ModelTools) {
  const { T, m, box, cyl, socket } = api;
  const tau = 2 * Math.PI,
    { sin, cos } = Math,
    X = cylinderCenters;
  const Y = 218,
    Z = 190,
    K = -185;
  function sub(g: Group, x: number, y: number, z: number, theta = 0) {
    const o = new T.Group();
    g.add(o);
    o.position.set(x, y, z);
    o.rotation.x = theta;
    return o;
  }
  function shaft(
    g: Group,
    mat: Finish,
    x: number,
    y: number,
    z: number,
    len: number,
    r1: number,
    r2 = r1,
    n = 36,
  ) {
    return cyl(g, mat, x, y, z, r2, len, 'x', n, r1);
  }
  function bead(g: Group, mat: Finish, x: number, y: number, z: number, r: number, width = 1.5) {
    const b = new T.Mesh(new T.TorusGeometry(r, width, 6, 36), mat);
    b.position.set(x, y, z);
    b.rotation.y = Math.PI / 2;
    g.add(b);
    return b;
  }
  function hex(g: Group, x: number, y: number, z: number, axis: Axis, r = 7) {
    cyl(g, m.light, x, y, z, r, 9, axis, 6);
    cyl(g, m.steel, x, y, z, r * 0.78, 12, axis, 14);
  }
  // A tube's normal winding faces out. Reverse the inner skin to keep
  // the passage visible through the mouth of a bent duct.
  function liner(g: Group, mat: Finish, points: Point3[], radius: number) {
    const skin = api.pipe(g, mat, points, radius);
    const indices = skin.geometry.index!.array;
    for (let i = 0; i < indices.length; i += 3) {
      const swap = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = swap;
    }
    const n = skin.geometry.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    return skin;
  }
  function plug(id: string, g: Group, x: number, y: number, z: number, w = 13) {
    socket(id, g, x, y, z + 8);
    box(g, m.black, x, y, z, w, 10, 15, 2);
    box(g, m.dark, x, y, z + 6, w + 1, 11, 4, 1.8);
    box(g, m.void, x, y, z + 8, w - 2, 7, 0.7, 1);
    for (let s of [-1, 1]) box(g, m.brass, x + (s * w) / 6, y, z + 8.6, 1, 2, 1.5);
    box(g, m.rubber, x, y + 5.5, z, 5, 2, 9, 0.5);
  }
  return { ...api, tau, sin, cos, X, Y, Z, K, sub, shaft, bead, hex, liner, plug };
}

export type InductionTools = ReturnType<typeof inductionTools>;

export function buildInduction(api: ModelTools) {
  const tools = inductionTools(api);
  intake(tools);
  evaporation(tools);
  injection(tools);
  turbo(tools);
  exhaust(tools);
  chargeAir(tools);
  airbox(tools);
}
