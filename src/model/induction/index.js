import { cylinderCenters } from '../dimensions.js';
import { intake } from './intake.js';
import { evaporation } from './evaporation.js';
import { injection } from './injection.js';
import { exhaust } from './exhaust.js';
import { turbo } from './turbo.js';
import { chargeAir } from './chargeAir.js';
import { airbox } from './airbox.js';

export function buildInduction(api) {
  const { T, m, box, cyl, socket } = api;
  const tau = 2 * Math.PI,
    { sin, cos } = Math,
    X = cylinderCenters;
  const Y = 218,
    Z = 190,
    K = -185;
  function sub(g, x, y, z, theta = 0) {
    const o = new T.Group();
    g.add(o);
    o.position.set(x, y, z);
    o.rotation.x = theta;
    return o;
  }
  function shaft(g, mat, x, y, z, len, r1, r2 = r1, n = 36) {
    return cyl(g, mat, x, y, z, r2, len, 'x', n, r1);
  }
  function bead(g, mat, x, y, z, r, width = 1.5) {
    const b = new T.Mesh(new T.TorusGeometry(r, width, 6, 36), mat);
    b.position.set(x, y, z);
    b.rotation.y = Math.PI / 2;
    g.add(b);
    return b;
  }
  function hex(g, x, y, z, axis, r = 7) {
    cyl(g, m.light, x, y, z, r, 9, axis, 6);
    cyl(g, m.steel, x, y, z, r * 0.78, 12, axis, 14);
  }
  function plug(id, g, x, y, z, w = 13) {
    socket(id, g, x, y, z + 8);
    box(g, m.black, x, y, z, w, 10, 15, 2);
    box(g, m.dark, x, y, z + 6, w + 1, 11, 4, 1.8);
    box(g, m.void, x, y, z + 8, w - 2, 7, 0.7, 1);
    for (let s of [-1, 1]) box(g, m.brass, x + (s * w) / 6, y, z + 8.6, 1, 2, 1.5);
    box(g, m.rubber, x, y + 5.5, z, 5, 2, 9, 0.5);
  }
  const tools = { ...api, tau, sin, cos, X, Y, Z, K, sub, shaft, bead, hex, plug };
  intake(tools);
  evaporation(tools);
  injection(tools);
  turbo(tools);
  exhaust(tools);
  chargeAir(tools);
  airbox(tools);
}
