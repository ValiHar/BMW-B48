import { $, clamp, icon } from './ui.ts';
import { angles as partAngles, vehicleAngles, type Pose } from './navigation.ts';

type Point = { x: number; y: number; pan: boolean };
interface CameraHandlers {
  schedule: (fast?: boolean) => void;
  pick: (x: number, y: number) => void;
  hover: (point: [number, number] | null) => void;
}

export function bindCamera(pose: Pose, { schedule, pick, hover }: CameraHandlers) {
  const view = $('view'),
    pointers = new Map<number, Point>();
  function startGesture() {
    const [a, b] = pointers.values();
    if (!a) return null;
    return {
      ...a,
      ...pose,
      dragged: !!b,
      cx: b ? (a.x + b.x) / 2 : a.x,
      cy: b ? (a.y + b.y) / 2 : a.y,
      distance: b ? Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)) : 1,
    };
  }
  let gesture: ReturnType<typeof startGesture> = null;
  let transition = 0;
  function cancel() {
    cancelAnimationFrame(transition);
    transition = 0;
  }
  function fit() {
    pose.zoom = 1;
    pose.panX = pose.panY = 0;
    schedule();
  }
  function pan(x: number, y: number) {
    const limit = Math.max(0.75, pose.zoom * 0.5 - 0.25);
    const w = view.clientWidth * limit,
      h = view.clientHeight * limit;
    pose.panX = clamp(x, -w, w);
    pose.panY = clamp(y, -h, h);
  }
  function enlarge(f: number, px = view.clientWidth / 2, py = view.clientHeight / 2) {
    cancel();
    const x = px - view.clientWidth / 2,
      y = py - view.clientHeight / 2;
    const prev = pose.zoom;
    pose.zoom = clamp(prev * f, 0.5, 5);
    pan(((pose.panX - x) * pose.zoom) / prev + x, ((pose.panY - y) * pose.zoom) / prev + y);
    schedule(true);
  }
  $('fit').onclick = fit;
  $('zoomin').onclick = () => enlarge(1.22);
  $('zoomout').onclick = () => enlarge(1 / 1.22);
  view.oncontextmenu = (e) => e.preventDefault();
  view.onpointerdown = (e) => {
    cancel();
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey });
    hover(null);
    gesture = startGesture();
    view.classList.add('drag');
  };
  view.onpointermove = (e) => {
    const point = pointers.get(e.pointerId);
    if (!point || !gesture) {
      if (e.pointerType === 'mouse') hover([e.clientX, e.clientY]);
      return;
    }
    point.x = e.clientX;
    point.y = e.clientY;
    const [a, b] = pointers.values(),
      g = gesture;
    if (b) {
      const f = Math.hypot(b.x - a.x, b.y - a.y) / g.distance;
      pose.zoom = clamp(g.zoom * f, 0.5, 5);
      const w = view.clientWidth / 2,
        h = view.clientHeight / 2;
      pan(
        ((g.panX + w - g.cx) * pose.zoom) / g.zoom + (a.x + b.x) / 2 - w,
        ((g.panY + h - g.cy) * pose.zoom) / g.zoom + (a.y + b.y) / 2 - h,
      );
    } else {
      const dx = a.x - g.x,
        dy = a.y - g.y;
      if (Math.hypot(dx, dy) > 4) g.dragged = true;
      if (!g.dragged) return;
      if (g.pan) pan(g.panX + dx, g.panY + dy);
      else {
        pose.yaw = g.yaw - dx * 0.008;
        pose.pitch = clamp(g.pitch + dy * 0.007, -1.5698, 1.5698);
      }
    }
    schedule(true);
  };
  function released(e: PointerEvent) {
    if (!pointers.delete(e.pointerId) || !gesture) return;
    const click = !gesture.dragged && !gesture.pan && e.type === 'pointerup';
    gesture = startGesture();
    if (gesture) gesture.dragged = true;
    else view.classList.remove('drag');
    if (click) pick(e.clientX / view.clientWidth, e.clientY / view.clientHeight);
    schedule();
  }
  view.onpointerup = view.onpointercancel = view.onlostpointercapture = released;
  view.onpointerleave = () => hover(null);
  view.onwheel = (e) => {
    e.preventDefault();
    enlarge(Math.exp(-clamp(e.deltaY, -180, 180) * 0.00165), e.clientX, e.clientY);
  };

  const trigger = $('camera'),
    list = $('cameraList');
  function open(yes: boolean, focus = false) {
    list.hidden = !yes;
    trigger.setAttribute('aria-expanded', String(yes));
    if (yes)
      (list.querySelector<HTMLButtonElement>('[aria-pressed=true]') ?? list.querySelector('button'))?.focus();
    else if (focus) trigger.focus();
  }
  trigger.onclick = () => open(!!list.hidden);
  for (const event of ['pointerdown', 'focusin']) {
    document.addEventListener(event, (e) => {
      if (!list.hidden && e.target instanceof Node && !$('cameraWrap').contains(e.target)) open(false);
    });
  }
  let angles = partAngles;
  function orient(index: number) {
    const target = angles[index];
    if (!target) return;
    open(false, !list.hidden);
    cancel();
    const { yaw, pitch, panX, panY, zoom } = pose,
      start = performance.now();
    const delta = target.yaw - yaw;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now: number) {
      const t = reduced ? 1 : clamp((now - start) / 430, 0, 1);
      const k = t * t * (3 - 2 * t);
      pose.yaw = t === 1 ? target.yaw : yaw + k * turn;
      pose.pitch = pitch + (target.pitch - pitch) * k;
      pose.panX = panX * (1 - k);
      pose.panY = panY * (1 - k);
      pose.zoom = zoom + (1 - zoom) * k;
      schedule(t < 1);
      transition = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    tick(start);
  }
  const options = angles.map(({ name }, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<span>${name}</span><kbd>${i + 1}</kbd>${icon('check', 16)}`;
    b.onclick = () => orient(i);
    list.append(b);
    return b;
  });
  let last = -2;
  function update(vehicle: boolean) {
    const next = vehicle ? vehicleAngles : partAngles;
    if (next !== angles) {
      angles = next;
      options.forEach((b, i) => {
        b.querySelector('span')!.textContent = angles[i].name;
      });
      last = -2;
    }
    $('zoomin').disabled = pose.zoom >= 5;
    $('zoomout').disabled = pose.zoom <= 0.5;
    const idx = angles.findIndex(
      (a) => Math.abs(Math.sin((pose.yaw - a.yaw) / 2)) < 0.001 && Math.abs(pose.pitch - a.pitch) < 0.001,
    );
    if (last === idx) return;
    last = idx;
    $('cameraName').textContent = angles[idx]?.name ?? 'Freie Ansicht';
    options.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
  }
  function keydown(key: string) {
    if (!list.hidden) {
      if (key === 'Escape') {
        open(false, true);
        return true;
      }
      if (['ArrowUp', 'ArrowDown'].includes(key)) {
        const current = options.findIndex((b) => b === document.activeElement);
        options[(current + (key === 'ArrowDown' ? 1 : -1) + options.length) % options.length].focus();
        return true;
      }
    }
    if (/^[1-7]$/.test(key)) {
      orient(Number(key) - 1);
      return true;
    }
    switch (key) {
      case 'ArrowRight':
        pose.yaw += 0.12;
        break;
      case 'ArrowLeft':
        pose.yaw -= 0.12;
        break;
      case 'ArrowDown':
        pose.pitch = Math.max(pose.pitch - 0.1, -1.5698);
        break;
      case 'ArrowUp':
        pose.pitch = Math.min(pose.pitch + 0.1, 1.5698);
        break;
      case '+':
      case '=':
        enlarge(1.18);
        break;
      case '-':
        enlarge(1 / 1.18);
        break;
      default:
        return false;
    }
    cancel();
    schedule(true);
    return true;
  }
  return { fit, update, keydown, cancel, hide: () => open(false), dragging: () => pointers.size > 0 };
}
