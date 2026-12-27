import { Vector3 as V } from 'three';
import {
  catalog,
  partIds,
  hasBreakdown,
  isAssemblyId,
  isPartId,
  families,
  meshIds,
  parentOf,
} from '../catalog/index.ts';
import { casingTravel, casingView } from './casings.ts';
import { makeView } from './renderer.ts';
import { arrange, type Tag } from './labels.ts';
import { clamp, $, setButton } from './ui.ts';
import { initDocument } from './document.ts';
import { partPanel, menuPanel, aboutPanel, resultRows } from './panels.ts';
import { groupFor } from '../catalog/lookup.ts';
import { positions } from './motion.ts';
import { frameModel } from './frame.ts';
import { makeCrankMotion } from './crankMotion.ts';
import { bindCamera } from './camera.ts';
import {
  Navigation,
  initialPose,
  overview,
  title,
  tab,
  parseRoute,
  fragment,
  familyNames,
  type Panel,
  type Route,
} from './navigation.ts';

initDocument();
const anchors: Record<string, V> = {},
  tags: Record<string, Tag> = {};
const ns = 'http://www.w3.org/2000/svg',
  view = $('view');
for (const id of partIds) {
  const part = catalog[id];
  const line = document.createElementNS(ns, 'path'),
    dot = document.createElementNS(ns, 'circle'),
    b = document.createElement('button');
  dot.setAttribute('r', '4');
  $('leaders').append(line, dot);
  $('labels').append(b);
  b.className = 'callout';
  b.textContent = part.title;
  tags[id] = { line, dot, b };
  b.hidden = true;
  if (part.anchor) anchors[id] = new V(...part.anchor);
}

type Playback = { begin: number; ms: number; from: number; to: number };
async function begin() {
  const { parts, camera, pick: pickMesh, render } = await makeView(view);
  // Snap callouts to real vertices, even on hollow filters and long curved cables.
  for (const id of meshIds) {
    if (anchors[id]) continue;
    const { boundingBox, attributes } = parts[id].geometry;
    if (!boundingBox) throw Error('Missing bounds for ' + id);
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
  const nav = new Navigation(),
    pose = initialPose(overview),
    offsets = positions(parts);
  const dock = $('dock'),
    slider = $('slider'),
    panel = $('panel'),
    app = $('app');
  let crankMotion: ReturnType<typeof makeCrankMotion> | undefined;
  let selected = '',
    alone = '',
    hot = '',
    mode: Panel = '';
  let animation: Playback | null = null,
    direction = -1,
    previousFocus: HTMLElement | null = null;
  let changed = true,
    moving = false,
    raf = 0,
    slow: number | undefined;
  let hoverPos: [number, number] | null = null;
  let menuState:
    { route: Route; query: string; scroll: number; expanded: string[]; focus: string } | undefined;
  let soloPose: typeof pose | undefined;
  function pick(x: number, y: number) {
    const id = pickMesh(x, y);
    if (!id) return '';
    return nav.current.kind === 'assembly' ? id : parentOf[id];
  }
  const controls = bindCamera(pose, {
    schedule,
    pick(x, y) {
      if (mode && mode !== 'detail') return close();
      const id = pick(x, y);
      if (!id || selected === id) close();
      else detail(id);
    },
    hover(point) {
      if (!point) {
        hot = '';
        hoverPos = null;
        view.classList.remove('hit');
        schedule();
      } else if (!mode && !alone && !animation) {
        hoverPos = point;
        if (!raf) raf = requestAnimationFrame(frame);
      }
    },
  });
  function schedule(fast = false) {
    changed = true;
    if (fast) {
      moving = true;
      clearTimeout(slow);
      slow = window.setTimeout(() => {
        moving = false;
        schedule();
      }, 170);
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    raf = 0;
    if (animation) {
      const t = clamp((now - animation.begin) / animation.ms, 0, 1);
      if (nav.current.kind === 'kurbeltrieb') {
        pose.progress = (Math.max(0, now - animation.begin) % animation.ms) / animation.ms;
        schedule(true);
      } else {
        pose.progress = animation.from + (animation.to - animation.from) * t * t * (3 - 2 * t);
        if (t >= 1) stop();
        else schedule(true);
      }
    }
    if (hoverPos) {
      const [x, y] = hoverPos;
      hoverPos = null;
      const h = pick(x / view.clientWidth, y / view.clientHeight);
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
    const W = app.clientWidth,
      H = app.clientHeight;
    if (!W || !H) return;
    const small = W <= 720 || H <= 520,
      landscape = small && H <= 520 && W > H;
    const route = nav.current,
      driving = route.kind === 'kurbeltrieb';
    const layout = {
      ...pose,
      W,
      H,
      landscape,
      mode,
      alone,
      hot,
      labels: pose.labels && !driving,
      assembly: route.kind === 'assembly' ? route.id : '',
      family: route.kind === 'group' ? route.name : route.kind === 'gehaeuse' ? casingView : '',
    } as const;
    const viewport = frameModel({
      ...layout,
      small,
      parts,
      offsets,
      camera,
      anchors,
      dock,
      panel,
      driving,
      selected,
    });
    const reading = Math.round(pose.progress * Number(slider.max));
    slider.value = String(reading);
    $('pct').value = reading + (driving ? '°' : ' %');
    slider.setAttribute('aria-valuetext', $('pct').value);
    slider.style.setProperty('--pct', 100 * pose.progress + '%');
    if (driving && crankMotion) {
      const [outer, inner] = crankMotion
        .pose(pose.progress * Math.PI * 2)
        .map((mm) => mm.toFixed(1).replace('.', ','));
      $('travel').textContent = '1 + 4  ·  ' + outer + ' mm     2 + 3  ·  ' + inner + ' mm';
    }
    controls.update();
    arrange({ ...viewport, ...layout, tags, animation: !!animation });
    render(W, H, moving || !!animation || controls.dragging());
    $('loading').hidden = true;
  }
  function stop() {
    animation = null;
    if (pose.progress <= 0.00001) direction = 1;
    if (pose.progress >= 0.99999) direction = -1;
    setButton('play', 'play', 'Animation abspielen');
    schedule();
  }
  function animate() {
    if (animation) return stop();
    if (mode) close();
    const from = pose.progress;
    if (from <= 0) direction = 1;
    if (from >= 1) direction = -1;
    const to = direction > 0 ? 1 : 0,
      driving = nav.current.kind === 'kurbeltrieb';
    const ms = driving ? 4800 : Math.max(700, Math.abs(to - from) * 6900);
    animation = { begin: performance.now() - (driving ? from * ms : 0), ms, from, to };
    setButton('play', 'pause', 'Animation anhalten');
    schedule();
  }
  function seek(t: number) {
    direction = t > pose.progress ? 1 : -1;
    pose.progress = t;
    stop();
    schedule(true);
  }

  function update() {
    const route = nav.current,
      driving = route.kind === 'kurbeltrieb';
    const current = tab(route);
    app.dataset.section = current;
    for (const id of ['overview', 'housing', 'drive', 'wiring'] as const) {
      $(id).setAttribute('aria-pressed', String(id === current));
      if (id === current) $(id).setAttribute('aria-current', 'page');
      else $(id).removeAttribute('aria-current');
    }
    $('family').hidden = route.kind === 'overview' || !!alone || !!mode;
    $('familyName').textContent = title(route);
    $('backLabel').textContent = title(nav.parent);
    $('family').title = 'Zurück zu ' + title(nav.parent);
    $('family').setAttribute('aria-label', $('family').title);
    $('returnLabel').textContent = 'Zurück zu ' + title(route);
    $('quantity').textContent = driving ? 'Kurbelwinkel' : 'Explosionsgrad';
    $('travel').hidden = !driving;
    dock.setAttribute('aria-label', driving ? 'Kurbeltrieb' : 'Explosionsansicht');
    slider.max = driving ? '360' : '100';
    $('start').hidden = $('end').hidden = driving;
    dock.hidden = !!alone;
    $('return').hidden = !alone;
    $('tag').hidden = !!alone || driving;
    $('tag').setAttribute('aria-pressed', String(pose.labels));
    panel.hidden = !mode;
    panel.classList.toggle('detail', mode === 'detail');
    app.classList.toggle('withPanel', !!mode);
    $('tools').hidden = $('cameraWrap').hidden = !!mode;
    $('list').setAttribute('aria-expanded', String(mode === 'list'));
    $('about').setAttribute('aria-expanded', String(mode === 'about'));
    schedule();
  }
  function close(keepSearch = false) {
    if (!keepSearch) menuState = undefined;
    mode = '';
    selected = '';
    hot = '';
    hoverPos = null;
    update();
    if (previousFocus?.isConnected && !previousFocus.hidden) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  }
  function open(kind: Panel, name: string, content: string) {
    stop();
    controls.hide();
    if (!mode && document.activeElement instanceof HTMLElement) previousFocus = document.activeElement;
    mode = kind;
    hot = '';
    hoverPos = null;
    $('heading').textContent = name;
    $('body').innerHTML = content;
    $('backList').hidden = !menuState || kind === 'list';
    $('backList').onclick = () => menu(true);
    update();
    panel.scrollTop = 0;
    $('heading').focus({ preventScroll: true });
  }
  function restoreSolo() {
    if (soloPose) Object.assign(pose, soloPose);
    alone = '';
    soloPose = undefined;
  }
  function leaveSolo() {
    restoreSolo();
    close();
  }
  function navigate(
    route: Route,
    options: { external?: boolean; reset?: boolean; keepSearch?: boolean } = {},
  ) {
    stop();
    controls.cancel();
    controls.hide();
    restoreSolo();
    if (nav.current.kind === 'kurbeltrieb') crankMotion?.hide();
    const from = options.external
      ? parseRoute(typeof history.state?.parent === 'string' ? history.state.parent : '')
      : undefined;
    Object.assign(pose, options.reset ? nav.reset() : nav.visit(route, { ...pose }, from));
    direction = pose.progress === 0 ? 1 : -1;
    if (route.kind === 'kurbeltrieb') crankMotion ??= makeCrankMotion(parts);
    if (!options.external && location.protocol.startsWith('http') && location.hash !== fragment(route)) {
      history.pushState(
        { parent: fragment(nav.parent) },
        '',
        location.pathname + location.search + fragment(route),
      );
    }
    close(!!options.keepSearch);
  }
  function back() {
    navigate(nav.parent);
  }
  function explore(id: string, keepSearch = false) {
    if (hasBreakdown(id)) navigate({ kind: 'assembly', id }, { keepSearch });
  }
  function detail(id: string) {
    if (!isPartId(id)) return;
    selected = id;
    open('detail', catalog[id].title, partPanel(id, alone));
    $('solo').onclick = () => {
      if (alone) return leaveSolo();
      if (nav.current.kind === 'kurbeltrieb') navigate(overview);
      soloPose = { ...pose };
      alone = id;
      pose.progress = 0;
      close();
      controls.fit();
    };
    $('all').onclick = () => menu();
    const motion = panel.querySelector<HTMLButtonElement>('#motion');
    if (motion) motion.onclick = () => navigate({ kind: 'kurbeltrieb' });
    if (hasBreakdown(id)) $('explode').onclick = () => explore(id);
    for (const b of panel.querySelectorAll<HTMLButtonElement>('[data-component]')) {
      b.onclick = () => {
        explore(id, true);
        detail(b.dataset.component!);
      };
    }
  }
  function about() {
    if (mode !== 'list') menuState = undefined;
    selected = '';
    open('about', 'BMW B48A20P', aboutPanel);
  }
  function menu(restore = false, focusSearch = false) {
    const previous = restore ? menuState : undefined;
    if (previous && fragment(previous.route) !== fragment(nav.current)) navigate(previous.route);
    const route = nav.current;
    const assembly = route.kind === 'assembly' ? route.id : '';
    menuState = undefined;
    selected = '';
    open('list', 'Baugruppen', menuPanel(assembly));
    const search = $('partSearch'),
      results = $('results');
    const sections = Array.from(panel.querySelectorAll('details'));
    function filter() {
      const query = search.value.trim();
      results.hidden = !query;
      $('groups').hidden = !!query;
      results.innerHTML = query ? resultRows(query) : '';
      panel.scrollTop = 0;
    }
    search.oninput = filter;
    search.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        const first = results.querySelector('button');
        if (e.key === 'Enter') first?.click();
        else first?.focus();
      }
    };
    const remember = (button: HTMLButtonElement) => {
      menuState = {
        route,
        query: search.value,
        scroll: panel.scrollTop,
        expanded: sections.filter((s) => s.open).map((s) => s.id),
        focus: button.dataset.result || button.dataset.part || '',
      };
    };
    function showPart(id: string, button: HTMLButtonElement) {
      remember(button);
      if (id === 'engine') return about();
      if (!isPartId(id)) return;
      const parent = groupFor(id);
      if (parent && hasBreakdown(parent)) explore(parent, true);
      else if (isAssemblyId(id)) {
        const shown =
          route.kind === 'overview' ||
          (route.kind === 'gehaeuse' && Object.hasOwn(casingTravel, id)) ||
          (route.kind === 'group' && families[route.name].some((member) => member === id));
        if (!shown || alone) navigate(overview, { keepSearch: true });
      }
      detail(id);
    }
    results.onclick = (e) => {
      const b = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('[data-result]') : null;
      if (b?.dataset.result) showPart(b.dataset.result, b);
    };
    results.onkeydown = (e) => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const rows = Array.from(results.querySelectorAll('button'));
      const idx = rows.findIndex((b) => b === document.activeElement);
      if (e.key === 'ArrowUp' && idx <= 0) search.focus();
      else rows[idx + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
    };
    $('casings').onclick = () => navigate({ kind: 'gehaeuse' });
    $('showall').onclick = () => navigate(overview);
    $('motion').onclick = () => navigate({ kind: 'kurbeltrieb' });
    for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-show]'))
      button.onclick = () => navigate({ kind: 'group', name: familyNames[Number(button.dataset.show)] });
    for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-part]'))
      button.onclick = () => showPart(button.dataset.part!, button);
    for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-explode]'))
      button.onclick = () => explore(button.dataset.explode!);
    if (previous) {
      search.value = previous.query;
      for (const section of sections) section.open = previous.expanded.includes(section.id);
      filter();
      const targets = panel.querySelectorAll<HTMLButtonElement>('[data-result],[data-part]');
      const target = Array.from(targets).find((b) => (b.dataset.result || b.dataset.part) === previous.focus);
      (target ?? search).focus({ preventScroll: true });
      panel.scrollTop = previous.scroll;
    } else if (focusSearch || matchMedia('(pointer:fine)').matches) search.focus();
  }
  $('family').onclick = back;
  $('overview').onclick = () => navigate(overview);
  $('home').onclick = $('reset').onclick = () => navigate(overview, { reset: true });
  $('housing').onclick = () => navigate({ kind: 'gehaeuse' });
  $('drive').onclick = () =>
    nav.current.kind === 'kurbeltrieb' ? back() : navigate({ kind: 'kurbeltrieb' });
  $('wiring').onclick = () => (tab(nav.current) === 'wiring' ? back() : explore('harness'));
  $('close').onclick = () => close();
  $('list').onclick = () => (mode === 'list' ? close() : menu());
  $('about').onclick = () => (mode === 'about' ? close() : about());
  $('play').onclick = animate;
  $('return').onclick = leaveSolo;
  $('tag').onclick = () => {
    pose.labels = !pose.labels;
    update();
  };
  $('start').onclick = () => seek(0);
  $('end').onclick = () => seek(1);
  slider.oninput = () => seek(slider.valueAsNumber / Number(slider.max));
  for (const [id, { b }] of Object.entries(tags)) {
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
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const input = e.target instanceof HTMLInputElement ? e.target : null;
    if (input?.type === 'search' && (e.key !== 'Escape' || input.value)) return;
    if (input?.type === 'range' && e.key.startsWith('Arrow')) return;
    if (e.key === '/') menu(false, true);
    else if (!mode && controls.keydown(e.key)) {
      /* handled by the camera */
    } else if (e.key === 'Escape') {
      if (mode) close();
      else if (alone) leaveSolo();
      else if (animation) stop();
      else if (nav.current.kind !== 'overview') back();
    } else if (mode) return;
    else if (e.key.toLowerCase() === 'r') navigate(overview, { reset: true });
    else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement) && !alone && !input) animate();
    else return;
    e.preventDefault();
  });
  const openFragment = () => navigate(parseRoute(location.hash), { external: true });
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
