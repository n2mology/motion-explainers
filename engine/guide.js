/* Guide host: runs the engine core (engine/core.js) as one scrolling page, made to be read rather than presented.
 * Each <section> of .guide is a scene: a sticky figure (.figure) beside a column of text stops (.stop), one stop per
 * build step, the first being the arrival. Scrolling scrubs the scene's timeline: between two stops its time moves from
 * one label to the next, so every build plays forward or back with the reader's scroll and rests on a label at a stop.
 * The arrival plays while the section scrolls into view. Arrow keys, space and Page Up/Down jump to the next or previous
 * stop, Home and End to the first and last. The layout is responsive (css/guide.css); print shows every section with
 * its builds finished, one page each. Load it after GSAP, ScrollTrigger and core.js, then call DECK.init().
 */
(function () {
  'use strict';
  const DECK = window.DECK;
  const SCENES = '.guide > section';
  const LAG = 0.3; // seconds the figure trails the scroll, so a flick of the wheel doesn't jerk it
  // stops in page order: { sec, h (scene index from 0), k (build step), y (scroll position that puts its text at the anchor) }
  let secs = [], stops = [], cur = null, jump = null, target = -1;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const label = (sec, k) => { const b = DECK.state.get(sec); return b ? b.tl.labels['s' + k] : 0; };
  const endOf = (sec) => { const b = DECK.state.get(sec); return b ? b.tl.labels['s' + b.steps] : 0; };

  // Where each stop sits: its text's centre at the anchor line (--stop-anchor: a fraction of the window height, set
  // by css/guide.css: the middle beside the figure, lower on a phone where the figure sits on top).
  function measure() {
    const anchor = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stop-anchor')) || 0.5;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    stops = [];
    secs.forEach((sec, h) => sec.querySelectorAll('.stop').forEach((el, k) => {
      const r = el.getBoundingClientRect();
      stops.push({ sec, h, k, y: clamp(Math.round(r.top + scrollY + r.height / 2 - anchor * innerHeight), 0, max) });
    }));
  }

  // The last stop at or above scroll position y.
  const floorAt = (y) => { let i = 0; while (i + 1 < stops.length && stops[i + 1].y <= y + 0.5) i++; return i; };

  // What scroll position y shows: the scene, the build step reached, and the time its timeline should be at.
  // Past a scene's last stop the next scene is arriving: it is current, at step 0, its time running from 0 to s0.
  function stateAt(y) {
    const i = floorAt(y), a = stops[i], n = stops[i + 1];
    if (y < a.y - 0.5) return { sec: a.sec, k: 0, t: a.y > 0 ? label(a.sec, 0) * clamp(y / a.y, 0, 1) : label(a.sec, 0) };
    if (!n || y <= a.y + 0.5) return { sec: a.sec, k: a.k, t: label(a.sec, a.k) };
    const f = (y - a.y) / (n.y - a.y);
    if (n.sec !== a.sec) return { sec: n.sec, k: 0, t: label(n.sec, 0) * f };
    return { sec: a.sec, k: a.k, t: label(a.sec, a.k) + (label(a.sec, n.k) - label(a.sec, a.k)) * f };
  }

  // Follow the scroll. A scene left going down rests finished, one left going up rests at its start.
  function update(lag = LAG) {
    if (!stops.length) return;
    const s = stateAt(scrollY);
    if (s.sec !== cur) {
      const down = cur && secs.indexOf(s.sec) > secs.indexOf(cur);
      if (cur) { DECK.core.seek(cur, down ? endOf(cur) : 0); DECK.core.leave(cur); }
      cur = s.sec;
      DECK.core.enter(cur, s.k, true);
      lag = 0;
    }
    DECK.core.seek(cur, s.t, lag, s.k);
  }

  // Jump to stop i, scrolling at about the pace of the builds on the way. A press while a jump is running is never
  // lost: the jump retargets one stop further and hurries.
  function jumpTo(i) {
    i = clamp(i, 0, stops.length - 1);
    const hurry = !!jump, from = scrollY, to = stops[i].y, s = stops[i];
    if (jump) jump.kill();
    target = i;
    let dur = Math.abs(label(s.sec, s.k) - (s.k > 0 ? label(s.sec, s.k - 1) : 0));
    if (to < from) dur = Math.min(dur, 0.5);
    dur = hurry ? 0.3 : clamp(dur, 0.45, 2.5);
    const o = { y: from };
    jump = gsap.to(o, { y: to, duration: Math.abs(to - from) < 1 ? 0.01 : dur, ease: 'sine.inOut',
      onUpdate: () => window.scrollTo(0, o.y),
      onComplete: () => { window.scrollTo(0, to); jump = null; target = -1; update(); } });
  }
  const stopJump = () => { if (jump) { jump.kill(); jump = null; target = -1; } };
  const here = () => (target >= 0 ? target : floorAt(scrollY));
  const next = () => jumpTo(here() + 1);
  // Back from between two stops goes to the one above; from a stop, to the one before it.
  const prev = () => { const i = here(); jumpTo(target < 0 && scrollY > stops[i].y + 2 ? i : i - 1); };

  // Go to stop i at once, showing its step finished (the tools, links with #/scene/0/step, and loading the page).
  function place(i) {
    stopJump();
    const s = stops[clamp(i, 0, stops.length - 1)];
    window.scrollTo(0, s.y);
    if (cur && cur !== s.sec) DECK.core.leave(cur);
    secs.forEach((sec, h) => { // the sections above rest finished, those below at their start
      if (sec !== s.sec && DECK.state.get(sec)) DECK.core.seek(sec, h < s.h ? endOf(sec) : 0);
    });
    cur = s.sec;
    DECK.core.enter(cur, s.k, true);
  }
  const indexOf = (h, k) => stops.findIndex((s) => s.h === h && s.k === k);

  DECK.useHost({
    sceneSelector: SCENES,
    current: () => cur,
    next,
    scale: () => 1,
  });

  // For the tools (check, shot, share, fonts): the same calls every host gives, so they never name a format.
  DECK.tools = {
    where: () => {
      const s = target >= 0 ? stops[target] : stateAt(scrollY);
      return { scene: secs.indexOf(s.sec) + 1, step: s.k };
    },
    goto: (h, k) => { const i = indexOf(h - 1, k); if (i >= 0) place(i); },
    total: () => secs.length,
    scale: () => 1, // the page isn't scaled: stage px are CSS px
    reserved: () => [],
    view: () => ({ left: 0, top: 0, right: innerWidth, bottom: innerHeight }), // text outside the window isn't seen yet
    input: 'keys', // one stop per ArrowRight press
  };

  DECK.init = function () {
    secs = [...document.querySelectorAll(SCENES)];
    // A plain build scene gets as many steps as it has stops, even where a stop adds no build of its own.
    secs.forEach((sec) => {
      const n = sec.querySelectorAll('.stop').length, min = (sec.dataset.min || '').split(',').filter((v) => v.trim());
      if (!sec.dataset.anim && n > min.length) sec.dataset.min = [...min, ...Array(n - min.length).fill('0')].join(',');
    });
    const built = DECK.core.prepare();
    secs.forEach((sec, h) => {
      const b = built.get(sec), n = sec.querySelectorAll('.stop').length;
      if (!n) console.error(`guide section ${h + 1} has no text stop (.stop): every section needs at least one`);
      else if (b && b.steps !== n - 1) {
        console.error(`guide section ${h + 1} has ${n} stops but ${b.steps + 1} build steps (s0..s${b.steps}): give it one .stop per step`);
      }
    });
    if (DECK.PRINT) {
      document.documentElement.classList.add('guide-print');
      secs.forEach((sec) => sec.classList.add('pdf-page')); // the pdf tool counts pages by this class
      DECK.core.printAll();
      window.__DECK_READY = true;
      return;
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // a reload starts from the address, not the old scroll
    gsap.registerPlugin(ScrollTrigger);
    const start = () => {
      DECK.core.snapshotAll();
      measure();
      const m = /^#\/(\d+)(?:\/\d+\/(-?\d+))?/.exec(location.hash);
      const at = m ? indexOf(+m[1], m[2] === undefined ? 0 : +m[2] + 1) : -1;
      if (at > 0 || (at === 0 && stops[0].y > 0)) place(at);
      else { // the top of the page: the first section arrives as it would on a slide
        window.scrollTo(0, stops[0].y);
        cur = stops[0].sec;
        DECK.core.enter(cur, 0, false);
      }
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => update() });
      ScrollTrigger.addEventListener('refresh', () => { measure(); update(0); });
      addEventListener('wheel', stopJump, { passive: true });
      addEventListener('touchstart', stopJump, { passive: true });
      addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
        const k = e.key;
        if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || (k === ' ' && !e.shiftKey)) next();
        else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k) || (k === ' ' && e.shiftKey)) prev();
        else if (k === 'Home') jumpTo(0);
        else if (k === 'End') jumpTo(stops.length - 1);
        else return;
        e.preventDefault();
      });
      // Printing from the browser shows every build finished; afterwards the page picks up where it was.
      let was = 0;
      addEventListener('beforeprint', () => {
        was = floorAt(scrollY);
        document.documentElement.classList.add('guide-print');
        DECK.core.printAll();
      });
      addEventListener('afterprint', () => { document.documentElement.classList.remove('guide-print'); measure(); place(was); });
      window.__DECK_READY = true;
    };
    document.fonts.ready.then(start); // stops are measured after the fonts set the text's height
  };
})();
