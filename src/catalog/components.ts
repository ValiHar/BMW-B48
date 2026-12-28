import { exhaustLine } from './components/exhaustLine.ts';
import { bodywork } from './components/bodywork.ts';
import { climate } from './components/climate.ts';
import { vehicleHarness } from './components/vehicleHarness.ts';
import { vehicle } from './components/vehicle.ts';
import { suspension } from './components/suspension.ts';
import { xdrive } from './components/xdrive.ts';
import { transmission } from './components/transmission.ts';
import { lowTemp } from './components/lowTemp.ts';
import { reservoir } from './components/reservoir.ts';
import { radiator } from './components/radiator.ts';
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
  ...lowTemp,
  ...reservoir,
  ...radiator,
  ...exhaustLine,
  ...bodywork,
  ...climate,
  ...vehicle,
  vehicleHarness,
  ...suspension,
  ...xdrive,
  ...transmission,
} satisfies Partial<Record<AssemblyId, Record<string, Component>>>;
