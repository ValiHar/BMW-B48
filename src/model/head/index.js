import { cylinderCenters, mainBearings } from '../dimensions.js';
import { cylinderHead } from './cylinderHead.js';
import { valveTrain } from './valveTrain.js';
import { coverAndSensors } from './coverAndSensors.js';
import { ignition } from './ignition.js';
import { acousticCover } from './acousticCover.js';
import { ventilation } from './ventilation.js';

export function buildHead(api) {
  const { T, part, cyl, ring } = api;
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
    mirrored,
  };
  cylinderHead(tools);
  valveTrain(tools);
  coverAndSensors(tools);
  ventilation(tools);
  ignition(tools);
  acousticCover(tools);
}
