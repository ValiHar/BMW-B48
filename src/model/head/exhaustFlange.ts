import type { Shape } from 'three';
import type { Point2 } from '../types.ts';
import type { ModelTools } from '../model.ts';
// Both the head and the turbine share the asymmetric two-port face.
// Offset towards the pulley is estimated from the B48A20P exhaust view.
export const outletX = -58;
export const flangeStuds = [
  [-33, 23],
  [33, 23],
  [-34, -16],
  [34, -16],
];

type PortTools = Pick<ModelTools, 'poly' | 'hole'>;
export function cutPorts(q: Shape, { poly, hole }: PortTools, x = outletX, y = 270) {
  function port(outline: Point2[]) {
    q.holes.push(
      poly(
        outline.map(([u, v]) => [x + u, y + v]),
        5,
        true,
      ),
    );
  }
  port([
    [-22, 4],
    [22, 4],
    [22, 24],
    [-22, 24],
  ]);
  port([
    [-23, -4],
    [23, -4],
    [21, -16],
    [15, -22],
    [5, -25],
    [-7, -25],
    [-18, -20],
    [-23, -13],
  ]);
  for (const [u, v] of flangeStuds) hole(q, x + u, y + v, 4);
}

export function portFlange(tools: PortTools) {
  const q = tools.poly(
    [
      [-44, 22],
      [-37, 32],
      [32, 32],
      [44, 23],
      [37, 10],
      [39, -6],
      [45, -16],
      [37, -25],
      [26, -26],
      [12, -34],
      [-12, -34],
      [-25, -26],
      [-39, -26],
      [-45, -16],
      [-36, -6],
      [-36, 11],
    ],
    5,
  );
  cutPorts(q, tools, 0, 0);
  return q;
}
