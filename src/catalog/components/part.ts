import type { Point3 } from '../../model/types.ts';
import type { Plate } from '../references.ts';
import type { Component } from '../types.ts';

// Shifts are relative to the installed part, in millimetres. Long wiring runs
// use separate projected centres so that each route stays legible at full travel.
export function piece(
  title: string,
  plate: Plate,
  callout: string,
  shift: Point3,
  description: string,
): Component {
  return { title, plates: [plate], callout, shift, description };
}

export function placed(
  title: string,
  plate: Plate,
  callout: string,
  target: Point3,
  description: string,
): Component {
  return { title, plates: [plate], callout, target, description };
}

export function cable(title: string, callout: string, target: Point3, description: string): Component {
  return { title, plates: ['12_2916'], callout, target, description };
}
