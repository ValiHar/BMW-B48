import { Vector3 as V } from 'three';
import { casingView } from './casings.js';
import { makeView } from './renderer.js';
import { catalog, assemblies, families, meshIds, parentOf, breakdowns } from '../catalog/index.js';
import { arrange } from './labels.js';
import { clamp, $, setButton } from './ui.js';
import { initDocument } from './document.js';
import { partPanel, menuPanel, aboutPanel, resultRows } from './panels.js';
import { groupFor } from '../catalog/lookup.js';
import { initYaw, initPitch, positions } from './motion.js';
import { frameModel } from './frame.js';
import { makeCrankMotion } from './crankMotion.js';
initDocument();
const ids = Object.keys(catalog);
const anchors = {},
  tags = {},
  ns = 'http://www.w3.org/2000/svg',
  view = $('view');
for (let id of ids) {
  const line = document.createElementNS(ns, 'path'),
    dot = document.createElementNS(ns, 'circle'),
    b = document.createElement('button');
  dot.setAttribute('r', 4.4);
  $('leaders').append(line, dot);
  $('labels').append(b);
  b.className = 'callout';
  b.textContent = catalog[id].title;
  tags[id] = { line, dot, b };
  b.hidden = true;
  if (catalog[id].anchor) anchors[id] = new V(...catalog[id].anchor);
}
async function begin() {
  const { parts, camera, pick: pickMesh, render } = await makeView(view);
  // Snap callouts to real vertices, even on hollow filters and long curved cables.
  for (const id of meshIds) {
    if (anchors[id]) continue;
    const { boundingBox, attributes } = parts[id].geometry;
    const center = boundingBox.getCenter(new V()),
      p = new V();
    let closest = Infinity;
    anchors[id] = new V();
    for (let i = 0; i < attributes.position.count; i++) {
      p.fromBufferAttribute(attributes.position, i);
      const distance = p.distanceToSquared(center);
      if (distance < closest) {
        closest = distance;
        anchors[id].copy(p);
      }
    }
  }
  let assembly = '',
    driving = false,
    crankMotion,
    overviewProgress = 1;
  const pick = (x, y) => {
    const mesh = pickMesh(x, y);
    return assembly ? mesh : parentOf[mesh];
  };
  const offsets = positions(parts);
  let family = '',
    beforeCasings = 1;
  const dock = $('dock'),
    slider = $('slider'),
    panel = $('panel'),
    app = $('app');
  let progress = 1,
    yaw = initYaw,
    pitch = initPitch,
    zoom = 1,
    panX = 0,
    panY = 0,
    selected = '',
    alone = '',
    mode = '',
    hot = '',
    animation = null,
    direction = -1,
    labels = true,
    previousFocus = null;
  let W,
    H,
    small,
    landscape,
    changed = true,
    moving = false,
    raf = 0,
    slow = null;
  let pointers = new Map(),
    gesture = null,
    hoverPos = null;
  function schedule(fast = false) {
    changed = true;
    if (fast) {
      moving = true;
      clearTimeout(slow);
      slow = setTimeout(() => {
        moving = false;
        schedule();
      }, 170);
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    if (animation && driving) {
      progress = (Math.max(0, now - animation.begin) % animation.ms) / animation.ms;
      schedule(true);
    } else if (animation) {
      const t = clamp((now - animation.begin) / animation.ms, 0, 1);
      progress = animation.from + (animation.to - animation.from) * (t * t * (3 - 2 * t));
      if (t >= 1) stop();
      else schedule(true);
    }
    if (hoverPos) {
      const [x, y] = hoverPos;
      hoverPos = null;
      const h = pick(x / W, y / H) || '';
      if (h !== hot) {
        hot = h;
        changed = true;
      }
      view.classList.toggle('hit', !!hot);
    }
    if (changed) {
      changed = false;
      draw();
    }
  }
  function draw() {
    W = app.clientWidth;
    H = app.clientHeight;
    if (!W || !H) return;
    small = W <= 720 || H <= 520;
    landscape = small && H <= 520 && W > H;
    const viewport = frameModel({
      parts,
      offsets,
      camera,
      anchors,
      dock,
      panel,
      W,
      H,
      small,
      landscape,
      yaw,
      pitch,
      panX,
      panY,
      zoom,
      labels: labels && !driving,
      driving,
      mode,
      family,
      assembly,
      alone,
      selected,
      hot,
      progress,
    });
    const reading = Math.round(progress * slider.max);
    slider.value = reading;
    $('pct').value = reading + (driving ? '°' : ' %');
    slider.style.setProperty('--pct', 100 * progress + '%');
    if (driving) {
      const [outer, inner] = crankMotion
        .pose(progress * Math.PI * 2)
        .map((mm) => mm.toFixed(1).replace('.', ','));
      $('travel').textContent = '1 + 4  ·  ' + outer + ' mm     2 + 3  ·  ' + inner + ' mm';
    }
    $('zoomin').disabled = zoom >= 5;
    $('zoomout').disabled = zoom <= 0.5;
    arrange({
      ...viewport,
      landscape,
      W,
      H,
      labels: labels && !driving,
      alone,
      mode,
      zoom,
      animation,
      progress,
      assembly,
      family,
      tags,
      yaw,
      pitch,
      panX,
      panY,
      hot,
    });
    render(W, H, moving || !!animation || pointers.size > 0);
    $('loading').hidden = true;
  }
  function stop() {
    animation = null;
    if (progress <= 0.00001) direction = 1;
    if (progress >= 0.99999) direction = -1;
    setButton('play', 'play', 'Animation abspielen');
    schedule();
  }
  function animate() {
    if (animation) {
      stop();
      return;
    }
    if (progress <= 0) direction = 1;
    if (progress >= 1) direction = -1;
    if (mode) close();
    const to = direction > 0 ? 1 : 0;
    const cycleMs = 4800;
    animation = driving
      ? { begin: performance.now() - progress * cycleMs, ms: cycleMs }
      : {
          begin: performance.now(),
          from: progress,
          to,
          ms: Math.max(700, Math.abs(to - progress) * 6900),
        };
    setButton('play', 'pause', 'Animation anhalten');
    schedule();
  }
  function fit() {
    zoom = 1;
    panX = panY = 0;
    schedule();
  }
  function reset() {
    stop();
    leaveAssembly();
    close();
    alone = '';
    assembly = '';
    family = '';
    yaw = initYaw;
    pitch = initPitch;
    labels = true;
    progress = 1;
    direction = -1;
    hot = '';
    update();
    fit();
  }
  function update() {
    $('family').hidden = !(family || assembly || driving) || !!alone || !!mode;
    $('familyName').textContent = driving ? 'Kurbeltrieb' : assembly ? assemblies[assembly].title : family;
    $('family').title = assembly ? 'Zur vorherigen Ansicht' : 'Alle Baugruppen einblenden';
    $('return').lastChild.textContent = assembly
      ? 'Zurück zu ' + assemblies[assembly].title
      : family
        ? 'Zurück zu ' + family
        : 'Alle Baugruppen';
    $('wiring').hidden = !!alone;
    $('wiring').setAttribute('aria-pressed', String(assembly === 'harness'));
    $('drive').hidden = !!alone;
    $('drive').setAttribute('aria-pressed', String(driving));
    $('quantity').textContent = driving ? 'Kurbelwinkel' : 'Explosionsgrad';
    $('travel').hidden = !driving;
    dock.setAttribute('aria-label', driving ? 'Kurbeltrieb' : 'Explosionsansicht');
    slider.max = driving ? 360 : 100;
    const fragment = driving
      ? '#kurbeltrieb'
      : assembly
        ? '#' + assembly
        : family === casingView
          ? '#gehaeuse'
          : '';
    if (location.protocol.startsWith('http') && location.hash !== fragment) {
      history.replaceState(null, '', location.pathname + location.search + fragment);
    }
    dock.hidden = !!alone;
    $('return').hidden = !alone;
    $('tag').hidden = !!alone || driving;
    $('tag').setAttribute('aria-pressed', String(labels));
    panel.hidden = !mode;
    panel.classList.toggle('detail', mode === 'detail');
    app.classList.toggle('withPanel', !!mode);
    $('tools').hidden = !!mode && !small;
    schedule();
  }
  function close() {
    mode = '';
    selected = '';
    hot = '';
    update();
    if (previousFocus && document.contains(previousFocus) && !previousFocus.hidden)
      previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  }
  function open(kind, title, content) {
    stop();
    if (!mode) previousFocus = document.activeElement;
    mode = kind;
    hot = '';
    $('heading').textContent = title;
    $('body').innerHTML = content;
    update();
    panel.scrollTop = 0;
    $('close').focus({ preventScroll: true });
  }

  function detail(id) {
    if (!id) {
      close();
      return;
    }
    selected = id;
    open('detail', catalog[id].title, partPanel(id, alone));
    $('solo').onclick = () => {
      if (driving) leaveAssembly();
      alone = alone ? '' : id;
      close();
      fit();
    };
    $('all').onclick = menu;
    if ($('motion')) $('motion').onclick = startDrive;
    if (breakdowns[id]) $('explode').onclick = () => explore(id);
    for (const b of panel.querySelectorAll('[data-component]')) {
      b.onclick = () => {
        explore(id);
        detail(b.dataset.component);
      };
    }
  }
  function menu() {
    selected = '';
    open('list', 'Baugruppen', menuPanel(assembly));
    const search = $('partSearch'),
      results = $('results');
    search.oninput = () => {
      const query = search.value.trim();
      results.hidden = !query;
      $('groups').hidden = !!query;
      results.innerHTML = query ? resultRows(query) : '';
      panel.scrollTop = 0;
    };
    results.onclick = (event) => {
      const button = event.target.closest('[data-result]');
      if (!button) return;
      const id = button.dataset.result,
        parent = groupFor(id);
      if (id === 'engine') return about();
      if (parent) explore(parent);
      else choose('');
      detail(id);
    };
    search.onkeydown = (event) => {
      if (event.key === 'Enter') results.querySelector('button')?.click();
    };
    $('casings').onclick = () => choose(casingView);
    $('showall').onclick = () => choose('');
    $('motion').onclick = startDrive;
    for (const b of panel.querySelectorAll('[data-show]'))
      b.onclick = () => choose(Object.keys(families)[+b.dataset.show]);
    for (const b of panel.querySelectorAll('[data-part]'))
      b.onclick = () => {
        if (assemblies[b.dataset.part]) choose('');
        else {
          alone = '';
          fit();
        }
        detail(b.dataset.part);
      };
    for (const b of panel.querySelectorAll('[data-explode]')) b.onclick = () => explore(b.dataset.explode);
  }
  function leaveAssembly() {
    if (assembly || driving) {
      if (driving) crankMotion.hide();
      driving = false;
      progress = overviewProgress;
      assembly = '';
    }
  }
  function startDrive() {
    stop();
    leaveAssembly();
    overviewProgress = progress;
    crankMotion ??= makeCrankMotion(parts);
    driving = true;
    progress = 45 / 360;
    yaw = 0.38;
    pitch = 0.2;
    alone = '';
    close();
    fit();
  }
  function explore(id) {
    stop();
    if (driving) leaveAssembly();
    if (!assembly) overviewProgress = progress;
    assembly = id;
    alone = '';
    progress = 1;
    direction = -1;
    yaw = initYaw;
    pitch = initPitch;
    labels = true;
    close();
    fit();
  }
  function choose(which) {
    stop();
    leaveAssembly();
    if (family !== which) {
      if (which === casingView) {
        beforeCasings = progress;
        progress = 0;
        labels = true;
      } else if (family === casingView) progress = beforeCasings;
    }
    direction = progress === 0 ? 1 : -1;
    family = which;
    alone = '';
    yaw = initYaw;
    pitch = initPitch;
    close();
    fit();
  }
  $('family').onclick = () => choose(assembly || driving ? family : '');
  $('drive').onclick = () => (driving ? choose(family) : startDrive());
  $('wiring').onclick = () => (assembly === 'harness' ? choose(family) : explore('harness'));
  function about() {
    selected = '';
    open('about', 'BMW B48A20P', aboutPanel);
  }
  function enlarge(f, px = W / 2, py = H / 2) {
    let old = zoom;
    zoom = clamp(zoom * f, 0.5, 5);
    panX = clamp(((panX - px + W / 2) * zoom) / old + px - W / 2, -W * 0.75, W * 0.75);
    panY = clamp(((panY - py + H / 2) * zoom) / old + py - H / 2, -H * 0.75, H * 0.75);
    schedule(true);
  }
  $('close').onclick = close;
  $('list').onclick = menu;
  $('about').onclick = about;
  $('reset').onclick = reset;
  $('play').onclick = animate;
  $('return').onclick = () => {
    alone = '';
    close();
    fit();
  };
  $('fit').onclick = fit;
  $('zoomin').onclick = () => enlarge(1.22);
  $('zoomout').onclick = () => enlarge(1 / 1.22);
  $('tag').onclick = () => {
    labels = !labels;
    update();
  };
  slider.oninput = () => {
    let prev = progress;
    progress = +slider.value / slider.max;
    direction = progress > prev ? 1 : -1;
    stop();
    schedule(true);
  };
  for (let [id, { b }] of Object.entries(tags)) {
    b.onclick = () => detail(id);
    b.onpointerenter = () => {
      hot = id;
      schedule();
    };
    b.onpointerleave = () => {
      hot = '';
      schedule();
    };
  }
  function startGesture() {
    let a = [...pointers.values()];
    if (!a.length) {
      gesture = null;
      return;
    }
    gesture = { x: a[0].x, y: a[0].y, yaw, pitch, panX, panY, drag: a.length > 1, pan: a[0].pan };
    if (a.length >= 2) {
      gesture.cx = (a[0].x + a[1].x) / 2;
      gesture.cy = (a[0].y + a[1].y) / 2;
      gesture.len = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y);
      gesture.zoom = zoom;
    }
  }
  view.oncontextmenu = (e) => e.preventDefault();
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey });
    hot = '';
    hoverPos = null;
    startGesture();
    view.classList.remove('hit');
    view.classList.add('drag');
    schedule();
  };
  view.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse' && !mode && !alone && !animation) {
        hoverPos = [e.clientX, e.clientY];
        if (!raf) raf = requestAnimationFrame(frame);
      }
      return;
    }
    Object.assign(pointers.get(e.pointerId), { x: e.clientX, y: e.clientY });
    let [u, v] = [...pointers.values()],
      g = gesture;
    if (v) {
      let f = Math.hypot(v.x - u.x, v.y - u.y) / Math.max(1, g.len);
      zoom = clamp(g.zoom * f, 0.5, 5);
      panX = clamp(((g.panX + W / 2 - g.cx) * zoom) / g.zoom + (u.x + v.x) / 2 - W / 2, -W * 0.75, W * 0.75);
      panY = clamp(((g.panY + H / 2 - g.cy) * zoom) / g.zoom + (u.y + v.y) / 2 - H / 2, -H * 0.75, H * 0.75);
    } else {
      let dx = u.x - g.x,
        dy = u.y - g.y;
      if (Math.hypot(dx, dy) > 4) g.drag = true;
      if (!g.drag) return;
      if (g.pan) {
        panX = clamp(g.panX + dx, -W * 0.75, W * 0.75);
        panY = clamp(g.panY + dy, -H * 0.75, H * 0.75);
      } else {
        yaw = g.yaw - dx * 0.008;
        pitch = clamp(g.pitch + dy * 0.007, -1.54, 1.54);
      }
    }
    schedule(true);
  };
  function released(e) {
    if (!pointers.has(e.pointerId)) return;
    let click = !gesture.drag && !gesture.pan && e.type === 'pointerup';
    pointers.delete(e.pointerId);
    startGesture();
    if (gesture) gesture.drag = true;
    else view.classList.remove('drag');
    if (click) {
      if (mode && mode !== 'detail') close();
      else {
        let id = pick(e.clientX / W, e.clientY / H);
        if (!id || selected === id) close();
        else detail(id);
      }
    }
    schedule();
  }
  view.onpointerup = view.onpointercancel = view.onlostpointercapture = released;
  view.onpointerleave = () => {
    hot = '';
    hoverPos = null;
    schedule();
  };
  view.onwheel = (e) => {
    e.preventDefault();
    enlarge(Math.exp(-clamp(e.deltaY, -180, 180) * 0.00165), e.clientX, e.clientY);
  };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.type === 'search' && (e.key !== 'Escape' || e.target.value)) return;
    if (e.key === 'Escape') {
      if (mode) close();
      else if (alone) $('return').click();
      else if (animation) stop();
      else if (assembly || family || driving) $('family').click();
      else stop();
      return;
    }
    if (e.target.type === 'range' && e.key.startsWith('Arrow')) return;
    switch (e.key) {
      case 'ArrowRight':
        yaw += 0.12;
        break;
      case 'ArrowLeft':
        yaw -= 0.12;
        break;
      case 'ArrowDown':
        pitch = Math.max(pitch - 0.1, -1.54);
        break;
      case 'ArrowUp':
        pitch = Math.min(pitch + 0.1, 1.54);
        break;
      case '+':
      case '=':
        enlarge(1.18);
        break;
      case '-':
        enlarge(1 / 1.18);
        break;
      case 'r':
      case 'R':
        reset();
        break;
      case ' ':
        if (e.target.tagName === 'BUTTON' || alone) return;
        animate();
        break;
      default:
        return;
    }
    e.preventDefault();
    schedule(true);
  });
  // Stable diagram links such as #harness work in the offline file too.
  function openFragment() {
    const id = location.hash.slice(1);
    if (id === 'kurbeltrieb') startDrive();
    else if (id === 'gehaeuse') choose(casingView);
    else if (Object.hasOwn(breakdowns, id)) explore(id);
    else if (assembly || driving || family) choose('');
  }
  window.addEventListener('hashchange', openFragment);
  openFragment();
  new ResizeObserver(() => schedule()).observe(app);
  document.fonts.ready.then(() => schedule());
  draw();
}
begin().catch((e) => {
  console.error(e);
  $('loading').textContent =
    'Das Modell konnte nicht geladen werden. Bitte öffne es in einem aktuellen Browser.';
});
