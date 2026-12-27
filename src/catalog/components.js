import { head } from './components/head.js';
import { crank } from './components/crank.js';
import { timing } from './components/timing.js';
import { induction } from './components/induction.js';
import { lubrication } from './components/lubrication.js';
import { accessories } from './components/accessories.js';
import { electrical } from './components/electrical.js';

export const breakdowns = {
  ...head,
  ...crank,
  ...timing,
  ...induction,
  ...lubrication,
  ...accessories,
  ...electrical,
};
