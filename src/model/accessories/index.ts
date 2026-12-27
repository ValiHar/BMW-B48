import type { Group, Shape } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { timing } from './timing.ts';
import { timingCase } from './timingCase.ts';
import { beltDrive } from './beltDrive.ts';
import { cooling } from './cooling.ts';
import { coolantCircuit } from './coolantCircuit.ts';
import { oilFilter } from './oilFilter.ts';
import { starter } from './starter.ts';

function accessoryTools(api: ModelTools) {
  const { T, part, box, extrude } = api;
  const pi = Math.PI,
    tau = 2 * pi,
    s = Math.sin,
    c = Math.cos;
  const chain = part('timingChain'),
    van = part('adjusters'),
    cas = part('caseBase'),
    belt = part('driveBelt');
  const ac = part('compressor'),
    water = part('waterRotor'),
    filter = part('oilHousing'),
    stat = part('heatModule');
  const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  function yz(g: Group, mat: Finish, x: number, d: number, shape: Shape, r = 0) {
    let b = extrude(g, mat, shape, d, r);
    b.rotation.y = pi / 2;
    b.position.x = x - d / 2;
    return b;
  }
  function shape(points: Point2[]) {
    const q = new T.Shape(points.map(([y, z]) => new T.Vector2(-z, y)));
    q.closePath();
    return q;
  }
  function bore(q: Shape, y: number, z: number, r: number) {
    let p = new T.Path();
    p.absarc(-z, y, r, 0, tau, false);
    q.holes.push(p);
  }
  function rib(g: Group, mat: Finish, x: number, [a, b]: Point2, [d, e]: Point2, w = 4, h = 5, r = 0.8) {
    return (box(g, mat, x, (a + d) / 2, (b + e) / 2, w, Math.hypot(d - a, e - b) + r, h, r).rotation.x =
      Math.atan2(e - b, d - a));
  }
  function circ(n: number, fn: (angle: number, index: number) => void) {
    for (let i = 0; i < n; i++) fn((i * tau) / n, i);
  }
  return {
    ...api,
    pi,
    tau,
    s,
    c,
    chain,
    van,
    cas,
    belt,
    ac,
    water,
    filter,
    stat,
    point,
    yz,
    shape,
    bore,
    rib,
    circ,
  };
}

export type AccessoryTools = ReturnType<typeof accessoryTools>;

export function buildAccessories(api: ModelTools) {
  const tools = accessoryTools(api);
  timing(tools);
  timingCase(tools);
  beltDrive(tools);
  cooling(tools);
  coolantCircuit(tools);
  oilFilter(tools);
  starter(tools);
}
