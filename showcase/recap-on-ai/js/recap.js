/* "Let's recap on AI": the custom scenes. Everything else is declarative (data-step, data-pop ... with data-delay),
 * so a scene's cascade plays on arrival and the presenter clicks only to move on or to pass a break.
 * This file runs before DECK.init(), so the elements it generates can carry declarative builds too. */
(function () {
  'use strict';
  const { auto, at, svgEl } = DECK;
  const AMB = '#F8B737', RED = '#EF7071', IDLE = '#5A5A5A', INK = '#ECECEC', GREEN = '#7BD88F';
  const q = (sec, s) => sec.querySelector(s), qa = (sec, s) => [...sec.querySelectorAll(s)];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ---------- time rail (MODULES['year-rail']): every history scene shows where we are; the marker travels on from the last scene's year.
   * The rail is bent (anchors), so the crowded recent years get room; it never draws in, so it reads as one rail across the slides. */
  const ANCH = [[1940, 80], [1980, 560], [2000, 760], [2010, 920], [2020, 1250], [2026, 1500]];
  const MARKER = getComputedStyle(document.documentElement).getPropertyValue('--marker').trim();
  function rail(sec) {
    const d = sec.dataset, yr = +d.year, to = +(d.yearTo || yr);
    const pins = (d.yearPins ? d.yearPins.split(',').map(Number) : to !== yr ? [yr, to] : [yr]).map((year) => ({ year }));
    const box = document.createElement('div');
    box.className = 'rail';
    sec.insertBefore(box, sec.firstChild);
    return MODULES['year-rail'](box, {
      anchors: ANCH, ticks: [1940, 1960, 1980, 2000, 2010, 2020, 2026], pins, startYear: +(d.yearFrom || yr),
      drawIn: false, travel: 0.9, at: 70, rail: IDLE, accent: AMB, muted: '#B8B8B8', bg: '#0A0A0A',
      font: MARKER || undefined, yearSize: 40, tickSize: 28, format: (y) => String(Math.floor(y + 0.001)),
    });
  }
  /* a scene that spans two years moves on at the start of its step 1 (data-year-to); the module gives each pin a step */
  const RAILS = new Map();
  document.querySelectorAll('.reveal .slides > section[data-year]').forEach((sec) => {
    RAILS.set(sec, rail(sec));
    if (!sec.dataset.anim) sec.dataset.anim = 'rail';
  });
  const railTweens = (sec, tl) => { const m = RAILS.get(sec); if (m) m.play(tl, (k) => at(tl, k)); };
  window.RECAP = { railTweens, rail: (sec) => RAILS.get(sec) };
  const scene = (name, fn) => DECK.anim(name, (sec) => { const b = auto(sec); railTweens(sec, b.tl); if (fn) fn(sec, b.tl, b); return b; });
  scene('rail');

  /* ---------- the jargon pile (2022 scene, and again when eight words step out of it) ---------- */
  const JARGON = ['tokens', 'API', 'agents', 'MCP', 'RAG', 'context window', 'IDE', 'reasoning model', 'embeddings', 'fine-tuning',
    'system prompt', 'temperature', 'tool use', 'vibe coding', 'evals', 'subagents', 'skills', 'vector DB', 'open weights',
    'guardrails', 'latency', 'benchmarks', 'model', 'prompt', 'hallucination', 'retrieval', 'tools', 'multimodal', 'LoRA', 'quantization'];
  const KEEP = ['model', 'tokens', 'prompt', 'hallucination', 'context window', 'retrieval', 'tools', 'agents'];
  const wid = (w) => w.length * 14.5 + 42;
  function layPile(box, delays) {
    let x = 900, y = 640, r = 3;
    const out = [];
    JARGON.forEach((w, i) => {
      const wd = wid(w);
      if (x + wd > 1530) { y -= 44; r = (r * 7) % 11; x = 900 + r * 9; if (y < 300) y = 622; }
      const d = document.createElement('div'); d.className = 'pill'; d.textContent = w; d.dataset.w = w;
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.transform = `rotate(${((i * 37) % 13) - 6}deg)`;
      if (delays) { d.dataset.pop = box.dataset.fallStep || '0'; d.dataset.delay = delays(i).toFixed(2); d.dataset.dur = '0.22'; }
      box.appendChild(d); out.push(d); x += wd + 6;
    });
    return out;
  }
  document.querySelectorAll('.pile[data-fall]').forEach((box) => {
    let t = +box.dataset.fall, gap = 0.5; const ts = JARGON.map(() => { const v = t; t += gap; gap = Math.max(0.07, gap * 0.84); return v; });
    layPile(box, (i) => ts[i]);
  });
  // Eight of these are worth knowing: they rise out of the pile into a row; the rest sink and fade.
  DECK.anim('sort', (sec) => {
    const els = layPile(q(sec, '.pile'));
    const b = auto(sec), tl = b.tl;
    const row = {}; let x = 80;
    KEEP.forEach((w, i) => { if (i === 4) x = 80; row[w] = { x, y: i < 4 ? 400 : 480 }; x += wid(w) * 1.25 + 18; });
    els.forEach((el) => {
      const w = el.dataset.w, k = row[w];
      if (k) {
        const dx = k.x - parseFloat(el.style.left), dy = k.y - parseFloat(el.style.top);
        tl.to(el, { x: dx, y: dy, rotation: 0, backgroundColor: AMB, scale: 1.25, transformOrigin: '0% 50%', duration: 0.8, ease: 'power2.inOut' }, 0.6 + KEEP.indexOf(w) * 0.18);
      } else tl.to(el, { y: '+=60', opacity: 0.12, duration: 0.7, ease: 'power1.in' }, 0.4 + rnd() * 0.5);
    });
    return b;
  });

  /* ---------- 1958: a line learns from its mistakes ---------- */
  scene('learnLine', (sec, tl) => {
    const g = q(sec, '.pts'), cx = 420, cy = 560, slope = -0.36, pts = [];
    for (let i = 0; i < 26; i++) {
      const a = i % 2 === 0, x = 200 + rnd() * 440, off = 26 + rnd() * 120, y = cy + slope * (x - cx) + (a ? -off : off);
      pts.push({ x, y, a }); svgEl('circle', { cx: x, cy: y, r: 9, class: a ? 'dot on' : 'dot' }, g);
    }
    const line = q(sec, '.sep'), ring = q(sec, '.ring'), w = at(tl, 1);
    const angs = [35, 14, -4, -13, Math.atan(slope) * 180 / Math.PI];
    gsap.set(line, { rotation: angs[0], svgOrigin: `${cx} ${cy}` });
    gsap.set(ring, { autoAlpha: 0 });
    const wrong = (deg) => { const m = Math.tan(deg * Math.PI / 180); return pts.find((p) => (p.y < cy + m * (p.x - cx)) !== p.a); };
    let t = w.t + 0.2;
    for (let i = 1; i < angs.length; i++) {
      const p = wrong(angs[i - 1]);
      if (p) { tl.set(ring, { attr: { cx: p.x, cy: p.y }, autoAlpha: 1 }, t); tl.set(ring, { autoAlpha: 0 }, t + 0.45); }
      tl.to(line, { rotation: angs[i], svgOrigin: `${cx} ${cy}`, duration: 0.45, ease: 'power2.inOut' }, t + 0.45);
      t += 0.95;
    }
    tl.to(line, { stroke: AMB, duration: 0.2 }, t);
  });

  /* ---------- 2020: a chain of beads folds into a shape ---------- */
  scene('fold', (sec, tl) => {
    const g = q(sec, '.chain'), N = 18, line = svgEl('polyline', { class: 'ln on fat', points: '' }, g), beads = [];
    const A = [], B = [];
    for (let i = 0; i < N; i++) {
      A.push([880 + i * 36, 610 + Math.sin(i * 0.9) * 6]);
      const th = i * 0.62, r = 30 + i * 6.2; B.push([1190 + Math.cos(th) * r * 0.95, 560 + Math.sin(th) * r * 0.75]);
      beads.push(svgEl('circle', { r: 11, class: i % 5 === 0 ? 'dot on' : 'dot' }, g));
    }
    const S = { t: 0 }, draw = () => {
      const p = A.map((a, i) => { const e = Math.min(1, Math.max(0, S.t * 1.6 - i * 0.035)); const k = e * e * (3 - 2 * e); return [a[0] + (B[i][0] - a[0]) * k, a[1] + (B[i][1] - a[1]) * k]; });
      line.setAttribute('points', p.map((v) => v.join(',')).join(' '));
      p.forEach((v, i) => { beads[i].setAttribute('cx', v[0]); beads[i].setAttribute('cy', v[1]); });
    };
    draw();
    const w = at(tl, 1);
    tl.fromTo(S, { t: 0 }, { t: 1, duration: 2.6, ease: 'none', onUpdate: draw, immediateRender: false }, w.t + 0.3);
  });

  /* ---------- model: dials nudged by examples, then locked and used ---------- */
  scene('dials', (sec, tl) => {
    const g = q(sec, '.dials'), needles = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
      const x = 470 + c * 84, y = 470 + r * 84;
      svgEl('circle', { cx: x, cy: y, r: 30, class: 'ln mute' }, g);
      const n = svgEl('line', { x1: x, y1: y, x2: x, y2: y - 24, class: 'ln fat' }, g); needles.push(n);
      gsap.set(n, { rotation: (rnd() - 0.5) * 200, svgOrigin: `${x} ${y}` });
    }
    // examples go in; a wrong answer nudges some dials
    qa(sec, '.ex').forEach((ex, i) => {
      const t = 1.2 + i * 1.5, wrong = ex.dataset.wrong !== undefined;
      tl.fromTo(ex, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.3, immediateRender: false }, t);
      tl.to(ex, { x: 190, autoAlpha: 0, duration: 0.45, ease: 'power1.in' }, t + 0.5);
      const ans = q(sec, '.ans' + i); tl.fromTo(ans, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: false }, t + 0.9); tl.to(ans, { autoAlpha: 0, duration: 0.2 }, t + 1.4);
      if (wrong) needles.forEach((n, k) => { if ((k + i) % 3 === 0) tl.to(n, { rotation: `+=${(rnd() - 0.5) * 90}`, duration: 0.3, ease: 'back.out(2)' }, t + 1.05); });
    });
    qa(sec, '.ex,[class*="ans"]').forEach((el) => gsap.set(el, { autoAlpha: 0 }));
    const w = at(tl, 1);
    tl.to(needles, { stroke: AMB, duration: 0.3 }, w.t + 0.3);
  });

  /* ---------- context window: the document slides under a fixed frame; early pages drop out ---------- */
  scene('window', (sec, tl) => {
    const P = q(sec, '.pages'), pages = [];
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('div'); d.className = 'pg'; d.style.left = (300 + i * 60) + 'px'; P.appendChild(d); pages.push(d);
    }
    const shift = 360, t0 = 1.6, dur = 4.5;
    tl.to(P, { x: -shift, duration: dur, ease: 'none' }, t0);
    pages.forEach((d, i) => {
      const xLeft = 300 + i * 60, tOut = t0 + dur * Math.min(1, Math.max(0, (xLeft + 48 - 292) / shift));
      if (xLeft + 48 - 292 < shift) tl.to(d, { backgroundColor: '#262629', borderColor: IDLE, y: 60 + (i % 3) * 14, rotation: -8 + (i % 4) * 4, duration: 0.5 }, Math.max(t0, tOut));
    });
  });

  /* ---------- tools and agent: the loop runs on its own ---------- */
  // (declarative; the travelling dot is a data-loop="spin" group)
})();
