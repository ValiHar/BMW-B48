import { timing } from './timing.js';
import { timingCase } from './timingCase.js';
import { beltDrive } from './beltDrive.js';
import { cooling } from './cooling.js';
import { coolantCircuit } from './coolantCircuit.js';
import { oilFilter } from './oilFilter.js';
import { starter } from './starter.js';

export function buildAccessories(api) {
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
  const point = (x, y, z) => new T.Vector3(x, y, z);
  function yz(g, mat, x, d, shape, r = 0) {
    let b = extrude(g, mat, shape, d, r);
    b.rotation.y = pi / 2;
    b.position.x = x - d / 2;
    return b;
  }
  function shape(points) {
    const q = new T.Shape(points.map(([y, z]) => new T.Vector2(-z, y)));
    q.closePath();
    return q;
  }
  function bore(q, y, z, r) {
    let p = new T.Path();
    p.absarc(-z, y, r, 0, tau, false);
    q.holes.push(p);
  }
  function rib(g, mat, x, [a, b], [d, e], w = 4, h = 5, r = 0.8) {
    return (box(g, mat, x, (a + d) / 2, (b + e) / 2, w, Math.hypot(d - a, e - b) + r, h, r).rotation.x =
      Math.atan2(e - b, d - a));
  }
  function circ(n, fn) {
    for (let i = 0; i < n; i++) fn((i * tau) / n, i);
  }
  const tools = {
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
  timing(tools);
  timingCase(tools);
  beltDrive(tools);
  cooling(tools);
  coolantCircuit(tools);
  oilFilter(tools);
  starter(tools);
}
