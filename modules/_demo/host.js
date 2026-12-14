/* Stand-in host for a module's demo.html. It plays one module on a 1600x900 stage the way a scene would:
 * the module's build steps on one GSAP timeline with labels s0..sN, its ambient loop while the page is open.
 *
 *   DEMO.run((el) => MODULES.name(el, options))
 *
 * Click, Space or the right arrow plays the next step; the left arrow goes back one step finished.
 * ?step=k opens at step k finished, ?still stops the ambient loop (for screenshots), ?print sets DECK.PRINT and opens finished.
 * For test scripts: DEMO.goto(k) shows step k finished, DEMO.where() and DEMO.total(), window.__DECK_READY.
 */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  let tl = null, k = 0, last = 0, tween = null, ambient = null, scale = 1;
  const stage = document.querySelector('.demo-stage');
  const counter = document.querySelector('.demo-step');

  function fit() {
    scale = Math.min(window.innerWidth / 1600, (window.innerHeight - 48) / 900);
    stage.style.transform = `scale(${scale})`;
  }

  // Same label layout as DECK.auto: s0 ends the arrival, each later label ends one step.
  function labels(min) {
    tl = gsap.timeline({ paused: true });
    let t = +min[0] || 0.01;
    tl.addLabel('start', 0);
    tl.addLabel('s0', t);
    for (let i = 1; i <= last; i++) {
      t += Math.max(+min[i] || 0, 0.3);
      tl.addLabel('s' + i, t);
    }
    tl.set({}, {}, t);
  }
  function at(i) {
    const L = tl.labels, t = i === 0 ? 0 : L['s' + (i - 1)];
    return { t, d: L['s' + i] - t };
  }
  function show() {
    if (counter) counter.textContent = `step ${k} of ${last}`;
  }
  function play(to) {
    if (tween) tween.kill();
    if (to > 0) tl.seek('s' + (to - 1), false); // a press first finishes the step in progress, as in a deck
    k = to;
    tween = tl.tweenTo('s' + k);
    show();
  }
  function goto(to) {
    if (tween) tween.kill();
    k = Math.max(0, Math.min(last, to));
    tl.seek('s' + k, false);
    show();
  }

  window.DEMO = {
    run(make) {
      fit();
      window.addEventListener('resize', fit);
      DECK.useHost({ sceneSelector: '.demo-stage', current: () => stage, next: () => k < last && play(k + 1), scale: () => scale });
      const m = make(stage);
      last = m.last;
      labels(m.min || []);
      m.play(tl, at);
      ambient = m.ambient || null;
      const start = params.get('step');
      if (start !== null) goto(+start);
      else if (DECK.PRINT) goto(last); /* print shows the finished picture, as the engine does */
      else play(0);
      if (ambient && !DECK.PRINT && !params.has('still')) ambient.play(0);
      stage.addEventListener('click', () => k < last && play(k + 1));
      window.addEventListener('keydown', (e) => {
        if (['ArrowRight', ' ', 'PageDown'].includes(e.key) && k < last) play(k + 1);
        else if (['ArrowLeft', 'PageUp'].includes(e.key) && k > 0) goto(k - 1);
        else return;
        e.preventDefault();
      });
      const ready = () => { window.__DECK_READY = true; };
      if (document.fonts) document.fonts.ready.then(ready);
      else ready();
      return m;
    },
    goto,
    where: () => k,
    total: () => last,
  };
})();
