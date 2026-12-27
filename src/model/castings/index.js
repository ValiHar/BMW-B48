import { deck } from './deck.js';
import { crankcase } from './crankcase.js';
import { sump } from './sump.js';

export function castings(api) {
  deck(api);
  crankcase(api);
  sump(api);
}
