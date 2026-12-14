/* Canvas host: runs the engine core (engine/core.js) as one large stage that a camera moves over. No Reveal.
 * Each <section> of .canvas is a frame: a 1600 x 900 region placed on the stage at data-x, data-y (its top-left, in stage
 * px) and drawn data-scale times its size (default 1; data-scale="0.25" is a small detail the camera zooms into).
 * A frame has its own build steps, as a slide has. A click, the right arrow or space plays the frame's next step; after
 * its last step the camera moves to the next frame (in page order) and that frame's arrival plays as the camera lands.
 * The left arrow goes back. Drag pans and the wheel zooms; Esc (or O) shows the whole map, where a click on a frame enters
 * it and a click elsewhere returns. After a pan, the next press brings the camera back to the frame and plays on.
 * Frames before the current one rest finished and frames after it rest at their start, as the guide's sections do.
 * An element with its own pointer use (anything given to DECK.drag; mark others data-own-pointer) keeps its drag and wheel
 * while its frame is the current one. Print (?print-pdf) gives one 1600 x 900 page per frame with every build finished.
 * Load it after GSAP and core.js, then call DECK.init().
 */
(function () {
  'use strict';
  const DECK = window.DECK;
  const SCENES = '.canvas > section';
  const W = 1600, H = 900;
  let view = null, world = null, count = null, secs = [];
  let h = 0, k = 0; // the current frame (from 0) and its build step (0 = arrival)
  let mode = 'frame'; // 'frame': the camera is on (or flying to) the current frame; 'free': the user moved it; 'map'
  let entered = false, pending = null, flight = null;
  const cam = { x: W / 2, y: H / 2, z: 1 }; // the stage point at the centre of the screen, and stage px per frame px
  let fit = 1, ox = 0, oy = 0; // the 1600 x 900 view fitted into the window: screen px per view px, and its top-left

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const scaleOf = (sec) => +sec.dataset.scale || 1;
  const rectOf = (sec) => { const s = scaleOf(sec); return { x: +sec.dataset.x || 0, y: +sec.dataset.y || 0, w: W * s, h: H * s }; };
  // The camera that shows rectangle r filling the view (pad: a margin, as a fraction of its size).
  const viewOf = (r, pad = 0) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, z: Math.min(W / (r.w * (1 + pad)), H / (r.h * (1 + pad))) });
  const frameView = (i) => viewOf(rectOf(secs[i]));
  function mapView() {
    const rs = secs.map(rectOf), x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
    const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
    return viewOf({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, 0.08);
  }
  const stepsOf = (i) => { const b = DECK.state.get(secs[i]); return b ? b.steps : 0; };
  const endOf = (sec) => { const b = DECK.state.get(sec); return b ? b.tl.labels['s' + b.steps] : 0; };

  /* ---------- Camera ---------- */
  function fitView() {
    fit = Math.min(innerWidth / W, innerHeight / H);
    ox = (innerWidth - W * fit) / 2;
    oy = (innerHeight - H * fit) / 2;
  }
  function apply() {
    const s = fit * cam.z;
    world.style.transform = `translate(${ox + fit * W / 2 - s * cam.x}px, ${oy + fit * H / 2 - s * cam.y}px) scale(${s})`;
    world.style.setProperty('--px', String(1 / s)); // one screen pixel in stage px, for outlines that keep their width
  }
  const stopFlight = () => { if (flight) { flight.tw.kill(); flight = null; } };
  const same = (a, b) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(Math.log(a.z / b.z)) < 1e-3;

  // Fly the camera to `to`; returns the seconds the flight takes. When the two views don't share the screen it zooms out
  // on the way, far enough to show both, so the audience sees where it is going. A new flight takes over from the
  // camera where it is, quicker; asking again for the flight already under way changes nothing.
  function fly(to) {
    if (flight && same(flight.to, to)) return flight.tw.duration() - flight.tw.time();
    const hurry = !!flight;
    stopFlight();
    const from = { ...cam };
    if (same(from, to)) { Object.assign(cam, to); apply(); return 0; }
    const half = (c) => ({ w: W / 2 / c.z, h: H / 2 / c.z });
    const a = half(from), b = half(to);
    const bw = Math.max(from.x + a.w, to.x + b.w) - Math.min(from.x - a.w, to.x - b.w);
    const bh = Math.max(from.y + a.h, to.y + b.h) - Math.min(from.y - a.h, to.y - b.h);
    const l0 = Math.log(from.z), l1 = Math.log(to.z), lb = Math.log(Math.min(W / bw, H / bh));
    const dip = Math.max(0, Math.min(l0, l1) - lb);
    const dur = hurry ? 0.5 : clamp(0.75 + 0.35 * Math.abs(l1 - l0) / Math.LN2 + 0.5 * Math.min(1, dip / Math.LN2), 0.75, 1.8);
    const o = { u: 0 };
    flight = { to, tw: gsap.to(o, { u: 1, duration: dur, ease: 'power2.inOut',
      onUpdate: () => {
        const u = o.u;
        cam.x = from.x + (to.x - from.x) * u;
        cam.y = from.y + (to.y - from.y) * u;
        cam.z = Math.exp(l0 + (l1 - l0) * u - dip * Math.sin(Math.PI * u));
        apply();
      },
      onComplete: () => { flight = null; Object.assign(cam, to); apply(); } }) };
    return dur;
  }

  /* ---------- Navigation ---------- */
  // Frames before frame i rest finished, frames after it at their start.
  function rest(i) {
    secs.forEach((sec, j) => {
      const b = DECK.state.get(sec);
      if (j === i || !b) return;
      const t = j < i ? endOf(sec) : 0;
      if (Math.abs(b.tl.time() - t) > 1e-4) DECK.core.seek(sec, t);
    });
  }
  function mark() {
    document.documentElement.classList.toggle('canvas-map', mode === 'map');
    secs.forEach((sec, i) => sec.classList.toggle('current', i === h));
    if (count) count.textContent = `${h + 1} / ${secs.length}`;
    const hash = k > 0 ? `#/${h}/0/${k - 1}` : `#/${h}`; // the deck's addresses: #/2 = third frame, #/2/0/1 its second build
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  const doEnter = () => { pending = null; entered = true; DECK.core.enter(secs[h], k, false); };
  const flush = () => { if (pending) { pending.kill(); doEnter(); } }; // a press during a flight plays the arrival now
  const away = () => { if (pending) { pending.kill(); pending = null; } else if (entered) DECK.core.leave(secs[h]); entered = false; };
  const home = () => { mode = 'frame'; return fly(frameView(h)); };

  // Move to frame i at step `at`. back: entered from the frame after it, so it shows that step finished. Otherwise its
  // arrival plays as the camera lands.
  function moveTo(i, at, back) {
    away();
    h = clamp(i, 0, secs.length - 1);
    k = clamp(at, 0, stepsOf(h));
    rest(h);
    const d = home();
    if (back || k > 0 || d === 0) { entered = true; DECK.core.enter(secs[h], k, back); }
    else {
      DECK.core.seek(secs[h], 0, 0, 0);
      const b = DECK.state.get(secs[h]);
      if (b) b.autoOn = false; // no auto-advance from an earlier visit while the camera is still on its way
      pending = gsap.delayedCall(d * 0.6, doEnter);
    }
    mark();
  }

  // At once, with no flight: loading the page, links and the tools.
  function place(i, at) {
    stopFlight();
    away();
    h = clamp(i, 0, secs.length - 1);
    k = clamp(at, 0, stepsOf(h));
    mode = 'frame';
    rest(h);
    Object.assign(cam, frameView(h));
    apply();
    entered = true;
    DECK.core.enter(secs[h], k, false);
    mark();
  }

  function next() {
    if (k < stepsOf(h)) { flush(); k++; home(); DECK.core.step(secs[h], k); mark(); }
    else if (h < secs.length - 1) moveTo(h + 1, 0, false);
    else { home(); mark(); }
  }
  function prev() {
    if (k > 0) { flush(); k--; home(); DECK.core.step(secs[h], k); mark(); }
    else if (h > 0) moveTo(h - 1, stepsOf(h - 1), true);
    else { home(); mark(); }
  }
  function toggleMap() {
    if (mode === 'map') home();
    else { mode = 'map'; fly(mapView()); }
    mark();
  }

  /* ---------- Pointer ---------- */
  // Anything a scene makes draggable keeps its own pointer: the host doesn't pan or zoom from it while its frame is on.
  const coreDrag = DECK.drag;
  DECK.drag = (el, o) => { el.setAttribute('data-own-pointer', ''); return coreDrag(el, o); };
  const owned = (e) => !!(e.target.closest && e.target.closest('[data-own-pointer]'));
  const ownsPointer = (e) => mode !== 'map' && owned(e) && e.target.closest(SCENES) === secs[h];
  const toFree = () => { stopFlight(); if (mode !== 'map') { mode = 'free'; mark(); } };

  function pointer() {
    let pan = null, panned = false;
    view.addEventListener('pointerdown', (e) => {
      panned = false;
      if (e.button !== 0 || e.target.closest('a,button,input,textarea,select') || ownsPointer(e)) return;
      if (owned(e)) e.stopPropagation(); // a 3D view in a frame that isn't on: the drag pans the stage instead
      pan = { x: e.clientX, y: e.clientY, on: false };
    }, true);
    addEventListener('pointermove', (e) => {
      if (!pan) return;
      const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
      if (!pan.on && Math.hypot(dx, dy) < 6) return;
      if (!pan.on) { pan.on = true; toFree(); view.classList.add('panning'); }
      cam.x -= dx / (fit * cam.z);
      cam.y -= dy / (fit * cam.z);
      pan.x = e.clientX; pan.y = e.clientY;
      apply();
    });
    addEventListener('pointerup', () => { if (pan && pan.on) panned = true; pan = null; view.classList.remove('panning'); });
    // A pan is never a click.
    view.addEventListener('click', (e) => { if (panned) { panned = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    view.addEventListener('click', (e) => {
      if (e.button !== 0 || e.target.closest('a,button,input,textarea,select,label')) return;
      if (mode === 'map') {
        const i = secs.indexOf(e.target.closest(SCENES));
        if (i < 0 || i === h) { home(); mark(); } else moveTo(i, 0, false);
        return;
      }
      if (secs[h].hasAttribute('data-noclick')) return;
      next();
    });
    // The wheel zooms around the pointer.
    view.addEventListener('wheel', (e) => {
      if (ownsPointer(e)) return;
      e.preventDefault();
      e.stopPropagation();
      toFree();
      const px = (e.clientX - ox) / fit - W / 2, py = (e.clientY - oy) / fit - H / 2;
      const wx = cam.x + px / cam.z, wy = cam.y + py / cam.z;
      cam.z = clamp(cam.z * Math.exp(-e.deltaY * 0.0015), mapView().z * 0.5, 8);
      cam.x = wx - px / cam.z;
      cam.y = wy - py / cam.z;
      apply();
    }, { passive: false, capture: true });
  }

  DECK.useHost({
    sceneSelector: SCENES,
    current: () => secs[h] || null,
    next: () => { if (mode !== 'map') next(); }, // auto-advance waits while the map is open
    scale: () => fit * cam.z * (secs[h] ? scaleOf(secs[h]) : 1), // screen px per px of the current frame (for drags)
  });

  // For the tools (check, shot, share, fonts): the same calls every host gives, so they never name a format.
  DECK.tools = {
    where: () => ({ scene: h + 1, step: k }),
    goto: (i, at) => place(i - 1, at),
    total: () => secs.length,
    scale: () => fit, // screen px per px of the 1600 x 900 view (a frame fills it)
    reserved: () => (count && getComputedStyle(count).display !== 'none' ? [count.getBoundingClientRect()] : []),
    input: 'keys', // one build per ArrowRight press
    busy: () => !!(flight || pending), // the camera is still on its way: the tools wait before they look
  };

  DECK.init = function () {
    view = document.querySelector('.canvas-view');
    world = document.querySelector('.canvas');
    secs = [...document.querySelectorAll(SCENES)];
    secs.forEach((sec) => {
      const r = rectOf(sec);
      sec.style.left = r.x + 'px';
      sec.style.top = r.y + 'px';
      sec.style.transform = `scale(${scaleOf(sec)})`;
    });
    DECK.core.prepare();
    if (DECK.PRINT) {
      document.documentElement.classList.add('canvas-print');
      secs.forEach((sec) => sec.classList.add('pdf-page')); // the pdf tool counts pages by this class
      DECK.core.printAll();
      window.__DECK_READY = true;
      return;
    }
    DECK.core.snapshotAll();
    count = document.createElement('div');
    count.className = 'canvas-count';
    count.setAttribute('aria-hidden', 'true');
    document.body.appendChild(count);
    fitView();
    const parse = () => {
      const m = /^#\/(\d+)(?:\/\d+\/(-?\d+))?/.exec(location.hash);
      return m ? [+m[1], m[2] === undefined ? 0 : +m[2] + 1] : [0, 0];
    };
    place(...parse());
    pointer();
    addEventListener('resize', () => { fitView(); apply(); });
    addEventListener('hashchange', () => { const [i, at] = parse(); if (i !== h || at !== k) place(i, at); });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
      const key = e.key;
      if (['ArrowRight', 'ArrowDown', 'PageDown', 'n'].includes(key) || (key === ' ' && !e.shiftKey)) next();
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'p'].includes(key) || (key === ' ' && e.shiftKey)) prev();
      else if (key === 'Home') moveTo(0, 0, false); // the opening replays
      else if (key === 'End') moveTo(secs.length - 1, stepsOf(secs.length - 1), true);
      else if (key === 'Escape' || key === 'o') toggleMap();
      else return;
      e.preventDefault();
    });
    window.__DECK_READY = true;
  };
})();
