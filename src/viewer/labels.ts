import { catalog, parentOf, hasBreakdown, isAssemblyId, type PartId } from '../catalog/index.ts';
import { partRows } from '../catalog/lookup.ts';
import { $, clamp } from './ui.ts';
import { distribute, distributeSystems, placeColumn, placeSystemRow, type Box } from './placement.ts';
import { markerPositions, systemMarkers, type Surface, type LabelId } from './surface.ts';
import { isSystem, systems } from './systems.ts';
import type { Pose } from './navigation.ts';
import type { frameModel } from './frame.ts';

export function labelControls(pose: Pose, update: () => void) {
  const button = $('labelSettings'),
    panel = $('labelOptions'),
    data = $('showReference');
  const levels = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-level]'));
  data.checked = matchMedia('(min-width: 930px) and (min-height: 580px)').matches;
  function sync() {
    $('tag').setAttribute('aria-pressed', String(pose.labels));
    data.disabled = pose.labelMode === 'compact';
    levels.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === pose.labelMode)));
  }
  function close(focus = false) {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (focus) button.focus({ preventScroll: true });
  }
  button.onclick = () => {
    if (!panel.hidden) return close(true);
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    levels.find((b) => b.dataset.level === pose.labelMode)?.focus({ preventScroll: true });
  };
  const toggle = () => {
    pose.labels = !pose.labels;
    close();
    update();
  };
  $('tag').onclick = toggle;
  for (const b of levels)
    b.onclick = () => {
      const level = b.dataset.level;
      if (level === 'auto' || level === 'parts' || level === 'compact') pose.labelMode = level;
      pose.labels = true;
      close(true);
      update();
    };
  data.onchange = () => {
    pose.labels = true;
    update();
  };
  for (const name of ['pointerdown', 'focusin']) {
    document.addEventListener(name, (e) => {
      if (!panel.hidden && e.target instanceof Node && !$('labelTools').contains(e.target)) close();
    });
  }
  function keydown(key: string) {
    if (key.toLowerCase() === 'l') {
      toggle();
      return true;
    }
    if (panel.hidden) return false;
    if (key === 'Escape') {
      close(true);
      return true;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const index = levels.findIndex((b) => b === document.activeElement);
      levels[(index + (key === 'ArrowDown' ? 1 : -1) + levels.length) % levels.length].focus();
      return true;
    }
    return false;
  }
  return { sync, close, keydown };
}

function reference(id: PartId) {
  // Only print an actual BMW number when the catalog has a unique answer.
  const part = catalog[id];
  const numbers = new Set(partRows(id).flatMap((row) => row.variants.map((v) => v.number)));
  if (numbers.size === 1) {
    const number = [...numbers][0];
    return 'BMW ' + number.replace(/^(.{2})(.{2})(.)(.{3})(.{3})$/, '$1 $2 $3 $4 $5');
  }
  if (part.callout === '–') return part.plates[0] + ' · schematisch';
  return part.plates[0] + ' · Pos. ' + part.callout;
}

function labelText(id: LabelId) {
  if (isSystem(id)) {
    const { title, roots } = systems[id];
    return { title, subtitle: roots.length + ' Baugruppen' };
  }
  if (id === 'extractorVents') return { title: catalog[id].title, subtitle: 'Druckausgleich nach außen' };
  return { title: catalog[id].title, subtitle: reference(id) };
}

export function hint(id: LabelId, x: number, y: number) {
  const box = $('hint');
  if (box.dataset.id !== id) {
    box.dataset.id = id;
    const { title, subtitle } = labelText(id);
    $('hintGroup').textContent = isSystem(id)
      ? 'Fahrzeugsystem'
      : isAssemblyId(id)
        ? 'Baugruppe'
        : catalog[parentOf[id]].title;
    $('hintName').textContent = title;
    $('hintRef').textContent = subtitle;
  }
  $('hintRef').hidden = !$('showReference').checked || $('showReference').disabled;
  box.hidden = false;
  const w = box.offsetWidth,
    h = box.offsetHeight;
  const left = x + w + 22 > innerWidth ? x - w - 18 : x + 18;
  const top = y - h - 16 < $('header').offsetHeight ? y + 18 : y - h - 16;
  box.style.transform =
    'translate(' + clamp(left, 8, innerWidth - w - 8) + 'px,' + clamp(top, 8, innerHeight - h - 8) + 'px)';
}

function makeTag(id: LabelId, select: (id: LabelId) => void, hover: (id: LabelId | '') => void) {
  const ns = 'http://www.w3.org/2000/svg';
  const line = document.createElementNS(ns, 'path'),
    dot = document.createElementNS(ns, 'circle');
  const b = document.createElement('button'),
    name = document.createElement('strong'),
    sub = document.createElement('small');
  b.className = 'callout';
  b.dataset.id = dot.dataset.id = id;
  const { title, subtitle } = labelText(id);
  name.textContent = title;
  sub.textContent = subtitle;
  b.append(name, sub);
  b.setAttribute('aria-label', title + (isSystem(id) ? ' öffnen' : '') + ' · ' + subtitle);
  b.onclick = () => select(id);
  b.onfocus = b.onpointerenter = () => hover(id);
  b.onblur = b.onpointerleave = () => hover('');
  dot.setAttribute('r', '4');
  $('leaders').append(line, dot);
  $('labels').append(b);
  return { b, dot, line };
}
export function labels(select: (id: LabelId) => void, hover: (id: LabelId | '') => void) {
  const tags = new Map<LabelId, ReturnType<typeof makeTag>>();
  let active: LabelId[] = [];
  function highlight(hot: string) {
    for (const id of active) {
      const on = hot === id || (hasBreakdown(id) && parentOf[hot] === id);
      const { b, line, dot } = tags.get(id)!;
      for (const el of [b, line, dot]) el.classList.toggle('hot', on);
    }
  }
  function clear() {
    for (const id of active) {
      const { b, line, dot } = tags.get(id)!;
      b.hidden = true;
      line.style.display = dot.style.display = 'none';
    }
    active = [];
  }
  function arrange(
    surface: Surface,
    viewport: ReturnType<typeof frameModel>,
    W: number,
    H: number,
    individual: boolean,
    overview: boolean,
    compact: boolean,
    vehicle: boolean,
  ) {
    const { midX, bw, top, bottom } = viewport;
    const stacked = viewport.compact;
    const narrow = W < 930 || H <= 520;
    const room = bottom - top;
    const secondary = $('showReference').checked && !compact && (!vehicle || !narrow);
    let limit: number;
    if (vehicle) {
      const slots = stacked ? Math.floor(W / 72) : Math.floor(room / (secondary ? 52 : 39));
      limit = clamp(slots, 1, compact ? 3 : 5);
    } else if (stacked) limit = compact ? 1 : W < 450 ? 2 : 3;
    else {
      const slots = Math.floor((room / (secondary ? 58 : narrow ? 45 : 49)) * (compact ? 0.58 : 1));
      limit = clamp(slots, 1, compact ? 4 : overview ? 8 : 12);
    }
    const inset = stacked ? Math.min(room * 0.25, secondary ? 60 : 42) : 0;
    const marks = markerPositions(
      surface,
      individual && !vehicle,
      W,
      H,
      top + inset,
      bottom - inset,
      vehicle ? 1 : 3,
    );
    const midY = (top + bottom) / 2;
    const sides = vehicle
      ? distributeSystems(systemMarkers(marks), W, midY, limit, stacked)
      : distribute(marks, W, midY, limit, stacked, overview);
    const gutter = narrow ? 6 : Math.min(44, W * 0.026);
    const right = H <= 520 || stacked ? W - gutter : $('tools').getBoundingClientRect().left - 12;
    const w = stacked
      ? Math.floor(W / limit - (vehicle ? 5 : 10))
      : Math.min(265, Math.floor(W * (narrow ? 0.255 : vehicle ? 0.147 : 0.208)));
    const half = Math.min(bw / 2 + (narrow ? 14 : 46), Math.max(32, (right - gutter) / 2 - w));
    $('labels').classList.toggle('references', secondary);
    $('labels').classList.toggle('stacked', stacked);
    $('labels').classList.toggle('narrow', narrow);
    $('labels').style.setProperty('--label-width', w + 'px');
    // Batch the DOM writes before reading any text dimensions.
    const all = sides.flat();
    for (const { id } of all) {
      if (!tags.has(id)) tags.set(id, makeTag(id, select, hover));
      const { b } = tags.get(id)!;
      b.hidden = false;
    }
    const columns = sides.map((side, index) =>
      side.map((item) => {
        const { b } = tags.get(item.id)!;
        const width = b.offsetWidth,
          height = b.offsetHeight;
        const left = index ? Math.min(W / 2 + half, right - width) : Math.max(gutter, W / 2 - half - width);
        return { ...item, width, height, left, top: 0 };
      }),
    );
    const visible = new Set<LabelId>();
    function paint(box: Box, second: boolean) {
      const { id, width, height, left, top: y0, x, y } = box;
      const { line, dot, b } = tags.get(id)!;
      visible.add(id);
      b.classList.toggle('right', second);
      b.classList.toggle('overlay', Math.abs(left + width / 2 - midX) < (bw + width) / 2 + 4);
      b.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(y0) + 'px)';
      line.style.display = dot.style.display = 'block';
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
      const s = second ? 1 : -1,
        tx = second ? left : left + width,
        cy = y0 + height / 2;
      if (stacked || (tx - x) * s < 12) {
        const edge = stacked ? left + width / 2 : clamp(x, left + 10, left + width - 10);
        const ey = y < cy ? y0 : y0 + height;
        line.setAttribute('d', 'M' + x + ' ' + y + ' L' + edge + ' ' + ey);
      } else {
        const bend = x + s * Math.min(Math.abs(cy - y) * 1.13, (tx - x) * s - 10);
        line.setAttribute('d', 'M' + x + ' ' + y + ' L' + bend + ' ' + cy + ' H' + tx);
      }
    }
    columns.forEach((items, i) => {
      if (stacked && vehicle && items.length) {
        const height = Math.max(...items.map((box) => box.height));
        placeSystemRow(items, W, i ? bottom - height : top + height, !!i);
      } else if (stacked) {
        items.sort((a, b) => a.x - b.x);
        items.forEach((box, k) => {
          box.left = ((k + 0.5) * W) / items.length - box.width / 2;
          box.top = i ? bottom - box.height : top;
        });
      } else {
        while (items.length && !placeColumn(items, top, bottom, narrow ? 4 : 9)) items.pop();
      }
      for (const box of items) paint(box, !!i);
    });
    for (const id of [...active, ...all.map((m) => m.id)]) {
      if (visible.has(id)) continue;
      const { b, dot, line } = tags.get(id)!;
      b.hidden = true;
      line.style.display = dot.style.display = 'none';
    }
    active = [...visible];
  }
  return { clear, arrange, highlight };
}
