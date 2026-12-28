import type { Group } from 'three';
import type { Finish, Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
import { cylinderCenters, mainBearings } from '../dimensions.ts';
import { cylinderHead } from './cylinderHead.ts';
import { headHardware } from './headHardware.ts';
import { valveTrain } from './valveTrain.ts';
import { coverSurface } from './coverSurface.ts';
import { coverAndSensors } from './coverAndSensors.ts';
import { ignition } from './ignition.ts';
import { acousticCover } from './acousticCover.ts';
import { ventilation } from './ventilation.ts';

function headTools(api: ModelTools) {
  const { T, part, cyl, ring } = api;
  const cover = part('lid'),
    seal = part('lidSeal');
  const pi = Math.PI,
    tau = 2 * pi,
    capX = -85,
    capZ = 39;
  const X = cylinderCenters;
  function local(parent: Group, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function disk(g: Group, mat: Finish, y: number, r: number, h: number, segments = 24, base = r) {
    return cyl(g, mat, 0, y, 0, r, h, 'y', segments, base);
  }
  function band(g: Group, mat: Finish, y: number, r: number, ri: number, h: number, segments = 24) {
    return ring(g, mat, 0, y, 0, r, ri, h, 'y', segments);
  }

  // Geometry inferred from BMW 61EE sheets 530312, 530094 and 547213.
  // Non-catalogue dimensions and the internal passages are illustrative.
  const head = part('headCasting'),
    eccentric = part('eccentricShaft'),
    shroud = part('trimPanel');
  const sides = [-1, 1],
    webs = mainBearings;
  const mirrored = (arr: Point2[]): Point2[] => [
    ...arr,
    ...arr
      .slice()
      .reverse()
      .map<Point2>(([x, z]) => [x, -z]),
  ];
  return {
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
}

export type HeadTools = ReturnType<typeof headTools>;

export function buildHead(api: ModelTools) {
  const tools = headTools(api);
  cylinderHead(tools);
  headHardware(tools);
  valveTrain(tools);
  coverAndSensors(tools);
  coverSurface(tools);
  ventilation(tools);
  ignition(tools);
  acousticCover(tools);
}
