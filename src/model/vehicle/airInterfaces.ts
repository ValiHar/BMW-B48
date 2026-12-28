import type { Point3 } from '../types.ts';
import type { Section } from './duct.ts';

// Installed coordinates in mm. The split planes are shared by the duct
// lofts and grille sockets. Each rolled lip extends 3 mm to either side.
export const dashboardOffset = 155;
export const climatePlug: Point3 = [323, 190, -771];
export const switchPlug: Point3 = [97, 252, -849];
export const qualityPlug: Point3 = [-179, 354, -603];

export const outerMouth = (side: number): Section => [100 + side * 566, 320, -784, 80, 35];
export const centreMouth = (side: number): Section => [100 + side * 78, 322, -826, 101, 43];
export const consoleMouth: Section = [100, 90, -1613, 123, 58];
export const sideTurn = (side: number): Point3 => [side * 8, -1, -39];
export const rearTurn: Point3 = [0, 41, -43];
export function socket([x, y, z, w, h]: Section, [dx, dy, dz]: Point3 = [0, 0, -1]): Section {
  const scale = 6 / Math.hypot(dx, dy, dz);
  return [x + scale * dx, y + scale * dy, z + scale * dz, w, h];
}
