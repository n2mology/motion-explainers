/* Custom scenes for the demo deck. Each DECK.anim(name, fn) receives its <section> and returns
 * { tl, steps, ambient? }: tl = the click-by-click build (made by DECK.auto from the data-* attributes,
 * extra tweens added at DECK.at(tl, k)), ambient = a looping timeline that runs from arrival until you leave.
 * Everything a scene animates lives on its own slide, so re-entering a slide always replays it cleanly.
 */
(function () {
  'use strict';
  const { auto, at } = DECK;
  const AMBER = '#ffd36b', GREEN = '#5dffb0';
  const clock = (fn, dur = 1e5) => { const o = { t: 0 }; return gsap.to(o, { t: dur, duration: dur, ease: 'none', onUpdate: () => fn(o.t) }); };

  // 1. Title: the land rises from flat, then keeps flying forward until the click.
  DECK.anim('title', (sec) => {
    const w = Wire.add(sec.querySelector('canvas.world'), { fly: 0.55, peak: 0.4 });
    const b = auto(sec);
    b.tl.fromTo(w.S, { amp: 0 }, { amp: 1, duration: Math.min(1.8, at(b.tl, 0).d), ease: 'power2.out' }, 0);
    return b;
  });

  // 2. Science is a search: a few hand-picked tries (amber), then many model-suggested ones (green) that close on the peak.
  DECK.anim('search', (sec) => {
    const w = Wire.add(sec.querySelector('canvas.world'), { fly: 0, peak: 1, peakX: 2.2, peakZ: 9.5, sway: 0.35 });
    const S = w.S, rnd = mulberry(7);
    const hand = [[-3.2, 6], [-1.4, 11], [0.4, 7.5], [-2.4, 14], [3.8, 15]].map(([x, z]) => ({ x, z, c: AMBER, a: 0 }));
    const model = Array.from({ length: 46 }, () => { const x = -5.5 + rnd() * 11, z = 4 + rnd() * 18;
      return { x, z, x0: x, z0: z, x1: S.peakX + (rnd() - 0.5) * 2.2, z1: S.peakZ + (rnd() - 0.5) * 2.4, c: GREEN, a: 0 }; });
    S.probes = [...hand, ...model];
    const b = auto(sec, 4), tl = b.tl;
    tl.fromTo(S, { amp: 0 }, { amp: 1, duration: at(tl, 0).d, ease: 'power2.out' }, 0);
    tl.fromTo(S, { peak: 0.25 }, { peak: 1, duration: at(tl, 1).d, ease: 'sine.inOut' }, at(tl, 1).t); // the space has a best spot
    hand.forEach((p, i) => tl.fromTo(p, { a: 0 }, { a: 1, duration: 0.25 }, at(tl, 2).t + i * 0.25));
    const s3 = at(tl, 3);
    model.forEach((p, i) => tl.fromTo(p, { a: 0 }, { a: 0.9, duration: 0.2 }, s3.t + (i / model.length) * 0.5));
    model.forEach((p) => tl.fromTo(p, { x: p.x0, z: p.z0 }, { x: p.x1, z: p.z1, duration: s3.d - 0.6, ease: 'power2.inOut', immediateRender: false }, s3.t + 0.6));
    tl.fromTo(S, { glow: 0 }, { glow: 1, duration: 0.5 }, s3.t + s3.d - 0.5);
    return b;
  });

  // 4. Protein fold: a chain of beads folds into a compact coil, then keeps turning slowly (ambient).
  DECK.anim('fold', (sec) => {
    const g = sec.querySelector('.chain'), N = 28, S = { f: 0, rot: 0 };
    const line = DECK.svgEl('polyline', { class: 'bond' }, g);
    const beads = Array.from({ length: N }, (_, i) => DECK.svgEl('circle', { r: 17, class: i >= 11 && i <= 13 ? 'bead hot' : 'bead' }, g));
    const flat = beads.map((_, i) => [40 + i * 25, 300 + 60 * Math.sin(i * 0.55)]);
    const coil = beads.map((_, i) => { // two short helices side by side, joined by a turn
      const h = i < 14 ? 0 : 1, k = h ? 27 - i : i, a = k * 1.75;
      return [h ? 70 : -70, 200 - k * 30, 0].map((v, d) => v + [Math.cos(a) * 62, 0, Math.sin(a) * 62][d]); });
    const draw = () => {
      const c = Math.cos(S.rot), s = Math.sin(S.rot), pts = [];
      beads.forEach((el, i) => {
        const [x3, y3, z3] = coil[i], rx = x3 * c - z3 * s, rz = x3 * s + z3 * c;
        const lag = Math.min(1, Math.max(0, S.f * 1.6 - (i / N) * 0.6)), e = lag * lag * (3 - 2 * lag);
        const x = flat[i][0] + (380 + rx - flat[i][0]) * e, y = flat[i][1] + (330 + y3 - flat[i][1]) * e;
        el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1));
        el.style.opacity = (0.75 + 0.25 * e * (rz / 62 + 1) / 2).toFixed(2);
        pts.push(x.toFixed(1) + ',' + y.toFixed(1));
      });
      line.setAttribute('points', pts.join(' '));
    };
    draw();
    const b = auto(sec, 3), tl = b.tl;
    tl.fromTo(S, { f: 0 }, { f: 1, duration: at(tl, 1).d - 0.1, ease: 'power1.inOut', onUpdate: draw, immediateRender: false }, at(tl, 1).t);
    tl.set(S, { f: 0, onComplete: draw }, 0); // entering the slide always starts from the open chain
    b.ambient = gsap.timeline({ paused: true }).add(clock((t) => { S.rot = Math.sin(t * 0.35) * 0.9; draw(); }));
    return b;
  });

  // 5. Research loop: a runner goes round the ring, faster once AI joins the loop (step 5).
  DECK.anim('loop', (sec) => {
    const run = sec.querySelector('.runner'), S = { fast: 0 }, b = auto(sec);
    let phase = -Math.PI / 2, last = 0;
    const place = () => { run.setAttribute('cx', (800 + 220 * Math.cos(phase)).toFixed(1)); run.setAttribute('cy', (470 + 220 * Math.sin(phase)).toFixed(1)); };
    place();
    b.tl.fromTo(S, { fast: 0 }, { fast: 1, duration: 0.6 }, at(b.tl, 5).t);
    b.ambient = b.ambient || gsap.timeline({ paused: true });
    b.ambient.add(clock((t) => { const dt = Math.max(0, Math.min(0.1, t - last)); last = t; phase += dt * (0.9 + 1.6 * S.fast); place(); }), 0);
    b.ambient.eventCallback('onStart', () => { last = 0; });
    return b;
  });

  // 9. Close: the summit lights up and the land drifts on.
  DECK.anim('close', (sec) => {
    const w = Wire.add(sec.querySelector('canvas.world'), { fly: 0, peak: 1.15, peakX: 0.8, peakZ: 8.5, sway: 0.5 });
    w.S.probes = [{ x: 0.8, z: 8.5, c: AMBER, a: 0 }];
    const b = auto(sec, 1), tl = b.tl;
    tl.fromTo(w.S, { amp: 0.2 }, { amp: 1, duration: at(tl, 0).d, ease: 'power2.out' }, 0);
    tl.fromTo(w.S.probes[0], { a: 0 }, { a: 1, duration: 0.4 }, at(tl, 1).t);
    tl.fromTo(w.S, { glow: 0 }, { glow: 1, duration: 0.6 }, at(tl, 1).t + 0.2);
    return b;
  });

  // 10. Make your own: low, slow terrain behind the commands.
  DECK.anim('make', (sec) => {
    const w = Wire.add(sec.querySelector('canvas.world'), { fly: 0.3, peak: 0 });
    w.S.amp = 0.6;
    return auto(sec);
  });

  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  DECK.onPrint = () => Wire.drawAll(6);
  if (!DECK.PRINT) requestAnimationFrame(Wire.loop);
})();
