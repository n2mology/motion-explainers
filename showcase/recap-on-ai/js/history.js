/* "Let's recap on AI": the reworked history scenes (2-11). Each history scene uses RECAP.railTweens so the time rail's pin moves and shows the year. */
(function () {
  'use strict';
  const { auto, at, svgEl } = DECK;
  const AMB = '#F8B737', IDLE = '#5A5A5A', INK = '#ECECEC';
  const T = (p, x, y, s, cls, anchor = 'middle') => { const t = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, p); t.textContent = s; return t; };
  const scene = (name, fn) => DECK.anim(name, (sec) => { const pre = fn.pre ? fn.pre(sec) : null; const b = auto(sec); window.RECAP.railTweens(sec, b.tl); fn(sec, b.tl, b, pre); return b; });

  /* ---------- 2 · 1943: from the brain, through a network, down to one neuron written as logic ---------- */
  scene('neuron', (sec, tl, b) => {
    const s = sec.querySelector('svg.nn43');
    const brain = MODULES.brain(sec.querySelector('.brainbox'), Object.assign({ formed: true }, window.RECAP_BRAIN)); /* carried on from slide 1 */
    brain.play(tl, (k) => DECK.at(tl, k));
    const L = [[4, 680], [5, 790], [4, 900], [2, 1000]], layers = L.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 290 + (i - (n - 1) / 2) * 62]));
    const edges = [], eg = svgEl('g', {}, s);
    layers[0].forEach(([x, y]) => edges.push(svgEl('path', { d: `M560 300 C 610 300 620 ${y} ${x} ${y}`, class: 'n4e' }, eg)));
    for (let l = 0; l < layers.length - 1; l++) layers[l].forEach(([x1, y1]) => layers[l + 1].forEach(([x2, y2]) => edges.push(svgEl('line', { x1, y1, x2, y2, class: 'n4e' }, eg))));
    const nodes = layers.flat().map(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 13, class: 'n4n' }, s));
    const pick = nodes[6], [px, py] = layers[1][2];
    const zoom = svgEl('path', { d: `M${px} ${py + 16} C ${px} 470 560 470 520 600`, class: 'n4z' }, s);
    // the logic unit
    const U = [520, 712], inY = [640, 784], g = svgEl('g', {}, s);
    const inL = inY.map((y) => svgEl('path', { d: `M150 ${y} C 300 ${y} 380 ${U[1]} ${U[0] - 74} ${U[1]}`, class: 'n4l' }, g));
    const out = svgEl('path', { d: `M${U[0] + 74} ${U[1]} H 880`, class: 'n4l' }, g), head = svgEl('path', { d: 'M862 696 L884 712 L862 728', class: 'n4l' }, g);
    const inD = inY.map((y) => svgEl('circle', { cx: 150, cy: y, r: 12, class: 'n4in' }, g));
    const bits = inY.map((y) => [svgEl('path', { d: `M222 ${y - 40} L232 ${y - 46} V ${y - 14}`, class: 'n4glyph' }, g), svgEl('ellipse', { cx: 230, cy: y - 30, rx: 9, ry: 15, class: 'n4glyph off' }, g)]); // drawn digits: 1 and 0
    bits.forEach(([one]) => one.setAttribute('opacity', 0)); // start with both inputs at 0 (print shows this; live, the ambient takes over)
    const unit = svgEl('circle', { cx: U[0], cy: U[1], r: 72, class: 'n4u' }, g); T(g, U[0] + 16, U[1] + 14, '2', 'n4th'); /* '>=' drawn: Caveat has no such glyph */
    svgEl('path', { d: `M${U[0] - 30} ${U[1] - 14} L${U[0] - 6} ${U[1] - 4} L${U[0] - 30} ${U[1] + 6} M${U[0] - 30} ${U[1] + 16} L${U[0] - 6} ${U[1] + 10}`, class: 'n4ge' }, g);
    const outD = svgEl('circle', { cx: 920, cy: U[1], r: 16, class: 'n4in' }, g);
    const pulses = [0, 1, 2].map(() => svgEl('circle', { cx: 0, cy: 0, r: 10, class: 'n4p', opacity: 0 }, s));
    // build: the brain is already there (from slide 1); the network branches out of it, one unit is picked, and drawn as logic below
    gsap.set([edges, nodes, zoom, g].flat(), { opacity: 0 });
    tl.to(edges, { opacity: 1, duration: 0.3, stagger: 0.012 }, 0.4).to(nodes, { opacity: 1, duration: 0.25, stagger: 0.03 }, 0.6);
    tl.to(pick, { attr: { r: 20 }, duration: 0.3, ease: 'back.out(3)' }, 1.8).set(pick, { attr: { class: 'n4n on' } }, 1.8);
    const zl = DECK.strokeLength(zoom); zoom.style.strokeDasharray = '10 10';
    tl.fromTo(zoom, { opacity: 0, strokeDashoffset: zl }, { opacity: 1, strokeDashoffset: 0, duration: 0.6, immediateRender: false }, 2.1);
    tl.to(g, { opacity: 1, duration: 0.5 }, 2.6);
    // ambient: signals run through the network; the unit tries input patterns and fires only when two are on
    const amb = gsap.timeline({ paused: true });
    const net = gsap.timeline({ repeat: -1 });
    for (let k = 0; k < 8; k++) { const e = edges[(k * 13) % edges.length], len = e.getTotalLength ? DECK.strokeLength(e) : 100, d = { p: 0 }, dot = svgEl('circle', { r: 5, class: 'n4p', opacity: 0 }, eg);
      net.fromTo(d, { p: 0 }, { p: 1, duration: 0.7, ease: 'none', onStart: () => dot.setAttribute('opacity', 1), onComplete: () => dot.setAttribute('opacity', 0),
        onUpdate: () => { const q = DECK.pointAt(e, d.p * len); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); } }, k * 0.35); }
    amb.add(net, 0);
    const cyc = gsap.timeline({ repeat: -1 }), P = [[1, 0], [1, 1], [0, 1], [1, 1], [0, 0], [1, 1]];
    const run = (path, dot, t, dur) => { const len = DECK.strokeLength(path), d = { p: 0 }; cyc.set(dot, { attr: { opacity: 1 } }, t).fromTo(d, { p: 0 }, { p: 1, duration: dur, ease: 'power1.in', immediateRender: false, onUpdate: () => { const q = DECK.pointAt(path, d.p * len); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); } }, t).set(dot, { attr: { opacity: 0 } }, t + dur); };
    P.forEach(([a, c], i) => { const t = i * 2.4, on = [a, c];
      on.forEach((v, j) => { cyc.call(() => { bits[j][0].setAttribute('opacity', v ? 1 : 0); bits[j][1].setAttribute('opacity', v ? 0 : 1); inD[j].setAttribute('class', v ? 'n4in on' : 'n4in'); }, null, t); if (v) run(inL[j], pulses[j], t + 0.3, 0.6); });
      if (a + c >= 2) { cyc.to(unit, { attr: { class: 'n4u on' }, duration: 0.01 }, t + 0.9).to(unit, { attr: { r: 84 }, duration: 0.15, yoyo: true, repeat: 1 }, t + 0.9); run(out, pulses[2], t + 1.0, 0.45);
        cyc.set(outD, { attr: { class: 'n4in on' } }, t + 1.45).set([unit, outD], { attr: { class: (k, el) => (el === unit ? 'n4u' : 'n4in') } }, t + 2.2); }
    });
    amb.add(cyc, 0).add(brain.ambient.paused(false), 0); b.ambient = amb;
  });
})();
