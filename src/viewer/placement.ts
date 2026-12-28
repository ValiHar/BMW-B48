import { parentOf, type PartId } from '../catalog/index.ts';
import type { LabelId, Mark } from './surface.ts';
import type { SystemId } from './systems.ts';

export interface Box extends Mark<LabelId> {
  left: number;
  top: number;
  width: number;
  height: number;
}

// Keep a place for each system, even when most anchors cluster on the
// engine side of the car. Move the anchors nearest the centre across
// first if their column (or row on phones) is already full.
export function distributeSystems(
  marks: Mark<SystemId>[],
  W: number,
  midY: number,
  limit: number,
  stacked: boolean,
) {
  const axis = (p: Mark<SystemId>) => (stacked ? p.y - midY : p.x - W / 2);
  const priority = (p: Mark<SystemId>) => Number(p.id === 'motor' || p.id === 'getriebe');
  const ordered = [...marks]
    .sort((a, b) => priority(b) - priority(a))
    .slice(0, limit * 2)
    .sort((a, b) => axis(a) - axis(b));
  const count = ordered.filter((p) => axis(p) < 0).length;
  const split = Math.max(ordered.length - limit, Math.min(count, limit));
  return [ordered.slice(0, split), ordered.slice(split)];
}

// On phones several anchors can share the same X coordinate while
// sitting at different heights. A crossing can always be shortened
// by exchanging the two slots. Each row has at most five labels.
export function placeSystemRow(row: Box[], W: number, edgeY: number, lower: boolean) {
  const slot = (i: number) => ((i + 0.5) * W) / row.length;
  const length = (p: Box, i: number) => Math.hypot(p.x - slot(i), p.y - edgeY);
  row.sort((a, b) => a.x - b.x);
  let changed;
  do {
    changed = false;
    for (let i = 0; i < row.length; i++)
      for (let j = i + 1; j < row.length; j++) {
        const a = row[i],
          b = row[j];
        if (length(a, i) + length(b, j) > length(a, j) + length(b, i) + 0.01) {
          row[i] = b;
          row[j] = a;
          changed = true;
        }
      }
  } while (changed);
  row.forEach((box, i) => {
    box.left = slot(i) - box.width / 2;
    box.top = lower ? edgeY : edgeY - box.height;
  });
}

// Select at most one part of each assembly first, then fill the remaining
// rows. Prefer major visible landmarks on the complete engine.
const landmarks: PartId[] = [
  'shroud',
  'turbo',
  'pistons',
  'intake',
  'harness',
  'flywheel',
  'belt',
  'head',
  'intercooler',
  'airbox',
  'reservoir',
  'block',
  'chain',
  'aftertreatment',
  'pan',
];
export function distribute(
  marks: Mark[],
  W: number,
  midY: number,
  limit: number,
  stacked: boolean,
  overview: boolean,
) {
  const sides: [Mark[], Mark[]] = [[], []];
  const first = new Map<string, Mark>(),
    others: Mark[] = [];
  for (const item of marks) {
    const root = parentOf[item.id] ?? item.id;
    if (!first.has(root)) first.set(root, item);
    else others.push(item);
  }
  const main = [...first.values()];
  if (overview) {
    const weight = (m: Mark) => m.area * (landmarks.includes(parentOf[m.id] ?? m.id) ? 3 : 1);
    main.sort((a, b) => weight(b) - weight(a));
  }
  const pending: Mark[] = [];
  function place(item: Mark, relax: boolean) {
    const { x, y } = item;
    const axis = stacked ? y - midY : x - W / 2;
    const index =
      Math.abs(axis) < (stacked ? 32 : W * 0.07)
        ? Number(sides[0].length > sides[1].length)
        : Number(axis > 0);
    const group = sides[index];
    if (group.length >= limit) return;
    if (sides.some((items) => items.some((dot) => Math.hypot(dot.x - x, dot.y - y) < (stacked ? 20 : 14))))
      return;
    if (stacked && group.some((dot) => Math.abs(dot.x - x) < W * 0.14)) return;
    if (!relax && !stacked && group.some((dot) => Math.abs(dot.y - y) < 25)) pending.push(item);
    else group.push(item);
  }
  for (const item of [...main, ...others]) place(item, false);
  for (const item of pending) place(item, true);
  return sides;
}

// In vertical order, each box spends some of the column's spare height.
// The next box may only spend more. Prefix minima find the least total
// displacement without allowing labels to overlap each other or the dots.
export function placeColumn(items: Box[], top: number, bottom: number, gap: number) {
  const ordered = [...items].sort((a, b) => a.y - b.y);
  const free = Math.floor(bottom - top) - ordered.reduce((n, b) => n + b.height + gap, -gap);
  if (free < 0) return false;
  const costs = new Float64Array(free + 1);
  const choices: Int32Array[] = [];
  let start = top;
  for (const box of ordered) {
    const penalty = new Float64Array(free + 1);
    for (const dot of ordered) {
      if (dot.x >= box.left - 8 && dot.x <= box.left + box.width + 8) {
        penalty.fill(
          Infinity,
          Math.max(0, Math.floor(dot.y - start - box.height - 8)),
          Math.max(0, Math.ceil(dot.y - start + 8)),
        );
      } else if (dot.x > Math.min(box.left + box.width, box.x) && dot.x < Math.max(box.left, box.x)) {
        const row = Math.round(dot.y - start - box.height / 2);
        for (let i = Math.max(0, row - 9); i <= Math.min(free, row + 9); i++) penalty[i] += 1600;
      }
    }
    const bestAt = new Int32Array(free + 1);
    let cost = Infinity,
      best = -1;
    for (let d = 0; d <= free; d++) {
      const next = costs[d] + (start + d + box.height / 2 - box.y) ** 2 + penalty[d];
      if (next < cost) {
        best = d;
        cost = next;
      }
      bestAt[d] = best;
      costs[d] = cost;
    }
    if (best < 0) return false;
    choices.push(bestAt);
    start += box.height + gap;
  }
  let d = free;
  for (let i = ordered.length - 1; i >= 0; i--) {
    d = choices[i][d];
    start -= ordered[i].height + gap;
    ordered[i].top = start + d;
  }
  return true;
}
