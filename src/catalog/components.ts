import type { Component } from './types.ts';
import type { AssemblyId } from './assemblies.ts';
import { head } from './components/head.ts';
import { crank } from './components/crank.ts';
import { timing } from './components/timing.ts';
import { induction } from './components/induction.ts';
import { lubrication } from './components/lubrication.ts';
import { accessories } from './components/accessories.ts';
import { electrical } from './components/electrical.ts';

export const breakdowns = {
  ...head,
  ...crank,
  ...timing,
  ...induction,
  ...lubrication,
  ...accessories,
  ...electrical,
} satisfies Partial<Record<AssemblyId, Record<string, Component>>>;
