import type { MeshStandardMaterial, Vector2Tuple, Vector3Tuple } from 'three';
import type { materials } from './materials.ts';

export type Point2 = Vector2Tuple;
export type Point3 = Vector3Tuple;
export type Axis = 'x' | 'y' | 'z';
export type Finish = MeshStandardMaterial;
export type Palette = Record<keyof typeof materials, Finish>;
