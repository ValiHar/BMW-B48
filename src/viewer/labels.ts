import { casingView, casingTravel } from './casings.js';
import { catalog, members, families } from '../catalog/index.js';
import { initYaw, initPitch } from './motion.js';
import { clamp, $ } from './ui.js';
import type { Layout, frameModel } from './frame.js';
export interface Tag {
  b: HTMLButtonElement;
  line: SVGPathElement;
  dot: SVGCircleElement;
}
interface Leader extends Tag {
  id: string;
  x: number;
  y: number;
}
type Arrangement = Layout & ReturnType<typeof frameModel> & { animation: boolean; tags: Record<string, Tag> };
const ids = Object.keys(catalog);
export function arrange({
  midX,
  midY,
  bw,
  bh,
  top,
  bottom,
  compact,
  landscape,
  W,
  H,
  labels,
  alone,
  mode,
  zoom,
  animation,
  progress,
  assembly,
  family,
  tags,
  coords,
  yaw,
  pitch,
  panX,
  panY,
  hot,
}: Arrangement) {
  let show = labels && !alone && !mode && zoom <= 1.65 && !animation;
  $('labels').hidden = !show;
  $('leaders').style.display = show ? 'block' : 'none';
  if (!show) return;
  const mobile = compact || landscape;
  const exploded = progress > 0.61;
  let list = exploded
    ? [
        'harness',
        'shroud',
        'airbox',
        'turbo',
        'pistons',
        'belt',
        'intake',
        'chain',
        'flywheel',
        'balance',
        'intercooler',
      ]
    : ['shroud', 'airbox', 'intake', 'intercooler', 'flywheel', 'timingcase'];
  if (W < 1190) list = list.filter((t) => !['airbox', 'balance'].includes(t));
  if (family) {
    list = family === casingView ? Object.keys(casingTravel) : families[family].slice();
    if (list.length > 8) list = list.filter((t) => !['exhaust', 'valves', 'cover', 'headbolts'].includes(t));
  }
  if (assembly) list = members[assembly];
  const scoped = !!(family || assembly);
  if (mobile || W < 900) {
    if (assembly === 'harness') list = ['sensors2', 'servoLead', 'ground', 'positive'];
    else if (scoped) list = list.filter((_, i) => !(i % Math.ceil(list.length / 4))).slice(0, 4);
    else
      list = exploded
        ? ['ignition', 'shroud', 'belt', 'harness']
        : ['airbox', 'shroud', 'intercooler', 'flywheel'];
  }
  if (landscape || H < 500) list = list.slice(0, 3);
  if (compact && H > 500) {
    list = list.filter((id) => coords[id] !== undefined).sort((a, b) => coords[a][1] - coords[b][1]);
    let topPair = list.slice(0, 2).sort((a, b) => coords[a][0] - coords[b][0]);
    let bottomPair = list.slice(2, 4).sort((a, b) => coords[a][0] - coords[b][0]);
    for (const id of ids) {
      let { b, line, dot } = tags[id],
        [x, y] = coords[id] ?? [];
      let yes = list.includes(id) && x > 0 && x < W && y > top - 15 && y < bottom + 20;
      b.hidden = !yes;
      dot.style.display = line.style.display = yes ? 'block' : 'none';
      if (!yes) continue;
      let above = topPair.includes(id),
        pair = above ? topPair : bottomPair;
      let cx = W * (pair.length < 2 ? 0.5 : pair.indexOf(id) ? 0.747 : 0.253);
      b.style.maxWidth = Math.floor(0.47 * W) + 'px';
      b.style.whiteSpace = 'normal';
      const w = b.offsetWidth,
        h = b.offsetHeight;
      let cy = above ? top + h / 2 : bottom - h / 2,
        ly = above ? cy + h / 2 : cy - h / 2;
      b.style.top = cy - h / 2 + 'px';
      b.style.left = cx - w / 2 + 'px';
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
      line.setAttribute('d', 'M' + x + ' ' + y + ' L' + cx + ' ' + (ly + (y - ly) * 0.18) + ' V' + ly);
    }
    return;
  }
  const L: Leader[] = [],
    R: Leader[] = [];
  for (let id of ids) {
    let { b, line, dot } = tags[id],
      [x, y] = coords[id] ?? [];
    let yes =
      show &&
      coords[id] !== undefined &&
      list.includes(id) &&
      x > 1 &&
      x < W - 1 &&
      y > top - 10 &&
      y < bottom + 20;
    b.hidden = !yes;
    dot.style.display = line.style.display = yes ? 'block' : 'none';
    if (!yes) continue;
    b.style.maxWidth = '';
    b.style.whiteSpace = '';
    let s = catalog[id].side ?? (x < midX ? -1 : 1);
    if (Math.abs(x - midX) > bw * 0.16) s = x > midX ? 1 : -1;
    // Avoid running the leader through the detached timing cover.
    if (family === casingView && id === 'gasket' && exploded && !assembly)
      s = coords.timingcase[0] > x ? -1 : 1;
    let kg = { b, line, dot, id, x, y };
    (s === 1 ? R : L).push(kg);
  }
  for (const [ary, s] of [
    [L, -1],
    [R, 1],
  ] as const) {
    ary.sort((a, b) => a.y - b.y);
    let ymin = Math.max(top + 12, midY - bh * 0.49),
      ymax = Math.min(bottom + 3, midY + bh * 0.49);
    if (ymax <= ymin) ymax = ymin + 30;
    const step = Math.min(
      (ymax - ymin) / Math.max(1, ary.length - 1),
      mobile ? 43 : Math.max(48, bh * 0.135),
    );
    let last = ymin - step;
    const standard =
      !scoped &&
      Math.abs(Math.sin((yaw - initYaw) / 2)) < 0.035 &&
      Math.abs(pitch - initPitch) < 0.09 &&
      progress >= 0.94 &&
      zoom < 1.09 &&
      Math.abs(panX) < 25 &&
      Math.abs(panY) < 25;
    const mobilePositions: Record<string, [number, number]> = {
      ignition: [0.22, -0.5],
      shroud: [0.72, -0.5],
      belt: [0.2, 0.5],
      harness: [0.78, 0.5],
    };
    ary.forEach((v, i) => {
      const { x, y, id, b, dot, line } = v;
      b.classList.toggle('hot', hot === id);
      let ty = clamp(
        y + (y - midY) * (mobile ? 0.33 : 0.38),
        last + step,
        ymax - step * (ary.length - i - 1),
      );
      if (!scoped && (compact || W < 900) && standard && mobilePositions[id] && H > 555) {
        const [fx, fy] = mobilePositions[id];
        const tw = b.offsetWidth,
          th = b.offsetHeight;
        let yText =
          midY +
          fy * bh +
          (Math.abs(fy) > 0.4 ? Math.sign(fy) * Math.min(49, Math.max(14, (bottom - top - bh) * 0.3)) : 0);
        const cx = clamp(W * fx, tw / 2 + 5, W - tw / 2 - 5);
        yText = clamp(yText, top + 8, bottom - 10);

        let ey = yText + Math.sign(y - yText) * th * 0.5;
        let iy = ey + (y - ey) * 0.26;
        b.style.left = Math.round(cx - tw / 2) + 'px';
        b.style.top = Math.round(yText - th / 2) + 'px';
        dot.setAttribute('cx', String(x));
        dot.setAttribute('cy', String(y));
        line.setAttribute('d', 'M' + x + ' ' + y + ' L' + cx + ' ' + iy + ' V' + ey);
        return;
      }
      last = ty;
      let gutter = mobile ? 6 : W < 1060 ? 26 : Math.max(36, W * 0.04);
      const width = b.offsetWidth,
        ht = b.offsetHeight;
      let maxDist = s === 1 ? W - midX - width - gutter : midX - width - gutter;
      let dist = Math.min(bw * 0.5 + (mobile ? 16 : Math.min(104, W * 0.064)), maxDist);
      if (assembly && !mobile) dist = Math.min(maxDist, bw * 0.5 + 22);
      else if (!mobile) {
        dist = Math.min(dist, bw * 0.3 + Math.abs(x - midX) * 0.53 + 78);
        if (standard) dist = Math.min(maxDist, bw * 0.5 + Math.min(82, 0.05 * W));
      }
      let end = midX + s * dist;
      if (s === 1 && !mobile && Math.abs(ty - H * 0.5) < 155) end = Math.min(end, W - width - 100);
      let lx = end + (s === 1 ? 0 : -width);
      let targetX = end;
      if ((end - x) * s < 14) {
        ty = clamp(ty + (y < midY ? -17 : 17), top + ht / 2, bottom - ht / 2);
        targetX = end + s * 9;
      }
      b.style.left = Math.round(lx) + 'px';
      b.style.top = Math.round(ty - ht / 2) + 'px';
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
      let knee = x + s * Math.max(0, Math.min(Math.abs(ty - y) * 1.12, (targetX - x) * s - 14));
      line.setAttribute('d', 'M' + x + ' ' + y + ' L' + knee + ' ' + ty + ' H' + targetX);
    });
  }
}
