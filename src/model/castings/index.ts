import type { ModelTools } from '../model.ts';
import { deck } from './deck.ts';
import { crankcase } from './crankcase.ts';
import { sump } from './sump.ts';

export function castings(api: ModelTools) {
  deck(api);
  crankcase(api);
  sump(api);
}
