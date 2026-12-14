/* Engine core for motion explainers (GSAP).
 * Every animated scene gets one paused GSAP timeline with labels s0..sN. Every click (or scroll stop) is one build step,
 * and moving forward or back tweens the timeline to that step's label, so every build reverses cleanly.
 * The core knows nothing about how scenes are laid out or navigated: a host (engine/deck.js for Reveal decks) tells it
 * which scene is current and which step to show (engine/guide.js, for scrolling guides, scrubs time from the scroll
 * position). Scenes talk to the host only through the API below, so one scene file runs in every format.
 * engine/README.md lists the whole API.
 *
 * Rules the core keeps:
 *  - a click is never ignored: a running build finishes fast, then the next one plays;
 *  - entering a scene replays it from a clean start, however often you page back and forth;
 *  - entering a scene from the one after it shows its finished state, not a replay.
 */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const params = new URLSearchParams(location.search);
  const PRINT = /print-pdf/i.test(location.search) || params.has('print');
  // Auto-advance is off for screenshots and test robots; ?auto turns it back on, ?noauto turns it off.
  const NOAUTO = params.has('noauto') || (navigator.webdriver && !params.has('auto'));
  if (params.get('theme') === 'dark') document.documentElement.dataset.theme = 'dark';

  const svgEl = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  /* A shape's length and points, for data-draw and for scenes (DECK.strokeLength, DECK.pointAt). Some Chrome
     versions refuse to measure a shape that isn't rendered (on a slide the host is hiding); then a bare copy is
     measured in a hidden but rendered SVG. The answers are the same. */
  function measured(el, fn, fallback) {
    try { return fn(el); } catch (e) { /* not rendered here: measure a copy */ }
    const box = svgEl('svg', { width: 0, height: 0, style: 'position:absolute;visibility:hidden' }, document.body);
    try { return fn(box.appendChild(el.cloneNode(false))); } catch (e) { return fallback; } finally { box.remove(); }
  }
  const strokeLength = (el) => (el.getTotalLength ? measured(el, (x) => x.getTotalLength(), 1000) : 1000);
  const pointAt = (el, len) => measured(el, (x) => x.getPointAtLength(len), { x: 0, y: 0 });
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---------- Custom scenes register via DECK.anim(name, fn) ---------- */
  const ANIMS = {};

  /* ---------- Declarative builds ----------
   * Any element may carry one of:
   *   data-step="k"  fade/slide in      data-pop="k"   scale in
   *   data-draw="k"  stroke draws on    data-grow="k"  bar grows up (data-grow-x: grows right)
   *   data-count="k" number counts up to its text (data-from, data-decimals)
   *   data-dim="k"   fades back to 25%
   *   data-wipe="k"  wipes open left to right    data-type="k"  types its text on
   * Optional data-delay (s) and data-dur (s). Step 0 plays on arrival.
   * Ambient motion (runs from arrival until you leave the scene): data-loop="pulse|float|spin|drift|blink|flow",
   * optional data-loop-dur (s) and data-loop-delay (s). Loops move transforms (blink: opacity, flow: dash offset), so
   * put a loop on an inner element when the outer one also has a build.
   * A scene may set data-min="1.5,1,2" = the minimum length in seconds of steps 0, 1, 2 (room for custom scene tweens),
   * data-auto="s" = play its next build by itself s seconds after the current one finishes (see auto-advance below),
   * and data-noclick = a mouse click doesn't advance (for scenes with their own pointer use; keys still do).
   */
  const GEN = '[data-step],[data-pop],[data-draw],[data-grow],[data-count],[data-dim],[data-wipe],[data-type]';
  const KEYS = ['step', 'pop', 'draw', 'grow', 'count', 'dim', 'wipe', 'type'];

  const stepOf = (el) => {
    for (const k of KEYS) if (el.dataset[k] !== undefined) return [k, +el.dataset[k]];
    return null;
  };

  const durOf = (el, kind) => {
    if (el.dataset.dur) return +el.dataset.dur;
    if (kind === 'draw') return 0.8;
    if (kind === 'count') return 1.0;
    if (kind === 'type') return Math.min(1.4, 0.15 + el.textContent.length * 0.035);
    if (kind === 'wipe') return 0.4;
    return 0.5;
  };

  // Timeline whose labels are derived from the declared builds (no hand-written timeline needed).
  function auto(sec, extraSteps = 0) {
    const need = [];
    sec.querySelectorAll(GEN).forEach((el) => {
      const [kind, k] = stepOf(el);
      need[k] = Math.max(need[k] || 0, +(el.dataset.delay || 0) + durOf(el, kind));
    });
    (sec.dataset.min || '').split(',').forEach((v, k) => {
      if (v.trim()) need[k] = Math.max(need[k] || 0, +v);
    });
    const N = Math.max(need.length - 1, extraSteps, 0);
    const tl = gsap.timeline({ paused: true });
    let t = need[0] ? need[0] : 0.01;
    tl.addLabel('start', 0);
    tl.addLabel('s0', t);
    for (let k = 1; k <= N; k++) {
      t += Math.max(need[k] || 0, 0.3);
      tl.addLabel('s' + k, t);
    }
    tl.set({}, {}, t); // make the timeline reach its last label
    return { tl, steps: N };
  }

  function declarative(sec, tl) {
    const L = tl.labels;
    sec.querySelectorAll(GEN).forEach((el) => {
      const [kind, k] = stepOf(el);
      const begin = k === 0 ? 0 : L['s' + (k - 1)];
      const end = L['s' + k];
      if (begin === undefined || end === undefined) {
        console.warn('build step out of range', k, el);
        return;
      }
      const d = +(el.dataset.delay || 0);
      const dur = Math.max(0.01, Math.min(durOf(el, kind), end - begin - d));
      const at = begin + d;
      if (kind === 'step') {
        tl.from(el, { autoAlpha: 0, y: 14, duration: dur, ease: 'power2.out' }, at);
      } else if (kind === 'pop') {
        tl.from(el, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%', duration: dur, ease: 'back.out(1.7)' }, at);
      } else if (kind === 'dim') {
        tl.to(el, { opacity: 0.25, duration: dur }, at);
      } else if (kind === 'grow') {
        const x = el.hasAttribute('data-grow-x');
        tl.from(el, { [x ? 'scaleX' : 'scaleY']: 0, transformOrigin: x ? '0% 50%' : '50% 100%', duration: dur, ease: 'power2.out' }, at);
      } else if (kind === 'draw') {
        const len = strokeLength(el);
        el.style.strokeDasharray = `${len} ${len}`;
        tl.fromTo(el, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: dur, ease: 'power1.inOut' }, at);
        /* Visible just after the draw starts: at `at` itself (where the timeline rests before this step's press) the
           dash has zero length, and a round line cap would still paint a dot at the line's end. */
        tl.set(el, { autoAlpha: 1 }, at + 0.001);
        gsap.set(el, { autoAlpha: 0 });
      } else if (kind === 'wipe') { // panels and takeaways wipe open left to right
        tl.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: dur, ease: 'power2.out', immediateRender: false }, at);
        tl.set(el, { autoAlpha: 1 }, at);
        gsap.set(el, { autoAlpha: 0 });
      } else if (kind === 'type') { // the last text node types on
        const node = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
        if (!node) return;
        const full = node.textContent, o = { n: 0 };
        const put = () => { node.textContent = full.slice(0, Math.round(o.n)); };
        // just after the label, so a build due next click never shows early (empty)
        tl.set(el, { autoAlpha: 1 }, at + 0.002);
        gsap.set(el, { autoAlpha: 0 });
        tl.fromTo(o, { n: 0 }, { n: full.length, duration: dur, ease: 'none', onUpdate: put, immediateRender: false }, at);
      } else if (kind === 'count') {
        const to = parseFloat(el.dataset.to ?? el.textContent);
        const from = parseFloat(el.dataset.from || 0), dec = +(el.dataset.decimals || 0), sfx = el.dataset.suffix || '';
        const o = { v: from };
        const fmt = () => {
          const v = el.hasAttribute('data-sep')
            ? (+o.v.toFixed(dec)).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec })
            : o.v.toFixed(dec);
          el.textContent = v + sfx;
        };
        if (k > 0) tl.from(el, { autoAlpha: 0, duration: 0.2 }, at);
        fmt();
        tl.to(o, { v: to, duration: dur, ease: 'power1.out', onUpdate: fmt }, at);
      }
    });
  }

  /* ---------- Ambient loops ---------- */
  const LOOPS = {
    pulse: (el, d) => gsap.to(el, { scale: 1.08, transformOrigin: '50% 50%', duration: d || 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
    float: (el, d) => gsap.to(el, { y: -10, duration: d || 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
    drift: (el, d) => gsap.to(el, { x: 14, duration: d || 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
    spin: (el, d) => gsap.to(el, { rotation: 360, transformOrigin: '50% 50%', duration: d || 12, repeat: -1, ease: 'none' }),
    blink: (el, d) => gsap.to(el, { opacity: 0.35, duration: d || 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
    flow: (el, d) => gsap.fromTo(el, { strokeDashoffset: 0 }, { strokeDashoffset: -40, duration: d || 1, repeat: -1, ease: 'none' }),
  };

  function loops(sec, built) {
    const els = sec.querySelectorAll('[data-loop]');
    if (!els.length) return;
    const amb = built.ambient || gsap.timeline({ paused: true });
    els.forEach((el) => {
      const make = LOOPS[el.dataset.loop];
      if (!make) {
        console.warn('unknown data-loop', el.dataset.loop, el);
        return;
      }
      const tw = make(el, +el.dataset.loopDur || 0);
      tw.pause();
      amb.add(tw.play(), +(el.dataset.loopDelay || 0));
    });
    built.ambient = amb;
  }

  // Window of build step k inside a timeline made by auto(): { t: when it starts, d: how long it has }.
  function at(tl, k) {
    const L = tl.labels, t = k === 0 ? 0 : L['s' + (k - 1)];
    return { t, d: L['s' + k] - t };
  }

  /* ---------- The host ----------
   * A host calls DECK.useHost({ sceneSelector, current, next, scale }) before DECK.core.prepare():
   *   sceneSelector  CSS selector matching every scene element
   *   current()      the scene element now on screen (or null)
   *   next()         advance one step, as a click would
   *   scale()        stage pixels per screen pixel (for drags); optional, default 1
   * and then reports navigation with DECK.core.enter(scene, k, back), DECK.core.step(scene, k) and DECK.core.leave(scene).
   */
  let HOST = null;
  const STATE = new Map();
  const ENTER = new Map(), LEAVE = new Map();
  const call = (map, sec) => (map.get(sec) || []).forEach((fn) => {
    try { fn(sec); } catch (e) { console.error(e); }
  });
  const inScene = (el) => HOST && el.closest(HOST.sceneSelector);

  function prepare() {
    document.querySelectorAll(HOST.sceneSelector).forEach((sec) => {
      const name = sec.dataset.anim || (sec.querySelector(GEN + ',[data-loop]') ? 'auto' : null);
      if (!name) return;
      if (name !== 'auto' && !ANIMS[name]) {
        console.error('unknown animation', name);
        return;
      }
      const built = name === 'auto' ? auto(sec) : ANIMS[name](sec);
      declarative(sec, built.tl);
      loops(sec, built);
      built.k = 0;
      built.t0 = 0;
      STATE.set(sec, built);
    });
    return STATE;
  }

  /* ---------- Shared stage state ----------
   * Scenes may tween elements that live outside any scene (a persistent stage). Each scene's timeline only knows its own
   * tweens, so after free navigation the stage could hold another scene's leftovers. At start-up we run every timeline in
   * scene order and snapshot the shared targets at each scene's start; entering a scene restores that snapshot first,
   * so a scene always replays from exactly the state it was designed to start from, however often it is re-entered.
   */
  const CTRL = new Set(['duration', 'ease', 'delay', 'stagger', 'immediateRender', 'onUpdate', 'onComplete', 'onStart', 'svgOrigin',
    'transformOrigin', 'overwrite', 'repeat', 'yoyo', 'repeatDelay', 'lazy', 'id', 'paused', 'callbackScope', 'startAt',
    'runBackwards', 'data', 'inherit', 'keyframes', 'yoyoEase', 'smoothOrigin']);
  const SHARED = new Map(); // element -> Set(prop)

  function collectShared() {
    const add = (tw) => {
      if (!tw.targets) return;
      const keys = Object.keys(tw.vars || {}).filter((k) => !CTRL.has(k));
      tw.targets().forEach((el) => {
        // shared = elements outside the scenes, or plain state objects marked __stage (canvas scenes)
        if (el instanceof Element ? inScene(el) : !(el && el.__stage)) return;
        const s = SHARED.get(el) || new Set();
        SHARED.set(el, s);
        keys.forEach((k) => {
          if (k === 'attr') Object.keys(tw.vars.attr).forEach((a) => s.add('attr:' + a));
          else if (k === 'autoAlpha') { s.add('opacity'); s.add('visibility'); }
          else if (k === 'scale') { s.add('scaleX'); s.add('scaleY'); }
          else s.add(k);
        });
      });
    };
    STATE.forEach((b) => {
      b.tl.getChildren(true, true, false).forEach(add);
      if (b.ambient) b.ambient.getChildren(true, true, false).forEach(add);
    });
  }

  function capture() {
    const snap = [];
    SHARED.forEach((props, el) => {
      const v = {}, attr = {};
      props.forEach((p) => {
        if (p.startsWith('attr:')) {
          const a = p.slice(5), x = el.getAttribute(a);
          if (x !== null) attr[a] = x;
        } else if (!(el instanceof Element)) v[p] = el[p];
        else if (p.startsWith('--')) v[p] = el.style.getPropertyValue(p) || getComputedStyle(el).getPropertyValue(p).trim();
        else v[p] = gsap.getProperty(el, p);
      });
      if (Object.keys(attr).length) v.attr = attr;
      snap.push([el, v]);
    });
    return snap;
  }

  function restore(snap) {
    if (!snap) return;
    snap.forEach(([el, v]) => (el instanceof Element ? gsap.set(el, v) : Object.assign(el, v)));
    if (window.DECK.onRestore) window.DECK.onRestore();
  }

  function snapshotAll() {
    collectShared();
    if (!SHARED.size) return;
    let snap = capture();
    // a scene's start = the previous scene's end, overlaid with its own timeline's from-values
    STATE.forEach((b) => {
      restore(snap);
      b.tl.progress(1);
      b.tl.progress(0);
      b.start = capture();
      b.tl.progress(1);
      snap = capture();
    });
    [...STATE.values()].reverse().forEach((b) => b.tl.progress(0));
  }

  /* ---------- Navigation: never ignore input ----------
   * Forward while a build is still playing: finish it in 0.25 s, then play the new build at its own pace.
   * Backward: rewind quickly (at most 0.5 s). Entering a scene: restore its start state, then play its intro
   * (forward) or show the state of the step it is entered at (backward, from the scene after it).
   */
  function go(b, fn) {
    if (b.tw) b.tw.kill();
    b.tw = fn();
  }
  const timeTo = (tl, t, dur, ease = 'none') =>
    gsap.to(tl, { time: t, duration: Math.max(0.001, dur), ease, immediateRender: false, overwrite: false });

  function leave(sec) {
    const b = STATE.get(sec);
    if (b) {
      if (b.ambient) b.ambient.pause();
      if (b.tw) { b.tw.kill(); b.tw = null; }
    }
    call(LEAVE, sec);
  }

  // back = the scene is entered from the one after it: show step k finished, don't replay its arrival.
  function enter(sec, k, back) {
    const b = STATE.get(sec);
    if (b) {
      const L = b.tl.labels;
      if (b.tw) { b.tw.kill(); b.tw = null; }
      b.tl.pause(0);
      restore(b.start);
      b.k = k;
      b.t0 = performance.now();
      b.autoOn = !back;
      b.restSince = null;
      // seek(t, false) runs onUpdate, so typed text and counters show their state when a scene is entered at a later build
      if (k === 0 && !back) go(b, () => timeTo(b.tl, L.s0, L.s0));
      else { b.tl.seek(L['s' + k], false); b.tw = null; }
      if (b.ambient) b.ambient.restart(true);
    }
    call(ENTER, sec);
  }

  function step(sec, k) {
    const b = STATE.get(sec);
    if (!b) return;
    const L = b.tl.labels, cur = b.tl.time(), tgt = L['s' + k];
    if (k < b.k) b.autoOn = false; // the presenter stepped back: stop following on by itself
    b.k = k;
    b.restSince = null;
    if (tgt >= cur) {
      const prev = k > 0 ? L['s' + (k - 1)] : 0;
      if (cur < prev - 0.01) go(b, () => gsap.timeline().add(timeTo(b.tl, prev, 0.25, 'power1.out')).add(timeTo(b.tl, tgt, tgt - prev)));
      else go(b, () => timeTo(b.tl, tgt, tgt - cur));
    } else go(b, () => timeTo(b.tl, tgt, Math.min(0.5, cur - tgt), 'power1.out'));
  }

  // Scrub: put a scene's timeline at time t, for hosts that drive time from something continuous (scroll position).
  // dur > 0 eases there over dur seconds, so a fast scroll doesn't jump; k is the build step the host now counts as
  // reached. Like step(), a new call takes over from the one still running.
  function seek(sec, t, dur = 0, k) {
    const b = STATE.get(sec);
    if (!b) return;
    if (k !== undefined) b.k = k;
    b.restSince = null;
    if (dur > 0 && Math.abs(b.tl.time() - t) > 0.0005) go(b, () => timeTo(b.tl, t, dur, 'power2.out'));
    else { if (b.tw) { b.tw.kill(); b.tw = null; } b.tl.seek(t, false); }
  }

  function printAll() {
    STATE.forEach((b) => b.tl.progress(1));
    if (window.DECK.onPrint) window.DECK.onPrint();
  }

  /* ---------- Auto-advance ----------
   * A scene with data-auto="s" plays its next build by itself s seconds (default 0) after the current one has finished,
   * up to its last build. It stops after the presenter steps back in that scene, and starts again when the scene is
   * entered. It never runs in print, and is off under test robots unless the address has ?auto.
   */
  function autoTick() {
    if (NOAUTO || PRINT || !HOST) return;
    const sec = HOST.current(), b = sec && STATE.get(sec);
    if (!b || !sec.hasAttribute('data-auto') || !b.autoOn || b.k >= b.steps) return;
    const atRest = !(b.tw && b.tw.isActive()) && Math.abs(b.tl.time() - b.tl.labels['s' + b.k]) < 0.05;
    if (!atRest) { b.restSince = null; return; }
    const now = performance.now();
    if (b.restSince === null) b.restSince = now;
    if (now - b.restSince >= (+sec.dataset.auto || 0) * 1000) { b.restSince = null; HOST.next(); }
  }

  /* ---------- Drag ----------
   * DECK.drag(el, { onStart(e), onMove(dx, dy, e), onEnd(vx, vy), inertia, friction })
   * A drag starts only after the pointer moves 6 px. dx, dy are stage pixels since the last move. With inertia: true the
   * movement carries on after release with the release speed and slows down (friction: per second, default 4).
   * A drag is never a click: the click that ends it is swallowed, so it neither advances nor selects.
   */
  function drag(el, o = {}) {
    let on = false, moved = false, x = 0, y = 0, t = 0, vx = 0, vy = 0, coast = null;
    const scale = () => (HOST && HOST.scale ? HOST.scale() : 1) || 1;
    const stopCoast = () => { if (coast) { gsap.ticker.remove(coast); coast = null; } };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      stopCoast();
      on = true; moved = false; x = e.clientX; y = e.clientY; t = performance.now(); vx = vy = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!on) return;
      const s = scale(), dx = (e.clientX - x) / s, dy = (e.clientY - y) / s;
      if (!moved && Math.hypot(e.clientX - x, e.clientY - y) < 6) return;
      if (!moved) { moved = true; if (o.onStart) o.onStart(e); }
      const now = performance.now(), dt = Math.max(0.008, (now - t) / 1000);
      vx = vx * 0.5 + 0.5 * dx / dt;
      vy = vy * 0.5 + 0.5 * dy / dt;
      x = e.clientX; y = e.clientY; t = now;
      if (o.onMove) o.onMove(dx, dy, e);
    });
    window.addEventListener('pointerup', () => {
      if (!on) return;
      on = false;
      if (!moved) return;
      if (performance.now() - t > 120) vx = vy = 0; // held still before release: no throw
      if (o.onEnd) o.onEnd(vx, vy);
      if (!o.inertia || (!vx && !vy) || !o.onMove) return;
      const k = o.friction || 4;
      coast = (time, dtMs) => {
        const dt = dtMs / 1000, f = Math.exp(-k * dt);
        vx *= f; vy *= f;
        if (Math.hypot(vx, vy) < 5) { stopCoast(); return; }
        o.onMove(vx * dt, vy * dt, null);
      };
      gsap.ticker.add(coast);
    });
    el.addEventListener('click', (e) => {
      if (moved) { moved = false; e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);
  }

  window.DECK = {
    // for scenes
    anim(name, fn) { ANIMS[name] = fn; },
    auto, at, svgEl, cssVar, drag, PRINT, strokeLength, pointAt,
    onEnter(sec, fn) { ENTER.set(sec, [...(ENTER.get(sec) || []), fn]); },
    onLeave(sec, fn) { LEAVE.set(sec, [...(LEAVE.get(sec) || []), fn]); },
    current() { return HOST ? HOST.current() : null; }, // the scene now on screen
    isActive(sec) { return !!HOST && HOST.current() === sec; },
    next() { if (HOST) HOST.next(); },
    clock(sec) { const b = STATE.get(sec); return b && b.t0 ? (performance.now() - b.t0) / 1000 : 0; }, // seconds since the scene was entered
    // for hosts and tools
    state: STATE,
    useHost(h) { HOST = h; },
    core: { prepare, snapshotAll, enter, step, seek, leave, printAll, autoTick },
  };
  gsap.ticker.add(autoTick);
})();
