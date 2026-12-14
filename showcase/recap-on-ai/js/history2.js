/* "Let's recap on AI": history scenes 3-11 (1958 to 2022). Shown, not told: every caption is a short explanation of what moves. */
(function () {
  'use strict';
  const { auto, at, svgEl } = DECK;
  const T = (p, x, y, s, cls, anchor = 'middle') => { const t = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, p); t.textContent = s; return t; };
  const scene = (name, fn) => DECK.anim(name, (sec) => { const b = auto(sec); window.RECAP.railTweens(sec, b.tl); fn(sec, b.tl, b); return b; });
  const T2 = (p, x, y, s, cls, anchor = 'middle', lh = 30) => { const t = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, p); s.split('|').forEach((w, i) => { const sp = svgEl('tspan', { x, dy: i ? lh : 0 }, t); sp.textContent = w; }); return t; };
  const along = (path, dot, d) => { const L = DECK.strokeLength(path), q = DECK.pointAt(path, d * L); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); };
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); const gau = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / 1.2; };

  /* ---------- 3 · 1958: the perceptron moves its line, one wrong point at a time ---------- */
  scene('perceptron', (sec, tl, b) => {
    const s = sec.querySelector('svg.pc'), X0 = 880, Y0 = 200, SZ = 620, M = 1.15, px = (x) => X0 + (x + M) / (2 * M) * SZ, py = (y) => Y0 + (M - y) / (2 * M) * SZ;
    svgEl('rect', { x: X0, y: Y0, width: SZ, height: SZ, rx: 8, class: 'pc-box' }, s);
    seed = 11; const P = []; for (let i = 0; i < 14; i++) { P.push([0.42 + 0.22 * gau(), 0.38 + 0.22 * gau(), 1]); P.push([-0.38 + 0.22 * gau(), -0.34 + 0.22 * gau(), -1]); }
    const dots = P.map(([x, y, c]) => svgEl('circle', { cx: px(x), cy: py(y), r: 13, class: c > 0 ? 'pc-a' : 'pc-b' }, s));
    const line = svgEl('line', { class: 'pc-line' }, s), ring = svgEl('circle', { r: 26, class: 'pc-ring', opacity: 0 }, s);
    const W = { a: -1, b: 0.6, c: 0.3 }, lr = 0.2, MG = 0.15; // margin: a point too close to the line also counts as a mistake, so the line ends with clear space
    const draw = () => { const { a, b: bb, c } = W, out = [];
      [[-M, null], [M, null], [null, -M], [null, M]].forEach(([x, y]) => { if (x !== null && Math.abs(bb) > 1e-6) { const yy = -(a * x + c) / bb; if (yy >= -M && yy <= M) out.push([x, yy]); } if (y !== null && Math.abs(a) > 1e-6) { const xx = -(bb * y + c) / a; if (xx >= -M && xx <= M) out.push([xx, y]); } });
      if (out.length >= 2) { line.setAttribute('x1', px(out[0][0])); line.setAttribute('y1', py(out[0][1])); line.setAttribute('x2', px(out[1][0])); line.setAttribute('y2', py(out[1][1])); }
      let wrong = 0; P.forEach(([x, y, cc], i) => { const bad = cc * (a * x + bb * y + c) <= 0; wrong += bad; dots[i].classList.toggle('wrong', bad); });
      line.classList.toggle('done', wrong === 0); cnt.textContent = wrong === 0 ? 'no point on the wrong side' : `${wrong} on the wrong side`; };
    const cnt = T(s, X0 + SZ / 2, Y0 + SZ + 40, '', 'pc-cnt');
    // the real perceptron rule, run ahead of time so the timeline can replay it
    const ups = []; let w = [W.a, W.b, W.c];
    for (let ep = 0; ep < 40 && ups.length < 30; ep++) { let err = 0; P.forEach(([x, y, c], i) => { if (c * (w[0] * x + w[1] * y + w[2]) <= MG) { w = [w[0] + lr * c * x, w[1] + lr * c * y, w[2] + lr * c]; ups.push([i, ...w]); err++; } }); if (!err) break; }
    draw(); gsap.set([dots, line, cnt].flat(), { opacity: 0 });
    tl.to(dots, { opacity: 1, duration: 0.25, stagger: 0.04 }, 0.8);
    tl.to([line, cnt], { opacity: 1, duration: 0.4 }, 2.4);
    const w1 = at(tl, 1), STEP = w1.d > 2 ? (w1.d - 1.2) / ups.length : 0.9;
    ups.forEach(([i, a, bb, c], k) => { const t = w1.t + 0.5 + k * STEP, [x, y] = P[i];
      tl.set(ring, { attr: { cx: px(x), cy: py(y) } }, t).fromTo(ring, { opacity: 1, attr: { r: 40 } }, { opacity: 0, attr: { r: 18 }, duration: STEP * 0.8, immediateRender: false }, t);
      tl.to(dots[i], { attr: { r: 20 }, duration: 0.15, yoyo: true, repeat: 1 }, t);
      tl.to(W, { a, b: bb, c, duration: STEP * 0.6, ease: 'back.out(1.6)', onUpdate: draw }, t + 0.15); });
    b.ambient = gsap.timeline({ paused: true }).to(dots, { attr: { r: 14.5 }, duration: 1.2, yoyo: true, repeat: -1, stagger: { each: 0.08, from: 'random' }, ease: 'sine.inOut' });
  });

  /* ---------- 4 · 1966: how ELIZA answered: key word, swapped pronouns, a template ---------- */
  scene('eliza', (sec, tl, b) => {
    const s = sec.querySelector('svg.el'), IN = ['Well,', 'my', 'boyfriend', 'made', 'me', 'come', 'here.'], OUT = ['YOUR', 'BOYFRIEND', 'MADE', 'YOU', 'COME', 'HERE'];
    const tile = (x, y, w, txt, cls) => { const g = svgEl('g', {}, s); svgEl('rect', { x, y, width: w, height: 56, rx: 8, class: cls }, g); T(g, x + w / 2, y + 38, txt, cls + 't'); return g; };
    const wd = (t2) => t2.length * 13 + 26;
    let x = 850; const inT = IN.map((t2) => { const g = tile(x, 230, wd(t2), t2, 'el-in'); x += wd(t2) + 10; return g; });
    x = 850; const midT = IN.slice(1).map((t2) => { const o = t2 === 'my' ? 'YOUR' : t2 === 'me' ? 'YOU' : t2.replace('.', '').toUpperCase(), sw = t2 === 'my' || t2 === 'me'; const g = tile(x, 430, wd(o), o, sw ? 'el-sw' : 'el-mid'); x += wd(o) + 10; return g; });
    const out = svgEl('g', {}, s); svgEl('rect', { x: 860, y: 620, width: 680, height: 74, rx: 6, class: 'el-out' }, out); T(out, 880, 668, OUT.join(' '), 'el-outt', 'start');
    const labs = [['finds a key word', 200], ['swaps my for your, me for you', 400], ['echoes it back', 590]].map(([l, y]) => T(s, 860, y, l, 'el-lab', 'start'));
    const key = inT[1].querySelector('rect');
    gsap.set([inT, midT, out, labs].flat(), { opacity: 0 });
    // the teletype: each line types at a steady pace; the paper feeds up smoothly, the box never changes size
    const box = sec.querySelector('.tele4'), strip = box.querySelector('.strip'), L = [...strip.querySelectorAll('.ln2')], TXT = L.map((l) => l.textContent);
    const H = 560 - 32; L.forEach((l) => { l.dataset.full = l.textContent; });
    // a line keeps its full text in the layout (the untyped rest is hidden), so the paper never reflows
    L.forEach((l, k) => { l.innerHTML = ''; const a = document.createElement('span'), r = document.createElement('span'); r.className = 'rest'; r.textContent = TXT[k]; l.append(a, r); });
    const put = (k, n) => { const [a, r] = L[k].children; a.textContent = TXT[k].slice(0, n); r.textContent = TXT[k].slice(n); };
    const typeLine = (k, t) => { const l = L[k], full = TXT[k], o = { n: 0 }, dur = full.length / (l.classList.contains('u') ? 17 : 24);
      tl.fromTo(o, { n: 0 }, { n: full.length, duration: dur, ease: 'none', immediateRender: false, onUpdate: () => put(k, Math.round(o.n)) }, t);
      const lift = (j) => (j < 0 ? 0 : -Math.max(0, L[j].offsetTop + L[j].offsetHeight - H)), p = { v: 0 };
      tl.fromTo(p, { v: 0 }, { v: 1, duration: 0.8, ease: 'sine.inOut', immediateRender: false, onUpdate: () => { const a = lift(k - 1), c = lift(k); gsap.set(strip, { y: a + (c - a) * p.v }); } }, t - 0.2); // measured live: hidden slides have no layout
      return t + dur; };
    L.forEach((l, k) => put(k, 0));
    tl.set(strip, { y: 0 }, 0.001);
    let t = 1.0;
    for (let k = 0; k < 5; k++) t = typeLine(k, t) + 0.55;
    // the mechanism, one stage at a time
    tl.to(inT, { opacity: 1, duration: 0.3, stagger: 0.1 }, t);
    tl.to(labs[0], { opacity: 1, duration: 0.4 }, t + 0.8).set(key, { attr: { class: 'el-key' } }, t + 1.1).to(inT[1], { y: -8, duration: 0.25, yoyo: true, repeat: 1 }, t + 1.1);
    tl.to(inT[0], { opacity: 0.2, duration: 0.4 }, t + 1.9);
    tl.to(labs[1], { opacity: 1, duration: 0.4 }, t + 2.2).fromTo(midT, { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out', immediateRender: false }, t + 2.5);
    tl.to(labs[2], { opacity: 1, duration: 0.4 }, t + 3.9).fromTo(out, { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.6, immediateRender: false }, t + 4.2);
    t = typeLine(5, t + 5.0);
    // the click: the conversation goes on
    const w1 = at(tl, 1); t = w1.t + 0.4;
    tl.to([inT, midT, out, labs].flat(), { opacity: 0.35, duration: 0.6 }, w1.t);
    for (let k = 6; k < L.length; k++) t = typeLine(k, t) + 0.55;
    b.ambient = gsap.timeline({ paused: true }).to(midT.filter((g, i) => i === 0 || i === 3), { y: -6, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  /* ---------- 5 · 1966-95: a hype curve over a steady research line, panned through two winters into the thaw (the timelapse module) ---------- */
  scene('rules', (sec, tl, b) => {
    // One slow season scene, 1966 -> 1995. Five builds, one per season, that follow on by themselves (about 68 s);
    // a click skips ahead to the next season; stepping back turns the auto-advance off until the slide is entered again.
    // Schematic: the hype curve is a sketch of the mood, not a measurement (notes say so).
    const RL = RECAP.rail(sec);
    const HY = [[1960, 480], [1964, 546], [1966, 570], [1972, 576], [1974, 460], [1976, 388], [1980, 390], [1983, 498], [1986.5, 544], [1988.2, 384], [1993, 372], [1995, 388], [2000, 398]];
    const m = MODULES.timelapse(sec.querySelector('.timelapse'), {
      years: [1966, 1995],
      seasons: [
        { from: 1966, to: 1973.6, kind: 'summer', label: 'Summer: big promises' },
        { from: 1973.6, to: 1980.6, kind: 'winter', label: 'Winter: the funding froze. The maths kept going.' },
        { from: 1980.6, to: 1987.2, kind: 'summer', label: 'A short boom' },
        { from: 1987.2, to: 1993.2, kind: 'winter', label: 'Then a second winter' },
        { from: 1993.2, to: 1993.6, kind: 'thaw', label: 'The thaw: compute and data' },
        { from: 1993.6, to: 1995, kind: 'spring', label: 'The thaw: compute and data' },
      ],
      curves: [
        { label: 'Hype and funding', colour: '#F8B737', points: HY },
        { label: 'Research', colour: '#ECECEC', points: [[1960, 300], [1993.4, 300], [1994.2, 370], [1995, 500], [1996, 560]] },
      ],
      range: [240, 600],
      events: [
        { year: 1966, label: 'ELIZA' }, { year: 1970, label: 'automatic differentiation', curve: 1 }, { year: 1973, label: 'Lighthill Report' },
        { year: 1974, label: 'backprop, first described', curve: 1 }, { year: 1980, label: 'neocognitron', curve: 1 }, { year: 1982, label: 'Hopfield network', curve: 1 },
        { year: 1986, label: 'backprop, published', curve: 1 }, { year: 1987, label: 'AI computer market collapses' },
        { year: 1989, label: 'convolutional net reads digits', curve: 1 }, { year: 1992, label: 'support vector machines', curve: 1 },
      ],
      roots: [{ year: 1990.6, label: 'COMPUTE' }, { year: 1993.4, label: 'DATA' }],
      steps: [{ to: 1973.6 }, { to: 1980.6 }, { to: 1987.2 }, { to: 1993.2 }, { to: 1995 }],
      readout: false, top: 110, font: 'var(--sans)', sun: [1240, 250], /* below the rail's year labels */
      onYear: (y) => RL.year(y),
    });
    sec.appendChild(sec.querySelector('.rail')); // the rail paints above the full-frame landscape
    // the module's arrival and first season share scene step 0; module step k+1 is scene step k
    m.play(tl, (k) => (k === 0 ? { t: 0, d: 0.6 } : k === 1 ? { t: 0.6, d: tl.labels.s0 - 0.6 } : at(tl, k - 1)));
    // follow on by itself: when a season's build has finished, show the next one (not in print, not after the presenter stepped back)
    const NOAUTO = /noauto/.test(location.search) || (navigator.webdriver && !/[?&]auto/.test(location.search)); let autoOn = true; // off for screenshots and test robots; ?auto turns it back on
    Reveal.on('slidechanged', (e) => { if (e.currentSlide === sec) autoOn = true; });
    Reveal.on('fragmenthidden', () => { if (Reveal.getCurrentSlide() === sec) autoOn = false; });
    const watch = () => { if (NOAUTO || !autoOn || DECK.PRINT || Reveal.getCurrentSlide() !== sec || (b.tw && b.tw.isActive())) return;
      const i = Reveal.getIndices(), k = i.f === undefined || i.f < 0 ? 0 : i.f + 1; if (k >= 4) return;
      if (Math.abs(tl.time() - tl.labels['s' + k]) < 0.05) Reveal.nextFragment(); };
    // ambient: the module's snow and breathing heads; the watcher runs here because the engine starts and stops the ambient with the slide
    const tick = { t: 0 };
    b.ambient = gsap.timeline({ paused: true }).add(m.ambient.paused(false), 0).to(tick, { t: 1, duration: 1, ease: 'none', repeat: -1, onUpdate: watch }, 0);
  });

  /* ---------- 6 · 1986: a guess goes forward, the error goes back, and the boundary bends ---------- */
  scene('backprop', (sec, tl, b) => {
    const s = sec.querySelector('svg.bp'), LY = [[2, 140], [5, 360], [5, 560], [1, 760]];
    const pos = LY.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 470 + (i - (n - 1) / 2) * 92]));
    const E = []; for (let l = 0; l < 3; l++) pos[l].forEach((p) => pos[l + 1].forEach((q) => E.push([l, p, q])));
    seed = 9; const ew = E.map(() => 1 + rnd() * 2);
    const edges = E.map(([l, [x1, y1], [x2, y2]], i) => svgEl('line', { x1, y1, x2, y2, class: 'bp-e', 'stroke-width': ew[i] }, s));
    const nodes = pos.flat().map(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 20, class: 'bp-n' }, s));
    T(s, 140, 690, 'inputs', 'bp-t'); T(s, 460, 760, 'hidden layers', 'bp-t'); T(s, 760, 560, 'output', 'bp-t');
    // the plot: one kind of point inside, the other all around it
    const X0 = 960, Y0 = 200, SZ = 560, cx = X0 + SZ / 2, cy = Y0 + SZ / 2;
    svgEl('rect', { x: X0, y: Y0, width: SZ, height: SZ, rx: 8, class: 'pc-box' }, s);
    seed = 21; const pts = []; for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = rnd() * 95; pts.push(svgEl('circle', { cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a) * 0.8, r: 11, class: 'pc-a' }, s)); }
    for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, r = 170 + rnd() * 80; pts.push(svgEl('circle', { cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a) * 0.85, r: 11, class: 'pc-b' }, s)); }
    const K = 60, bnd = svgEl('path', { class: 'bp-b' }, s), B = { k: 0 };
    const shape = () => { const k = B.k, d = []; for (let i = 0; i <= K; i++) { const t = i / K, lx = X0 + 30 + t * (SZ - 60), ly = Y0 + SZ - 40 - t * (SZ - 80), a = t * 6.283 - 1.2, ex = cx + 140 * Math.cos(a), ey = cy + 120 * Math.sin(a);
      d.push(`${i ? 'L' : 'M'}${(lx + (ex - lx) * k).toFixed(1)} ${(ly + (ey - ly) * k).toFixed(1)}`); } bnd.setAttribute('d', d.join(' ') + (k > 0.98 ? 'Z' : '')); bnd.classList.toggle('done', k > 0.98); };
    shape();
    const link = svgEl('path', { d: `M780 470 C 860 470 880 ${cy} ${X0 - 8} ${cy}`, class: 'bp-link' }, s);
    const fwd = [0, 1, 2, 3, 4].map(() => svgEl('circle', { r: 9, class: 'bp-f', opacity: 0 }, s)), back = [0, 1, 2, 3, 4].map(() => svgEl('circle', { r: 9, class: 'bp-r', opacity: 0 }, s));
    const paths = [[0, 2, 7, 12], [1, 4, 8, 12], [0, 5, 10, 12], [1, 6, 9, 12], [0, 3, 11, 12]].map((ix) => ix.map((j) => pos.flat()[j]));
    const run = (dots, rev, t, cls) => dots.forEach((d, i) => { const p = rev ? [...paths[i]].reverse() : paths[i]; tl.set(d, { attr: { opacity: 1, cx: p[0][0], cy: p[0][1] } }, t); p.slice(1).forEach((q, j) => tl.to(d, { attr: { cx: q[0], cy: q[1] }, duration: 0.25, ease: 'none' }, t + j * 0.25)); tl.set(d, { attr: { opacity: 0 } }, t + (p.length - 1) * 0.25); });
    gsap.set([edges, nodes, pts, bnd, link].flat(), { opacity: 0 });
    tl.to(edges, { opacity: 1, duration: 0.2, stagger: 0.008 }, 0.5).to(nodes, { opacity: 1, duration: 0.2, stagger: 0.04 }, 0.7).to(pts, { opacity: 1, duration: 0.2, stagger: 0.02 }, 1.2);
    const outN = nodes[nodes.length - 1];
    for (let it = 0; it < 5; it++) { const t = 2.4 + it * 1.9;
      run(fwd, false, t, 'f'); if (it === 0) tl.to([bnd, link], { opacity: 1, duration: 0.3 }, t + 0.8);
      tl.to(outN, { attr: { class: 'bp-n bad' }, duration: 0.01 }, t + 0.8).to(outN, { attr: { class: 'bp-n' }, duration: 0.01 }, t + 1.0);
      run(back, true, t + 0.9, 'r');
      tl.to(edges, { attr: { 'stroke-width': (i) => 1 + ((i * 7 + it * 3) % 5) * 0.8 }, duration: 0.5 }, t + 1.2);
      tl.to(B, { k: (it + 1) / 5, duration: 0.6, ease: 'power2.out', onUpdate: shape }, t + 1.2); }
    const amb = gsap.timeline({ paused: true }), af = gsap.timeline({ repeat: -1 });
    fwd.forEach((d, i) => { const p = paths[i]; af.set(d, { attr: { opacity: 1, cx: p[0][0], cy: p[0][1] } }, i * 0.4); p.slice(1).forEach((q, j) => af.to(d, { attr: { cx: q[0], cy: q[1] }, duration: 0.35, ease: 'none' }, i * 0.4 + j * 0.35)); af.set(d, { attr: { opacity: 0 } }, i * 0.4 + 1.05); });
    amb.add(af, 0).to(bnd, { scale: 1.02, transformOrigin: `${cx}px ${cy}px`, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0); b.ambient = amb;
  });

  /* ---------- 7 · 1998: a handwritten digit read through stacked feature maps ---------- */
  scene('lenet', (sec, tl, b) => {
    const s = sec.querySelector('svg.ln98'), dig = svgEl('path', { d: 'M150 420 C 190 360 290 360 300 420 C 310 470 230 490 220 500 C 300 505 330 560 300 610 C 270 660 180 660 150 620', class: 'ln-dig' }, s);
    svgEl('rect', { x: 110, y: 340, width: 240, height: 340, rx: 8, class: 'ln-pad' }, s);
    const maps = [], L = [[6, 470, 90, 26], [16, 700, 60, 14], [1, 900, 0, 0]];
    for (let i = 0; i < 6; i++) maps.push(svgEl('rect', { x: 430 + i * 14, y: 400 + i * 22, width: 120, height: 120, rx: 4, class: 'ln-map' }, s));
    for (let i = 0; i < 16; i++) maps.push(svgEl('rect', { x: 660 + (i % 4) * 10, y: 380 + i * 18, width: 70, height: 70, rx: 3, class: 'ln-map2' }, s));
    // what a map responds to: short strokes in the front amber map, a half-loop in the front pink one
    const ico = [svgEl('path', { d: 'M512 536 q 14 -26 34 -16 M552 560 q 18 6 24 30 M506 588 q 20 12 40 -4', class: 'ln-ico' }, s), svgEl('path', { d: 'M705 690 a 18 18 0 1 1 36 0', class: 'ln-ico' }, s)];
    const col = []; for (let i = 0; i < 24; i++) col.push(svgEl('circle', { cx: 900, cy: 300 + i * 22, r: 7, class: 'ln-u' }, s));
    const outs = []; for (let d = 0; d < 10; d++) { const g = svgEl('g', {}, s); svgEl('rect', { x: 1020, y: 250 + d * 52, width: 0, height: 36, rx: 4, class: d === 3 ? 'ln-bar on' : 'ln-bar' }, g); T(g, 1000, 278 + d * 52, String(d), d === 3 ? 'ln-dt on' : 'ln-dt', 'end'); outs.push(g); }
    T(s, 230, 770, 'pixels', 'bp-t'); T(s, 530, 770, 'strokes', 'bp-t'); T(s, 720, 770, 'shapes', 'bp-t'); T(s, 1080, 800, 'which digit', 'bp-t');
    const W = [0.05, 0.02, 0.08, 0.92, 0.03, 0.11, 0.02, 0.06, 0.17, 0.04];
    const len = DECK.strokeLength(dig); dig.style.strokeDasharray = `${len} ${len}`;
    gsap.set([maps, col, outs, ico].flat(), { opacity: 0 });
    tl.fromTo(dig, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut' }, 0.5);
    tl.to(maps.slice(0, 6), { opacity: 1, duration: 0.25, stagger: 0.12 }, 2).to(maps.slice(6), { opacity: 1, duration: 0.2, stagger: 0.05 }, 2.8).to(col, { opacity: 1, duration: 0.1, stagger: 0.02 }, 3.8).to(outs, { opacity: 1, duration: 0.2, stagger: 0.04 }, 4.3);
    outs.forEach((g, d) => tl.to(g.querySelector('rect'), { attr: { width: W[d] * 400 }, duration: 0.7, ease: 'power2.out' }, 4.6));
    tl.to(ico[0], { opacity: 1, duration: 0.3 }, 2.8).to(ico[1], { opacity: 1, duration: 0.3 }, 3.6);
    const amb = gsap.timeline({ paused: true });
    amb.fromTo(maps, { strokeOpacity: 1 }, { strokeOpacity: 0.3, duration: 0.6, yoyo: true, repeat: -1, stagger: { each: 0.06, from: 'start' }, ease: 'sine.inOut' }, 0).to(col, { attr: { r: 9 }, duration: 0.4, yoyo: true, repeat: -1, stagger: { each: 0.05, from: 'random' } }, 0);
    b.ambient = amb;
  });

  /* ---------- 8 · 2012: the network keeps getting deeper; on a large image test, its error drops ---------- */
  scene('deep', (sec, tl, b) => {
    const s = sec.querySelector('svg.dp'), CY = 480, B = 52, P = { x: 80, y: 330, w: 300 };
    // the input: a real photo (CC0); a scanner reads it, then carries on through the layers
    svgEl('image', { href: 'media/photo/orange-tabby-cat-1200.jpg', x: P.x, y: P.y, width: P.w, height: P.w, class: 'dp-photo' }, s);
    const photo = s.lastChild; svgEl('rect', { x: P.x, y: P.y, width: P.w, height: P.w, rx: 4, class: 'dp-frame' }, s);
    const ptxt = T(s, P.x + P.w / 2, 700, 'a photo', 'bp-t');
    const ic = (g, d) => svgEl('path', { d, class: 'dp-ic' }, g);
    const EDGE = (g, cx, cy, k) => { const a = [0, 45, 90, 135, 20, 115][k % 6] * Math.PI / 180, dx = 15 * Math.cos(a), dy = 15 * Math.sin(a); ic(g, `M${cx - dx} ${cy - dy} L${cx + dx} ${cy + dy}`); };
    const PART = (g, cx, cy, k) => ic(g, [
      `M${cx - 16} ${cy} Q${cx} ${cy - 13} ${cx + 16} ${cy} Q${cx} ${cy + 13} ${cx - 16} ${cy} Z M${cx - 3} ${cy} a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0`,
      `M${cx - 13} ${cy + 13} L${cx - 2} ${cy - 14} L${cx + 13} ${cy + 13}`,
      `M${cx - 9} ${cy - 6} L${cx + 9} ${cy - 6} L${cx} ${cy + 6} Z`,
      `M${cx - 16} ${cy - 7} L${cx + 16} ${cy - 3} M${cx - 16} ${cy + 1} L${cx + 16} ${cy + 1} M${cx - 16} ${cy + 9} L${cx + 16} ${cy + 5}`][k % 4]);
    const OBJ = (g, cx, cy, k) => ic(g, [
      `M${cx - 13} ${cy + 4} a13 12 0 1 0 26 0 a13 12 0 1 0 -26 0 M${cx - 12} ${cy - 2} L${cx - 11} ${cy - 16} L${cx - 3} ${cy - 8} M${cx + 12} ${cy - 2} L${cx + 11} ${cy - 16} L${cx + 3} ${cy - 8}`,
      `M${cx - 14} ${cy + 14} V${cy - 2} L${cx} ${cy - 15} L${cx + 14} ${cy - 2} V${cy + 14} Z`,
      `M${cx} ${cy + 15} V${cy + 2} M${cx - 11} ${cy - 5} a11 10 0 1 0 22 0 a11 10 0 1 0 -22 0`][k % 3]);
    const GRP = [{ xs: [440, 504, 568, 632], n: 6, cls: 'dp-c1', f: EDGE, lab: 'edges' }, { xs: [730, 794, 858], n: 4, cls: 'dp-c2', f: PART, lab: 'parts' }, { xs: [960, 1024], n: 3, cls: 'dp-c3', f: OBJ, lab: 'objects' }];
    const cols = [], labs = [], arrows = []; let k = 0;
    GRP.forEach((G, gi) => { G.xs.forEach((x, ci) => { const g = svgEl('g', {}, s); for (let r = 0; r < G.n; r++) { const y = CY + (r - (G.n - 1) / 2) * 64 - B / 2, hit = gi === 2 && ci === 0 && r === 1;
        svgEl('rect', { x, y, width: B, height: B, rx: 7, class: G.cls + (hit ? ' dp-hit' : '') }, g); G.f(g, x + B / 2, y + B / 2, gi === 2 ? (hit ? 0 : 1 + ((r + ci) % 2)) : k++ + ci); }
      g.dataset.x = x + B / 2; cols.push(g); });
      const cx = (G.xs[0] + G.xs[G.xs.length - 1] + B) / 2; labs.push(T(s, cx, 760, G.lab, 'bp-t'));
      if (gi < 2) { const nx = GRP[gi + 1].xs, ax = (cx + (nx[0] + nx[nx.length - 1] + B) / 2) / 2; arrows.push(svgEl('path', { d: `M${ax - 26} 752 H${ax + 20} M${ax + 10} 743 L${ax + 22} 752 L${ax + 10} 761`, class: 'dp-arr' }, s)); } });
    const scan = svgEl('g', {}, s); svgEl('rect', { x: -30, y: 300, width: 60, height: 360, class: 'dp-glow' }, scan); svgEl('rect', { x: -3, y: 290, width: 6, height: 380, rx: 3, class: 'dp-scan' }, scan);
    // the result, lower is better
    const X0 = 1130, SC = 12, head = T(s, X0, 330, 'ImageNet 2012: error', 'dp-h', 'start'); const low = T(s, X0, 372, 'lower is better ↓', 'dp-low', 'start');
    const bars = [['next best entry', 26.2, 'dp-b2', 'dp-v2'], ['deep network (AlexNet)', 15.3, 'dp-b1', 'dp-v']].map(([l, v, c, vc], i) => { const g = svgEl('g', {}, s); T(g, X0, 450 + i * 150, l, i ? 'dp-l1' : 'dp-l', 'start');
      const r = svgEl('rect', { x: X0, y: 470 + i * 150, width: 0, height: 56, rx: 6, class: c }, g), t2 = T(g, X0 + 10, 510 + i * 150, '', vc, 'start'); return { g, r, t2, v }; });
    gsap.set([photo, ptxt, cols, labs, arrows, scan, low, head, bars.map((x) => x.g)].flat(), { opacity: 0 });
    tl.to([photo, ptxt], { opacity: 1, duration: 0.5 }, 0.5);
    // the sweep: across the photo, then column by column; each column lights as the scanner reaches it
    const sx = { x: P.x }, xEnd = 1090;
    tl.set(scan, { opacity: 1 }, 1.2).fromTo(sx, { x: P.x }, { x: xEnd, duration: 4.2, ease: 'none', immediateRender: false, onUpdate: () => scan.setAttribute('transform', `translate(${sx.x} 0)`) }, 1.2).to(scan, { opacity: 0.8, duration: 0.3 }, 5.4);
    const tAt = (x) => 1.2 + 4.2 * (x - P.x) / (xEnd - P.x);
    cols.forEach((c) => tl.fromTo(c, { opacity: 0, scale: 0.85, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, tAt(+c.dataset.x) - 0.1));
    labs.forEach((l, gi) => tl.to(l, { opacity: 1, duration: 0.3 }, tAt(GRP[gi].xs[GRP[gi].xs.length - 1]) + 0.2));
    arrows.forEach((a, gi) => tl.to(a, { opacity: 1, duration: 0.3 }, tAt(GRP[gi + 1].xs[0]) - 0.2));
    bars.forEach((x, i) => { const o = { v: 0 }; tl.to(x.g, { opacity: 1, duration: 0.2 }, 5.8 + i * 1.2).fromTo(o, { v: 0 }, { v: x.v, duration: 0.9, ease: 'power2.out', immediateRender: false, onUpdate: () => { x.r.setAttribute('width', o.v * SC); x.t2.setAttribute('x', X0 + 12 + o.v * SC); x.t2.textContent = o.v.toFixed(1) + '%'; } }, 6 + i * 1.2); });
    tl.to(head, { opacity: 1, duration: 0.4 }, 5.6).to(low, { opacity: 1, duration: 0.4 }, 8.4);
    // ambient: the scanner keeps reading, left to right, once the build's own sweep is done (it never touches opacity)
    const ax = { x: P.x };
    b.ambient = gsap.timeline({ paused: true }).fromTo(ax, { x: P.x }, { x: xEnd, duration: 3.6, repeat: -1, repeatDelay: 0.8, ease: 'none', onUpdate: () => tl.time() >= 5.7 && scan.setAttribute('transform', `translate(${ax.x} 0)`) });
  });

  /* ---------- 9 · 2016: Game 2, played from the published record; move 37; how AlphaGo learned ---------- */
  scene('go', (sec, tl, b) => {
    // AlphaGo (Black) v Lee Sedol (White), 10 Mar 2016, 211 moves, B+R. Record: CWI Go archive (see SOURCES.md #2016)
    const REC = 'pddpcdqpopoqnqpqcnfqmpqnicdjpoqocpcqbqcobpbodobndqepdrcmjpcgedqfqepfndpiojoinjmhgpgqdndmfohphoeoenfnemelfmgnflgoekdkdlclehdipjqirfrgkdhnomrerdsffigkhminhlkokpgcdfidjcgedgcfchbhdhbihdhegdfdhcfeecghfcgiiihkikilimijjljjifkmklljlklolikjcicjmjnrmrlqlpmqnplrlmkhhgqcqdrcpcsdggcebdqbhijghjobpbpanbdeeegjhhejnfmfmerkfhelnhnglglhmgogkgnijhnakimijincmbodmcockrmsioipjojnirhrqlrlqmrmaobmlnknmobeaeafadmalaoaddbglbpnonercrfpiqhqqjrjks', N = 19, G = 25, O = 30, bw = O * 2 + G * (N - 1);
    const s = sec.querySelector('svg.gob'), board = svgEl('g', {}, s); svgEl('rect', { x: 0, y: 0, width: bw, height: bw, rx: 10, class: 'go-wood' }, board);
    for (let i = 0; i < N; i++) { svgEl('line', { x1: O, y1: O + i * G, x2: O + (N - 1) * G, y2: O + i * G, class: 'go-l' }, board); svgEl('line', { x1: O + i * G, y1: O, x2: O + i * G, y2: O + (N - 1) * G, class: 'go-l' }, board); }
    [3, 9, 15].forEach((a) => [3, 9, 15].forEach((c) => svgEl('circle', { cx: O + a * G, cy: O + c * G, r: 4, class: 'go-hoshi' }, board)));
    // replay with captures, so the board is the real one at every move
    const grid = Array.from({ length: N }, () => Array(N).fill(-1)), M = [];
    const nbr = (x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, c]) => a >= 0 && c >= 0 && a < N && c < N);
    const group = (x, y) => { const col = M[grid[y][x]].c, seen = new Set([x + ',' + y]), st = [[x, y]], g = []; let lib = 0; const libs = new Set();
      while (st.length) { const [a, c] = st.pop(); g.push([a, c]); nbr(a, c).forEach(([u, v]) => { const k = grid[v][u]; if (k < 0) libs.add(u + ',' + v); else if (M[k].c === col && !seen.has(u + ',' + v)) { seen.add(u + ',' + v); st.push([u, v]); } }); }
      return [g, libs.size]; };
    for (let i = 0; i < REC.length / 2; i++) { const x = REC.charCodeAt(2 * i) - 97, y = REC.charCodeAt(2 * i + 1) - 97, c = i % 2; M.push({ x, y, c, cap: [] }); grid[y][x] = i;
      nbr(x, y).forEach(([u, v]) => { const k = grid[v][u]; if (k >= 0 && M[k].c !== c) { const [g, l] = group(u, v); if (l === 0) g.forEach(([a, d]) => { M[i].cap.push(grid[d][a]); grid[d][a] = -1; }); } }); }
    const stones = M.map((m) => svgEl('circle', { cx: O + m.x * G, cy: O + m.y * G, r: 11.5, class: m.c ? 'go-w' : 'go-b' }, board));
    const last = svgEl('circle', { r: 5, class: 'go-last' }, board), r37 = M[36], ring = svgEl('circle', { cx: O + r37.x * G, cy: O + r37.y * G, r: 19, class: 'go-ring' }, board);
    const cnt = sec.querySelector('.go-cnt'), lab37 = sec.querySelector('.go-37'), end = sec.querySelector('.go-end'), sides = [...sec.querySelectorAll('.go-side')], head = sec.querySelector('.go-head');
    const score = [sec.querySelector('.go-sl'), sec.querySelector('.go-sr')], RES = [0, 0, 0, 1, 0];
    const pips = RES.map((w, i) => { const d = document.createElement('div'); d.className = 'go-pip'; d.textContent = i + 1; score[w].appendChild(d); return d; });
    gsap.set([stones, ring, last, lab37, end, pips, cnt].flat(), { opacity: 0 });
    const C = { n: 0 }, show = () => { cnt.textContent = 'move ' + Math.max(1, Math.round(C.n)); };
    const play = (i, t) => { const m = M[i]; tl.fromTo(stones[i], { opacity: 0, scale: 1.7, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.12, immediateRender: false }, t);
      tl.set(last, { attr: { cx: O + m.x * G, cy: O + m.y * G }, opacity: 1, fill: m.c ? '#111' : '#F4F1EA' }, t); m.cap.forEach((k) => tl.to(stones[k], { opacity: 0, duration: 0.1 }, t + 0.06)); };
    tl.to(cnt, { opacity: 1, duration: 0.3 }, 0.6);
    for (let i = 0; i < 36; i++) play(i, 0.8 + i * 0.09);
    tl.fromTo(C, { n: 1 }, { n: 36, duration: 35 * 0.09, ease: 'none', onUpdate: show, immediateRender: false }, 0.8);
    const t37 = 0.8 + 36 * 0.09 + 0.5; play(36, t37); tl.set(C, { n: 37, onComplete: show }, t37).call(show, null, t37 + 0.01);
    tl.fromTo(ring, { opacity: 0, attr: { r: 40 } }, { opacity: 1, attr: { r: 19 }, duration: 0.5, immediateRender: false }, t37 + 0.2).to(lab37, { opacity: 1, duration: 0.4 }, t37 + 0.6);
    // click 1: the rest of the game, to the resignation
    const w1 = at(tl, 1), D = 0.034;
    tl.to(lab37, { opacity: 0, duration: 0.3 }, w1.t);
    for (let i = 37; i < M.length; i++) play(i, w1.t + 0.3 + (i - 37) * D);
    const tEnd = w1.t + 0.3 + (M.length - 38) * D;
    tl.fromTo(C, { n: 37 }, { n: M.length, duration: tEnd - w1.t - 0.3, ease: 'none', onUpdate: show, immediateRender: false }, w1.t + 0.3);
    tl.to(last, { opacity: 0, duration: 0.3 }, tEnd + 0.4).to(end, { opacity: 1, duration: 0.5 }, tEnd + 0.4);
    pips.forEach((p, i) => tl.fromTo(p, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, tEnd + 1.0 + i * 0.35));
    // click 2: how it learned
    const w2 = at(tl, 2), L = sec.querySelector('svg.go2');
    const box = (x, y, w, h, cls) => svgEl('rect', { x, y, width: w, height: h, rx: 8, class: cls }, L);
    const mini = []; for (let k = 0; k < 6; k++) { const g = svgEl('g', {}, L); svgEl('rect', { x: 0, y: 0, width: 64, height: 64, rx: 5, class: 'go2-mini' }, g); for (let q2 = 0; q2 < 9; q2++) { const a = (k * 7 + q2 * 5) % 17 + 1, c = (k * 11 + q2 * 3) % 17 + 1; svgEl('circle', { cx: a * 3.4, cy: c * 3.4, r: 2.6, class: q2 % 2 ? 'go2-sw' : 'go2-sb' }, g); } mini.push(g); }
    const tMini = T2(L, 395, 170, 'expert|games', 'go2-t'), tMini2 = T2(L, 395, 446, '30 million|positions', 'go2-s', 'middle', 28);
    const pol = svgEl('g', {}, L); for (let k = 0; k < 13; k++) pol.appendChild(box(530 + k * 14, 262 + k * 4, 10, 170 - k * 8, 'go2-layer'));
    const tPol = T2(L, 620, 170, 'policy|network', 'go2-t'), tPol2 = T(L, 620, 474, '13 layers', 'go2-s');
    const heat = svgEl('g', {}, L); for (let a = 0; a < 19; a++) for (let c = 0; c < 19; c++) { const d = Math.hypot(a - 14, c - 9), v = Math.max(0.06, Math.exp(-d * d / 6)); svgEl('rect', { x: 800 + a * 11, y: 250 + c * 11, width: 9.5, height: 9.5, rx: 2, class: 'go2-h', opacity: Math.min(1, v).toFixed(2) }, heat); }
    const tHeat = T2(L, 904, 170, 'which moves|to try', 'go2-t'), tHeat2 = T(L, 904, 474, '361 points', 'go2-s');
    const val = svgEl('g', {}, L); for (let k = 0; k < 13; k++) val.appendChild(box(1130 + k * 10, 285 + k * 3, 7, 120 - k * 6, 'go2-layer2'));
    const gauge = svgEl('g', {}, L); gauge.appendChild(box(1310, 330, 180, 34, 'go2-gb')); const gfill = gauge.appendChild(box(1310, 330, 126, 34, 'go2-gf'));
    const tVal = T2(L, 1200, 170, 'value|network', 'go2-t'), tVal2 = T(L, 1400, 410, 'who is ahead', 'go2-s');
    const arrows = [[450, 345, 515, 345], [730, 345, 790, 345], [1018, 345, 1120, 345], [1262, 347, 1300, 347]].map(([a, c, d, e]) => svgEl('path', { d: `M${a} ${c} L${d} ${e}`, class: 'go2-ar' }, L));
    // the search: one path goes down; policy keeps few branches, value scores where they lead
    const TR = svgEl('g', {}, L), nodes = [], edges = [], keep = [2, 1, 3, 2]; const path = [[920, 556]];
    for (let d = 0; d < 4; d++) { const [px, py] = path[d], kids = []; for (let k = 0; k < 5; k++) { const x = px + (k - 2) * (220 - d * 40), y = py + 76; edges.push([d, k, svgEl('line', { x1: px, y1: py, x2: x, y2: y, class: 'go2-e' }, TR)]); nodes.push([d, k, svgEl('circle', { cx: x, cy: y, r: 13, class: 'go2-n' }, TR)]); kids.push([x, y]); } path.push(kids[keep[d]]); }
    svgEl('circle', { cx: 920, cy: 556, r: 15, class: 'go2-n go2-on' }, TR);
    const tTree = T(L, 920, 528, 'search: look ahead along the likely moves', 'go2-t');
    const leaf = T(L, path[4][0] + 30, path[4][1] + 8, 'Black ahead', 'go2-s', 'start');
    const parts = [mini, tMini, tMini2, pol, tPol, tPol2, heat, tHeat, tHeat2, val, gauge, tVal, tVal2, arrows, TR, tTree, leaf].flat();
    gsap.set(parts, { opacity: 0 }); gsap.set(nodes.map((n) => n[2]).concat(edges.map((e) => e[2])), { opacity: 0 });
    tl.to([end, pips, cnt, sides, head].flat(), { opacity: 0, duration: 0.4 }, w2.t).to(s, { x: -505, y: 0, scale: 0.42, transformOrigin: '0 0', duration: 1.0, ease: 'power2.inOut' }, w2.t + 0.2);
    tl.to([tMini, tMini2], { opacity: 1, duration: 0.4 }, w2.t + 1.0);
    mini.forEach((g, k) => tl.fromTo(g, { opacity: 0, x: 300, y: 250 }, { opacity: 1, x: 350 + (k % 3) * 12, y: 300 + (k % 3) * 12, duration: 0.5, ease: 'power2.out', immediateRender: false }, w2.t + 1.2 + k * 0.18));
    tl.to(arrows[0], { opacity: 1, duration: 0.3 }, w2.t + 2.2).to([pol, tPol, tPol2], { opacity: 1, duration: 0.4 }, w2.t + 2.3);
    tl.fromTo(pol.children, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.06, immediateRender: false }, w2.t + 2.3);
    tl.to(arrows[1], { opacity: 1, duration: 0.3 }, w2.t + 3.3).to([heat, tHeat, tHeat2], { opacity: 1, duration: 0.5 }, w2.t + 3.4);
    tl.to(arrows[2], { opacity: 1, duration: 0.3 }, w2.t + 4.2).to([val, gauge, tVal, tVal2, arrows[3]], { opacity: 1, duration: 0.5 }, w2.t + 4.3);
    tl.fromTo(gfill, { attr: { width: 0 } }, { attr: { width: 126 }, duration: 0.8, immediateRender: false }, w2.t + 4.6);
    tl.to([TR, tTree], { opacity: 1, duration: 0.4 }, w2.t + 5.4);
    for (let d = 0; d < 4; d++) { const t = w2.t + 5.8 + d * 0.9;
      edges.filter((e) => e[0] === d).forEach(([, k, e]) => tl.to(e, { opacity: k === keep[d] ? 1 : 0.18, duration: 0.3 }, t));
      nodes.filter((n) => n[0] === d).forEach(([, k, n]) => { tl.to(n, { opacity: k === keep[d] ? 1 : 0.18, duration: 0.3 }, t); if (k === keep[d]) tl.call(() => {}, null, t); });
      edges.filter((e) => e[0] === d && e[1] === keep[d]).forEach(([, , e]) => tl.set(e, { attr: { class: 'go2-e go2-on' } }, t + 0.4));
      nodes.filter((n) => n[0] === d && n[1] === keep[d]).forEach(([, , n]) => tl.set(n, { attr: { class: 'go2-n go2-on' } }, t + 0.4)); }
    tl.to(leaf, { opacity: 1, duration: 0.4 }, w2.t + 9.6);
    b.ambient = gsap.timeline({ paused: true }).to(ring, { attr: { 'stroke-width': 7 }, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });

  /* ---------- 11 · 2022: everyone's chat window; a question goes out in real time; then the vocabulary arrives ---------- */
  scene('chat22', (sec, tl, b) => {
    // One chat window grows up, a click per year (2022 -> 2026); product names join in the year each went public; the 2026 step is the pull-back to the console.
    // Schematic interface; every year's features are sourced in the notes (SOURCES.md #chat-2022-26).
    const E = [0, 1, 2, 3, 4].map((k) => at(tl, k));
    /* the rail's marker moves 2022 -> 2026, one year per click: data-year-pins on the section */
    const pills = [...sec.querySelectorAll('.lg')], conn = sec.querySelector('svg.lgc'), win = sec.querySelector('.cw');
    const wr = { x: 760, y: 170, w: 600, h: 600 };
    const links = pills.map((l, i) => { const x = parseFloat(l.style.left) + 75 + 40, y = parseFloat(l.style.top) + 32, ey = wr.y + 110 + i * 84;
      return svgEl('path', { d: `M${x} ${y} C ${x + 70} ${y} ${wr.x - 70} ${ey} ${wr.x} ${ey}`, class: 'lgl' }, conn); });
    gsap.set([pills, links].flat(), { opacity: 0 });
    const PILL = [[0, 0.6], [0, 7.4], [1, 0.6], [1, 0.9], [2, 0.9], [3, 0.6]]; // [era, delay]: ChatGPT, Perplexity (Dec 2022), Claude, Bard, Le Chat, DeepSeek
    PILL.forEach(([e, d], i) => tl.fromTo([pills[i], links[i]], { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: false }, E[e].t + d));
    const gem = sec.querySelector('.lg-gem'), gN1 = gem.querySelector('.n1'), gN2 = gem.querySelector('.n2');
    gsap.set(gN2, { opacity: 0 });
    tl.to(gN1, { opacity: 0, duration: 0.3 }, E[2].t + 0.6).to(gN2, { opacity: 1, duration: 0.3 }, E[2].t + 0.8);
    // window parts
    const mk = (cls, html, css, parent = win) => { const d = document.createElement('div'); d.className = 'cwx ' + cls; d.innerHTML = html; Object.assign(d.style, css); parent.appendChild(d); return d; };
    const ICO = { clip: '<svg viewBox="0 0 24 24"><path d="M16 7l-7.5 7.5a2.5 2.5 0 0 0 3.5 3.5L19.5 10a4.5 4.5 0 0 0-6.4-6.4L5.6 11.1a6.5 6.5 0 0 0 9.2 9.2L21 14"/></svg>',
      globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
      code: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
      mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' };
    const bar = mk('cw-in', '<span class="ph">Ask anything</span><span class="ic"></span>', {});
    const ic = bar.querySelector('.ic'), icons = ['clip', 'globe', 'code', 'mic'].map((k) => { const s = document.createElement('i'); s.innerHTML = ICO[k]; ic.appendChild(s); return s; });
    const model = mk('cw-model', 'model <svg class="sym sym-s" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>', {}, bar);
    gsap.set([...icons, model], { opacity: 0 });
    const q = sec.querySelector('.cw-q'), st = sec.querySelector('.cw-st'), dots = sec.querySelector('.cw-dots'), rep = sec.querySelector('.cw-r');
    gsap.set([q, st, dots], { opacity: 0 });
    const type = (elt, text, t, dur) => { elt.textContent = ''; const sp = document.createElement('span'); elt.appendChild(sp); const o = { n: 0 };
      tl.fromTo(o, { n: 0 }, { n: text.length, duration: dur, ease: 'none', immediateRender: false, onUpdate: () => { sp.textContent = text.slice(0, Math.round(o.n)); } }, t); return sp; };
    const era = []; // per-era parts, faded out when the next year starts
    const show = (els, t, d = 0.3) => tl.fromTo(els, { opacity: 0 }, { opacity: 1, duration: d, immediateRender: false }, t);
    // 2022: text only; fast and confident; one invented reference; a photo can't get in; 100 million users
    const t0 = E[0].t;
    tl.fromTo(win, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, immediateRender: false }, 0.3);
    show(q, t0 + 1.3);
    const r22 = mk('bub ai cw-r22', '', { left: '30px', top: '190px', width: '520px' }); gsap.set(r22, { opacity: 0 });
    show(r22, t0 + 1.9, 0.15);
    const R22 = 'Sure! Use background, methods, results, discussion, as Hartwell & Moss (2019) recommend.', ci = R22.indexOf('Hartwell');
    const o22 = { n: 0 }, a22 = document.createElement('span'), c22 = document.createElement('span'), z22 = document.createElement('span'); c22.className = 'cite'; r22.append(a22, c22, z22);
    tl.fromTo(o22, { n: 0 }, { n: R22.length, duration: 1.3, ease: 'none', immediateRender: false, onUpdate: () => { const n = Math.round(o22.n); a22.textContent = R22.slice(0, Math.min(n, ci)); c22.textContent = R22.slice(ci, Math.min(n, ci + 21)); z22.textContent = R22.slice(ci + 21, n); } }, t0 + 2.0);
    tl.fromTo(c22, { '--bad': 0 }, { '--bad': 1, duration: 0.4, immediateRender: false }, t0 + 4.0);
    const photo = mk('cw-photo', '<i></i><i></i><i></i>', { left: '-330px', top: '470px' }); gsap.set(photo, { opacity: 0 });
    tl.fromTo(photo, { opacity: 1, x: 0, y: 0, rotate: -8 }, { x: 300, y: 40, rotate: 4, duration: 0.6, ease: 'power2.in', immediateRender: false }, t0 + 5.0)
      .to(photo, { x: 170, y: -40, rotate: -22, duration: 0.5, ease: 'power2.out' }, t0 + 5.6).to(photo, { opacity: 0, y: 60, duration: 0.5, ease: 'power2.in' }, t0 + 6.1);
    const cnt = sec.querySelector('.c22'), num = cnt.querySelector('b'), on = { v: 0 }; gsap.set(cnt, { opacity: 0 });
    show(cnt, t0 + 4.8); tl.fromTo(on, { v: 0 }, { v: 100, duration: 1.6, ease: 'power2.out', immediateRender: false, onUpdate: () => { num.textContent = Math.round(on.v) + ' million'; } }, t0 + 4.8);
    era[0] = [r22, cnt];
    // 2023: photo in, browsing, code that runs, a custom assistant
    const t1 = E[1].t;
    tl.to(era[0], { opacity: 0, duration: 0.4 }, t1);
    show([icons[0], icons[1], icons[2], model], t1 + 0.2);
    const thumb = mk('cw-photo cw-thumb', '<i></i><i></i><i></i>', { left: '-10px', top: '62px' }); gsap.set(thumb, { opacity: 0 });
    tl.fromTo(thumb, { opacity: 0, x: -60, y: 420 }, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out', immediateRender: false }, t1 + 0.9);
    const brow = mk('cw-chip cw-brow', ICO.globe + '<span>browsing</span>', { left: '30px', top: '180px' }); gsap.set(brow, { opacity: 0 });
    show(brow, t1 + 1.6); tl.fromTo(brow.querySelector('svg'), { rotate: 0 }, { rotate: 360, duration: 1.4, ease: 'none', immediateRender: false }, t1 + 1.6); tl.to(brow, { opacity: 0, duration: 0.3 }, t1 + 3.0);
    const r23 = mk('bub ai cw-r23', '<b>From your photo:</b><br>1 · Background<br>2 · Methods<br>3 · Results', { left: '30px', top: '180px', width: '300px' }); gsap.set(r23, { opacity: 0 });
    show(r23, t1 + 3.1, 0.4);
    const code = mk('cw-code', '<div class="ln"><span><svg class="sym sym-f" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg></span> plot(results)</div><div class="ch"><i></i><i></i><i></i><i></i></div>', { left: '350px', top: '180px' }); gsap.set(code, { opacity: 0 });
    show(code, t1 + 4.0); tl.fromTo(code.querySelectorAll('.ch i'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, stagger: 0.12, transformOrigin: '50% 100%', ease: 'power2.out', immediateRender: false }, t1 + 4.6);
    const gpt = mk('cw-side', '<i class="av"></i><b>Paper helper</b><span>custom GPT</span>', { left: '1390px', top: '230px' }, sec); gsap.set(gpt, { opacity: 0 });
    tl.fromTo(gpt, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5, immediateRender: false }, t1 + 5.6);
    era[1] = [thumb, r23, code, gpt];
    // 2024: you speak and it answers as you talk; it thinks first; the answer carries citations
    const t2 = E[2].t;
    tl.to([...era[1], q], { opacity: 0, duration: 0.4 }, t2);
    show(icons[3], t2 + 0.2); tl.fromTo(icons[3], { color: '#CFCFCF' }, { color: '#F8B737', duration: 0.3, immediateRender: false }, t2 + 0.4);
    const voice = mk('bub me cw-voice', '<i></i>'.repeat(22), { left: '110px', top: '70px', width: '380px' }); gsap.set(voice, { opacity: 0 });
    show(voice, t2 + 0.5); const vb = voice.querySelectorAll('i');
    tl.fromTo(vb, { scaleY: 0.25 }, { scaleY: (i) => 0.4 + ((i * 37) % 10) / 16, duration: 0.22, yoyo: true, repeat: 7, stagger: { each: 0.03, from: 'center' }, ease: 'sine.inOut', immediateRender: false }, t2 + 0.6);
    const think = mk('cw-think', '<span>Thinking <svg class="sym sym-s" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span><i></i><i></i><i></i>', { left: '30px', top: '176px' }); gsap.set(think, { opacity: 0 }); const tk = think.querySelectorAll('i'); gsap.set(tk, { opacity: 0 });
    show(think, t2 + 1.4); tk.forEach((l, k) => show(l, t2 + 1.8 + k * 0.45));
    const r24 = mk('bub ai cw-r24', '', { left: '30px', top: '338px', width: '520px' }); gsap.set(r24, { opacity: 0 });
    show(r24, t2 + 3.3, 0.15); type(r24, 'Here is an outline, with sources.', t2 + 3.4, 0.9);
    const cites = mk('cw-cites', '<i>1</i><i>2</i><i>3</i>', { left: '30px', top: '412px' }); const cc = cites.querySelectorAll('i'); gsap.set(cc, { opacity: 0 });
    tl.fromTo(cc, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.2, ease: 'back.out(2)', immediateRender: false }, t2 + 4.5);
    era[2] = [voice, think, r24, cites];
    // 2025: no model menu, one box routes; tools chain by themselves; it remembers
    const t3 = E[3].t;
    tl.to([...era[2], model], { opacity: 0, duration: 0.4 }, t3); show(q, t3 + 0.4);
    const route = mk('cw-route', '<svg viewBox="0 0 520 110"><path class="r0" d="M60 55 C 140 55 150 22 230 22"/><path class="r1" d="M60 55 C 140 55 150 88 230 88"/><circle cx="48" cy="55" r="14"/></svg><b class="p0">fast</b><b class="p1">thinking</b>', { left: '30px', top: '170px' });
    gsap.set(route, { opacity: 0 }); show(route, t3 + 1.0); tl.fromTo(route, { '--th': 0 }, { '--th': 1, duration: 0.5, immediateRender: false }, t3 + 1.8);
    const tools = mk('cw-tools', '<span>search</span><em><svg class="sym" viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6"/></svg></em><span>code</span><em><svg class="sym" viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6"/></svg></em><span>file</span>', { left: '30px', top: '304px' }); const tsp = tools.querySelectorAll('span');
    gsap.set(tools, { opacity: 0 }); show(tools, t3 + 2.6); tsp.forEach((s2, k) => tl.fromTo(s2, { '--ok': 0 }, { '--ok': 1, duration: 0.3, immediateRender: false }, t3 + 3.0 + k * 0.55));
    const file = mk('cw-file', '<svg class="sym" viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5zM8 10h8M8 14h8M8 18h5"/></svg> paper-outline.docx', { left: '30px', top: '378px' }); gsap.set(file, { opacity: 0 }); show(file, t3 + 4.8);
    const mem = mk('cw-side cw-mem', '<b>Memory</b><i></i><i></i><i></i>', { left: '1390px', top: '230px' }, sec); gsap.set(mem, { opacity: 0 });
    tl.fromTo(mem, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5, immediateRender: false }, t3 + 5.4);
    era[3] = [route, tools, file, mem];
    // 2026: the question once more, then the pull-back: the chat is one small lit panel on a much bigger console
    const t4 = E[4].t, REP = rep.textContent; rep.textContent = ''; const rt = document.createElement('span'); rep.appendChild(rt); gsap.set(rep, { opacity: 0 });
    tl.to(era[3], { opacity: 0, duration: 0.4 }, t4);
    show(dots, t4 + 0.5, 0.2); tl.to(dots, { opacity: 0, duration: 0.2 }, t4 + 1.3);
    show(rep, t4 + 1.3, 0.15); const o = { n: 0 }; tl.fromTo(o, { n: 0 }, { n: REP.length, duration: 1.6, ease: 'none', immediateRender: false, onUpdate: () => { rt.textContent = REP.slice(0, Math.round(o.n)); } }, t4 + 1.4);
    const cons = sec.querySelector('.cons'), mods = [...cons.querySelectorAll('.mod')], chips = [...cons.querySelectorAll('.hand')], cap = sec.querySelector('.cons-cap');
    gsap.set([cons, cap], { opacity: 0 });
    const tp = t4 + 3.3;
    tl.to([pills, links].flat(), { opacity: 0, duration: 0.5 }, tp);
    tl.to(win, { x: 800 - (wr.x + wr.w / 2), y: 400 - (wr.y + wr.h / 2), scale: 0.44, duration: 1.2, ease: 'power2.inOut' }, tp + 0.2);
    tl.to(cons, { opacity: 1, duration: 0.8 }, tp + 0.7);
    const bubs = [q, rep], phd = sec.querySelector('.phd'), cwl = bubs.map((bb) => { const d = document.createElement('div'); d.className = 'cwl'; bb.appendChild(d); return d; });
    gsap.set(cwl, { opacity: 0 }); tl.to(bubs, { color: 'rgba(0,0,0,0)', duration: 0.5 }, tp + 0.5).to([phd, bar.querySelector('.ph')], { opacity: 0, duration: 0.4 }, tp + 0.5).to(cwl, { opacity: 1, duration: 0.5 }, tp + 0.5);
    tl.to(win, { boxShadow: '0 0 0 6px #F8B737, 0 0 60px rgba(248,183,55,.45)', duration: 0.6 }, tp + 0.9);
    // three hand-offs, each lighting what it touches
    const C = (m) => { const r = mods[m]; return [parseFloat(r.style.left) + r.offsetWidth / 2, parseFloat(r.style.top) + r.offsetHeight / 2]; };
    const ROUTE = [[0, 1], [4, 3], [2, 1]];
    chips.forEach((c, i) => { const x0 = parseFloat(c.style.left), y0 = parseFloat(c.style.top); let t = tp + 2.0 + i * 1.5;
      tl.fromTo(c, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.3, immediateRender: false }, t);
      ROUTE[i].forEach((m, k) => { const [mx, my] = C(m); t += 0.55; tl.to(c, { x: mx - x0 - c.offsetWidth / 2, y: my - y0 - 22, duration: 0.5, ease: 'power2.inOut' }, t - 0.5); tl.call(() => {}, null, t); tl.fromTo(mods[m], { '--lit': 0 }, { '--lit': 1, duration: 0.3, immediateRender: false }, t - 0.05); });
      tl.to(c, { opacity: 0, duration: 0.25 }, t + 0.15); });
    tl.to(cap, { opacity: 1, duration: 0.5 }, tp + 7.0);
    // the click: the vocabulary drops like a sack of rocks, coloured by kind, no bounce
    const w1 = at(tl, 5), K = window.TERMKIND, terms = window.TERMS || [], pile = sec.querySelector('.wc');
    const area = { x: 60, w: 1480, floor: 850 }, RH = 90, slots = [];
    let x = area.x, y = area.floor - 78, row = [];
    const W = terms.map((t2) => t2.w.length * 24 + 76);
    const flush = () => { const used = row.reduce((a, k) => a + W[k] + 12, -12); let xx = area.x + (area.w - used) / 2; row.forEach((k) => { slots[k] = [xx, y]; xx += W[k] + 12; }); row = []; y -= RH; x = area.x; };
    terms.forEach((t2, k) => { if (x + W[k] > area.x + area.w) flush(); row.push(k); x += W[k] + 12; }); flush();
    const els = terms.map((t2, i) => { const d = document.createElement('div'); d.className = 'wcw'; d.textContent = t2.w; d.style.background = (K[t2.c] || K.works)[1]; d.style.left = slots[i][0] + 'px'; d.style.top = slots[i][1] + 'px'; pile.appendChild(d); return d; });
    gsap.set(els, { opacity: 0 });
    tl.to([win, cons, cap], { opacity: 0, duration: 0.4 }, w1.t);
    const rnd = (k) => ((k * 7919) % 97) / 97;
    els.forEach((e, i) => { const t = w1.t + 0.1 + (terms.length - 1 - i) * 0.035 + rnd(i) * 0.12; // the first rocks fall while the console fades
      tl.fromTo(e, { opacity: 1, y: -(slots[i][1] + 120) }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.in', immediateRender: false }, t);
      tl.fromTo(e, { scaleY: 0.86, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.08, ease: 'none', immediateRender: false }, t + 0.55); });
    const amb = gsap.timeline({ paused: true });
    amb.to(pills, { y: -10, duration: 1.8, yoyo: true, repeat: -1, stagger: 0.25, ease: 'sine.inOut' }, 0).to(links, { strokeDashoffset: -24, duration: 1, repeat: -1, ease: 'none' }, 0);
    b.ambient = amb;
  });
})();
