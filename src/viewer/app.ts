import { isVehicle } from '../catalog/vehicleAssemblies.ts';
import {
  families,
  catalog,
  hasBreakdown,
  isAssemblyId,
  isPartId,
  meshIds,
  parentOf,
} from '../catalog/index.ts';
import { casingView } from './casings.ts';
import { makeView } from './renderer.ts';
import { labels, labelControls, hint } from './labels.ts';
import { nearby, type Surface } from './surface.ts';
import { tree, groupControls } from './groupPanel.ts';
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
  individualLabels,
  overview,
  title,
  tab,
  parseRoute,
  linkedPart,
  fragment,
  familyNames,
  type Panel,
  type Route,
} from './navigation.ts';

initDocument();
const view = $('view');

type Playback = { begin: number; ms: number; from: number; to: number };
async function begin() {
  const { parts, camera, pick: pickMesh, render, surface } = await makeView(view);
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
  let treeState: { scroll: number; open: boolean[]; focus: string } | undefined;
  let menuState:
    { route: Route; query: string; scroll: number; expanded: string[]; focus: string } | undefined;
  let soloPose: typeof pose | undefined;
  let map: Surface | undefined;
  let repaint = false;
  const labelMenu = labelControls(pose, update);
  const tags = labels(detail, setHot);
  function setHot(id: string) {
    if (!id) $('hint').hidden = true;
    if (hot === id) return;
    hot = id;
    view.classList.toggle('hit', !!hot);
    repaint = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function precise() {
    return nav.current.kind === 'assembly' || nav.current.kind === 'kurbeltrieb' || individualLabels(pose);
  }
  function pick(x: number, y: number, tap = false) {
    const raw = map
      ? nearby(
          map,
          x,
          y,
          view.clientWidth,
          view.clientHeight,
          tap && matchMedia('(pointer:coarse)').matches ? 8 : 2,
        )
      : '';
    const id = raw || (!map || tap ? pickMesh(x, y) : '');
    return id && isPartId(id) ? id : '';
  }
  const controls = bindCamera(pose, {
    schedule,
    pick(x, y) {
      if (mode && mode !== 'detail') return close();
      const mesh = pick(x, y, true);
      const id = mesh && (alone || (precise() ? mesh : parentOf[mesh]));
      if (!id || selected === id) close();
      else detail(id);
    },
    hover(point) {
      hoverPos = !mode && !alone && !animation && !moving ? point : null;
      if (!hoverPos) setHot('');
      else if (!raf) raf = requestAnimationFrame(frame);
    },
  });
  function schedule(fast = false) {
    changed = true;
    map = undefined;
    if (fast) {
      hoverPos = null;
      setHot('');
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
      const id = pick(x / view.clientWidth, y / view.clientHeight);
      setHot(id);
      if (id && pose.labels) hint(id, x, y);
    }
    if (changed) {
      changed = false;
      draw();
    } else if (repaint) paint();
  }
  // Hover changes only the shading, so we can reuse the last surface map.
  function paint() {
    for (const id of meshIds) {
      const matches = (target: string) => id === target || parentOf[id] === target;
      parts[id].material.uniforms.emph.value = alone
        ? 0
        : selected
          ? matches(selected)
            ? 0.66
            : -0.45
          : matches(hot)
            ? 0.51
            : 0;
    }
    tags.highlight(hot);
    render(app.clientWidth, app.clientHeight, moving || !!animation || controls.dragging());
    repaint = false;
  }
  function draw() {
    const W = app.clientWidth,
      H = app.clientHeight;
    if (!W || !H) return;
    const small = W <= 720 || H <= 520,
      landscape = small && H <= 520 && W > H;
    const route = nav.current,
      driving = route.kind === 'kurbeltrieb' && !alone;
    const layout = {
      ...pose,
      W,
      H,
      landscape,
      mode,
      alone,
      labels: pose.labels,
      assembly: route.kind === 'assembly' ? route.id : '',
      family: route.kind === 'group' ? route.name : route.kind === 'gehaeuse' ? casingView : '',
    } as const;
    const viewport = frameModel({
      ...layout,
      small,
      parts,
      offsets,
      camera,
      groups: nav.groups,
      selected,
      dock,
      panel,
      driving,
    });
    $('context').setAttribute('aria-pressed', String(nav.groups.casingOpacity(pose.progress) > 0));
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
    paint();
    if (!mode && !alone && !animation && !moving && pose.labels) {
      map = surface();
      tags.arrange(
        map,
        viewport,
        W,
        H,
        precise(),
        route.kind === 'overview' || route.kind === 'fahrzeug',
        pose.labelMode === 'compact',
        route.kind === 'fahrzeug',
      );
      tags.highlight(hot);
    } else tags.clear();
    $('loading').hidden = true;
  }
  function stop() {
    animation = null;
    clearTimeout(slow);
    moving = false;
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
  function seek(t: number, dragging = false) {
    direction = t > pose.progress ? 1 : -1;
    pose.progress = t;
    stop();
    if (dragging) schedule(true);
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
    $('family').hidden = nav.groups.isEngine || !!alone || !!mode;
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
    $('labelTools').hidden = !!alone;
    labelMenu.sync();
    if (mode || alone || !pose.labels) {
      labelMenu.close();
      setHot('');
    }
    $('scopeBar').hidden = !!mode || !!alone;
    $('pieces').hidden = $('colors').hidden = driving;
    $('pieces').setAttribute('aria-expanded', String(mode === 'tree'));
    groupControls(nav.groups, changeFilter);
    panel.hidden = !mode;
    panel.classList.toggle('detail', mode === 'detail' || mode === 'tree');
    app.classList.toggle('withPanel', !!mode);
    $('tools').hidden = $('cameraWrap').hidden = !!mode;
    $('list').setAttribute('aria-expanded', String(mode === 'list'));
    $('about').setAttribute('aria-expanded', String(mode === 'about'));
    schedule();
  }
  function changeFilter(index: number) {
    if (nav.groups.isEngine) {
      const target: Route =
        index === 1 ? { kind: 'fahrzeug' } : index === 0 ? { kind: 'innenleben' } : overview;
      if (nav.current.kind !== target.kind) navigate(target);
      return;
    }
    if (nav.groups.filter === index) return;
    stop();
    controls.cancel();
    nav.groups.choose(index);
    controls.fit();
    update();
  }
  function showTree(restore = false) {
    selected = '';
    const groups = nav.groups;
    const previous = restore ? treeState : undefined;
    menuState = undefined;
    treeState = undefined;
    const content = tree(
      groups,
      navigate,
      (id) => {
        treeState = {
          scroll: panel.scrollTop,
          focus: id,
          open: Array.from(panel.querySelectorAll('details')).map((el) => el.open),
        };
        detail(id);
      },
      update,
    );
    open('tree', 'Gruppen & Teile', content.html);
    content.bind();
    if (previous) {
      panel.querySelectorAll('details').forEach((el, i) => (el.open = previous.open[i]));
      panel
        .querySelector<HTMLButtonElement>('[data-mesh="' + previous.focus + '"]')
        ?.focus({ preventScroll: true });
      panel.scrollTop = previous.scroll;
    }
  }
  function close(keepSearch = false) {
    treeState = undefined;
    if (!keepSearch) menuState = undefined;
    mode = '';
    selected = '';
    setHot('');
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
    setHot('');
    hoverPos = null;
    $('heading').textContent = name;
    $('body').innerHTML = content;
    $('backList').hidden = (!menuState && !treeState) || kind === 'list' || kind === 'tree';
    $('backList').onclick = () => (treeState ? showTree(true) : menu(true));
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
    labelMenu.close();
    restoreSolo();
    if (nav.current.kind === 'kurbeltrieb') crankMotion?.hide();
    const from = options.external
      ? parseRoute(typeof history.state?.parent === 'string' ? history.state.parent : '')
      : undefined;
    Object.assign(
      pose,
      options.reset ? nav.reset() : nav.visit(route, { ...pose }, from, innerWidth < innerHeight),
    );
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
    const groups = nav.groups;
    if (!alone) {
      const filter = groups.filter;
      groups.reveal(id);
      if (groups.filter !== filter) controls.fit();
    }
    const parent = parentOf[id];
    const canHide = !alone && nav.current.kind !== 'kurbeltrieb' && groups.canHide(groups.matches(id));
    const showParent =
      !alone &&
      parent &&
      hasBreakdown(parent) &&
      (nav.current.kind !== 'assembly' || nav.current.id !== parent);
    selected = id;
    open('detail', catalog[id].title, partPanel(id, alone, canHide, !!showParent));
    if (canHide)
      $('hidePart').onclick = () => {
        groups.hide(groups.matches(id));
        close();
      };
    if (showParent) $('parentView').onclick = () => explore(parent);
    $('solo').onclick = () => {
      if (alone) return leaveSolo();
      if (nav.current.kind === 'kurbeltrieb') crankMotion?.hide();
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
    treeState = undefined;
    if (mode !== 'list') menuState = undefined;
    selected = '';
    open('about', 'BMW B48A20P', aboutPanel);
  }
  function menu(restore = false, focusSearch = false) {
    treeState = undefined;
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
          route.kind !== 'assembly' &&
          route.kind !== 'kurbeltrieb' &&
          nav.groups.all.some((mesh) => parentOf[mesh] === id);
        if (!shown || alone) {
          const target: Route = isVehicle(id)
            ? { kind: 'group', name: familyNames.find((name) => families[name].some((root) => root === id))! }
            : families.Fahrzeugkühlung.some((root) => root === id)
              ? { kind: 'group', name: 'Fahrzeugkühlung' }
              : overview;
          navigate(target, { keepSearch: true });
        }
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
    $('vehicle').onclick = () => navigate({ kind: 'fahrzeug' });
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
  $('pieces').onclick = () => showTree();
  $('colors').onclick = () => {
    nav.groups.colored = !nav.groups.colored;
    update();
  };
  $('context').onclick = () => {
    const groups = nav.groups;
    const show = !groups.casingOpacity(pose.progress);
    groups.showCasing = show;
    if (show) {
      seek(0);
      controls.fit();
    }
    update();
  };
  $('restore').onclick = () => {
    nav.groups.removed.clear();
    update();
  };
  $('start').onclick = () => seek(0);
  $('end').onclick = () => seek(1);
  slider.oninput = () => seek(slider.valueAsNumber / Number(slider.max), true);
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const input = e.target instanceof HTMLInputElement ? e.target : null;
    if (input?.type === 'search' && (e.key !== 'Escape' || input.value)) return;
    if (input?.type === 'range' && e.key.startsWith('Arrow')) return;
    if (e.key === '/') menu(false, true);
    else if (!mode && !alone && labelMenu.keydown(e.key)) {
      /* handled by label controls */
    } else if (!mode && controls.keydown(e.key)) {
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
  const openFragment = () => {
    navigate(parseRoute(location.hash), { external: true });
    const part = linkedPart(location.hash);
    if (part) detail(part);
    else if (location.hash === '#teil-engine') about();
  };
  window.addEventListener('hashchange', openFragment);
  openFragment();
  const resize = new ResizeObserver(() => schedule());
  resize.observe(app);
  resize.observe(panel);
  document.fonts.ready.then(() => schedule());
  draw();
}
begin().catch((e) => {
  console.error(e);
  $('loading').textContent =
    'Das Modell konnte nicht geladen werden. Bitte öffne es in einem aktuellen Browser.';
});
