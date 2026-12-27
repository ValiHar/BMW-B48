import { cylinderCenters, mainBearings } from '../dimensions.js';
import { cylinderHead } from './cylinderHead.js';
import { valveTrain } from './valveTrain.js';
import { coverAndSensors } from './coverAndSensors.js';
import { ignition } from './ignition.js';
import { acousticCover } from './acousticCover.js';
import { ventilation } from './ventilation.js';

export function buildHead(api) {
  const { T, part, cyl, ring, extrude } = api;
  const cover = part('lid'),
    seal = part('lidSeal');
  const pi = Math.PI,
    tau = 2 * pi,
    capX = -85,
    capZ = 39;
  const X = cylinderCenters;
  function local(parent, x, y, z) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function disk(g, mat, y, r, h, segments = 24, base = r) {
    return cyl(g, mat, 0, y, 0, r, h, 'y', segments, base);
  }
  function band(g, mat, y, r, ri, h, segments = 24) {
    return ring(g, mat, 0, y, 0, r, ri, h, 'y', segments);
  }

  // Geometry inferred from BMW 61EE sheets 530312, 530094 and 547213.
  // Non-catalogue dimensions and the internal passages are illustrative.
  const head = part('headCasting'),
    eccentric = part('eccentricShaft'),
    shroud = part('trimPanel');
  const sides = [-1, 1],
    webs = mainBearings;
  function poly(points, r = 0, hole = false) {
    const p = points.map((a) => new T.Vector2(...a)),
      n = p.length;
    const q = hole ? new T.Path() : new T.Shape();
    const f = (v, d) => v.clone().lerp(d, Math.min(0.48, r / v.distanceTo(d)));
    p.forEach((v, i) => {
      const a = f(v, p[(i + n - 1) % n]),
        b = f(v, p[(i + 1) % n]);
      q[i ? 'lineTo' : 'moveTo'](a.x, a.y);
      if (r) q.quadraticCurveTo(v.x, v.y, b.x, b.y);
    });
    q.closePath();
    return q;
  }
  function hole(q, x, y, a, b = a, n = 20) {
    q.holes.push(
      poly(
        Array.from({ length: n }, (_, i) => [
          x + a * Math.cos((i * tau) / n),
          y + b * Math.sin((i * tau) / n),
        ]),
        0,
        true,
      ),
    );
  }
  function shelf(g, mat, q, y, h, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.rotation.x = pi / 2;
    mesh.position.y = y + h;
    return mesh;
  }
  function face(g, mat, q, z, h, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.position.z = z;
    return mesh;
  }
  function across(g, mat, q, x, h, r = 0) {
    const mesh = extrude(g, mat, q, h, r);
    mesh.rotation.y = -pi / 2;
    mesh.position.x = x + h / 2;
    return mesh;
  }
  const mirrored = (arr) => [
    ...arr,
    ...arr
      .slice()
      .reverse()
      .map(([x, z]) => [x, -z]),
  ];
  const tools = {
    ...api,
    pi,
    tau,
    X,
    capX,
    capZ,
    cover,
    seal,
    head,
    eccentric,
    shroud,
    sides,
    webs,
    local,
    disk,
    band,
    poly,
    hole,
    shelf,
    face,
    across,
    mirrored,
  };
  cylinderHead(tools);
  valveTrain(tools);
  coverAndSensors(tools);
  ventilation(tools);
  ignition(tools);
  acousticCover(tools);
}
