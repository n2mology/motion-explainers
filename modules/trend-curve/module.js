/* trend-curve: values over time, drawn as a curve that grows date by date on a log or linear axis. An optional
 * exponential fit adds a dashed line and its doubling time. Dated cards rise next to the points they describe,
 * hold for a moment, then settle; they are placed so they don't cover each other, the axes or the curve.
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (u) => 1 - Math.pow(1 - clamp(u), 3);
  let copies = 0;

  /* A date as a decimal year: a number, 'YYYY', 'YYYY-MM', 'YYYY-MM-DD' or a Date. */
  function toYear(d) {
    if (typeof d === 'number') return d;
    if (d instanceof Date) return d.getFullYear() + d.getMonth() / 12 + (d.getDate() - 1) / 365;
    const [y, m = 1, day = 1] = String(d).split('-').map(Number);
    return y + (m - 1) / 12 + (day - 1) / 365;
  }
  function dateText(d) {
    if (d instanceof Date) return MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    if (typeof d === 'number') {
      return Number.isInteger(d) ? String(d) : MONTHS[Math.floor((d % 1) * 12)] + ' ' + Math.floor(d);
    }
    const p = String(d).split('-').map(Number);
    if (p.length === 1) return String(p[0]);
    return (p.length > 2 ? p[2] + ' ' : '') + MONTHS[p[1] - 1] + ' ' + p[0];
  }
  function compact(v) {
    const a = Math.abs(v), s = (x, u) => String(+x.toPrecision(3)) + u;
    if (a >= 1e9) return s(v / 1e9, 'B');
    if (a >= 1e6) return s(v / 1e6, 'M');
    if (a >= 1e3) return s(v / 1e3, 'k');
    return String(+v.toPrecision(3));
  }
  function niceStep(x) {
    const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function doublingText(months) {
    const n = Math.abs(months), word = months > 0 ? 'doubles' : 'halves';
    return word + ' every ' + (n < 24 ? Math.round(n) + ' months' : (n / 12).toFixed(1) + ' years');
  }

  const SAMPLE = [
    { date: '2015-03', value: 1.2, label: 'first run' }, { date: '2016-01', value: 2.6 },
    { date: '2016-11', value: 4.8 }, { date: '2017-08', value: 9 }, { date: '2018-06', value: 21, label: 'second design' },
    { date: '2019-04', value: 35 }, { date: '2020-02', value: 92 }, { date: '2020-12', value: 150 },
    { date: '2021-09', value: 360, label: 'open release' }, { date: '2022-07', value: 600 }, { date: '2023-04', value: 1500 },
    { date: '2024-02', value: 2700 }, { date: '2024-11', value: 6100, label: 'latest run' },
  ];

  MODULES['trend-curve'] = function (el, o = {}) {
    const from = o.from || 0, copy = ++copies;
    const C = Object.assign({ line: '#ffd36b', fit: '#7fb4ff', ink: '#e9eef7', muted: '#9aa7bd', grid: '#26324a',
      axis: '#5b6880', panel: '#151e30' }, o.colors);
    const log = (o.scale || 'log') !== 'linear';
    const raw = o.points || SAMPLE;
    const pts = raw.map((p, i) => ({ i, t: toYear(p.date), v: +p.value, date: p.date, label: p.label || '' }))
      .filter((p) => isFinite(p.t) && isFinite(p.v) && (!log || p.v > 0)).sort((a, b) => a.t - b.t);
    const [X0, YT, BW, BH] = o.box || [170, 110, 1350, 670], X1 = X0 + BW, YB = YT + BH;
    const drawSec = o.seconds || 6;
    const fit = (o.fit || 'exp') === 'exp' && pts.length > 1;
    const fitR = fit ? Math.max(1, o.fitStep || 1) : -1;
    const fmt = o.format || compact;

    /* ---- scales ---- */
    const vs = pts.map((p) => p.v), vmin = Math.min(...vs), vmax = Math.max(...vs);
    let lo, hi;
    if (o.range) [lo, hi] = o.range;
    else if (log) {
      lo = Math.pow(10, Math.floor(Math.log10(vmin)));
      hi = Math.pow(10, Math.ceil(Math.log10(vmax)));
      if (hi <= lo) hi = lo * 10;
    } else {
      lo = Math.min(0, vmin);
      hi = Math.ceil(vmax * 1.08 / niceStep((vmax - lo) / 5)) * niceStep((vmax - lo) / 5);
    }
    const tf = pts[0].t, tl = pts[pts.length - 1].t, pad = (tl - tf) * 0.04 || 0.5;
    const [t0, t1] = o.xRange ? o.xRange.map(toYear) : [tf - pad, tl + pad];
    const X = (t) => X0 + (t - t0) / (t1 - t0) * BW;
    const Y = log ? (v) => YB - (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * BH
      : (v) => YB - (v - lo) / (hi - lo) * BH;
    pts.forEach((p) => { p.x = X(p.t); p.y = Y(p.v); });

    /* ---- the fit: least squares of log10(value) against time ---- */
    let fitPts = [], months = 0;
    if (fit) {
      const n = pts.length, mt = pts.reduce((a, p) => a + p.t, 0) / n;
      const ml = pts.reduce((a, p) => a + Math.log10(p.v), 0) / n;
      const b = pts.reduce((a, p) => a + (p.t - mt) * (Math.log10(p.v) - ml), 0) /
        (pts.reduce((a, p) => a + (p.t - mt) * (p.t - mt), 0) || 1);
      months = b ? 12 * Math.log10(2) / b : 0;
      for (let k = 0; k <= 60; k++) {
        const t = tf + (tl - tf) * k / 60, v = Math.pow(10, ml + b * (t - mt));
        const y = Y(v);
        if (y >= YT - 2 && y <= YB + 2) fitPts.push([X(t), y]);
      }
    }

    /* ---- drawing ---- */
    const svgEl = DECK.svgEl;
    const svg = svgEl('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900, class: 'trend-curve',
      'font-family': o.font || 'Inter, system-ui, sans-serif' }, el);
    const root = svgEl('g', { class: 'trend-curve-root', opacity: 0 }, svg);
    const text = (p, x, y, s, size, fill, anchor = 'start', weight = 400) => {
      const t = svgEl('text', { x, y, 'font-size': size, fill, 'text-anchor': anchor, 'font-weight': weight }, p);
      t.textContent = s;
      return t;
    };
    const axes = svgEl('g', { class: 'trend-curve-axes' }, root);
    let yTicks = o.yTicks;
    if (!yTicks) {
      yTicks = [];
      if (log) {
        const a = Math.ceil(Math.log10(lo) - 1e-9), z = Math.floor(Math.log10(hi) + 1e-9);
        const mult = z - a < 3 ? [1, 2, 5] : [1];
        for (let e = a; e <= z; e++) mult.forEach((m) => { if (m * Math.pow(10, e) <= hi) yTicks.push(m * Math.pow(10, e)); });
      } else {
        const st = niceStep((hi - lo) / 5);
        for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) yTicks.push(+v.toPrecision(12));
      }
      yTicks = yTicks.map((v) => ({ value: v, label: fmt(v) }));
    }
    yTicks.forEach(({ value, label }) => {
      const y = Y(value);
      if (y < YT - 1 || y > YB + 1) return;
      svgEl('line', { x1: X0, x2: X1, y1: y, y2: y, stroke: C.grid, 'stroke-width': 2 }, axes);
      text(axes, X0 - 16, y + 8, label, 22, C.muted, 'end');
    });
    let xTicks = o.xTicks;
    if (!xTicks) {
      const perYear = BW / (t1 - t0), step = [1, 2, 5, 10, 20, 50, 100].find((s) => s * perYear >= 110) || 100;
      xTicks = [];
      for (let y = Math.ceil(t0 / step) * step; y <= t1; y += step) xTicks.push({ date: y, label: String(y) });
    }
    xTicks.forEach(({ date, label }) => {
      const x = X(toYear(date));
      svgEl('line', { x1: x, x2: x, y1: YB, y2: YB + 10, stroke: C.axis, 'stroke-width': 2 }, axes);
      text(axes, x, YB + 40, label, 22, C.muted, 'middle');
    });
    svgEl('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.axis, 'stroke-width': 2 }, axes);
    svgEl('line', { x1: X0, x2: X0, y1: YT, y2: YB, stroke: C.axis, 'stroke-width': 2 }, axes);
    const yLabel = o.yLabel === undefined ? (log ? 'value (log scale)' : 'value') : o.yLabel;
    const yLab = yLabel ? text(axes, X0, YT - 36, yLabel, 22, C.muted) : null;

    const fitG = svgEl('g', { class: 'trend-curve-fit' }, root);
    const fitPath = svgEl('path', { fill: 'none', stroke: C.fit, 'stroke-width': 3, 'stroke-dasharray': '10 9',
      'stroke-linecap': 'round' }, fitG);
    const curve = svgEl('path', { class: 'trend-curve-line', fill: 'none', stroke: C.line, 'stroke-width': 5,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, root);
    const dotG = svgEl('g', {}, root), leadG = svgEl('g', {}, root), cardG = svgEl('g', {}, root);

    /* ---- cards: which points, on which step ---- */
    const find = (ref) => pts.find((p) => (typeof ref === 'number' ? p.i === ref : p.label === ref));
    const cardSpec = o.cards || pts.filter((p) => p.label).map((p) => ({ point: p.i, step: 0 }));
    const cards = cardSpec.map((c) => ({ p: find(c.point), r: Math.max(0, c.step || 0), text: c.text }))
      .filter((c) => c.p).sort((a, b) => a.r - b.r || a.p.t - b.p.t);
    const dots = o.dots || 'all'; /* 'all' | 'cards' (carded points only, for dense series) | 'none' */
    pts.forEach((p) => {
      p.carded = cards.some((c) => c.p === p);
      if (dots === 'none' || (dots === 'cards' && !p.carded)) return;
      p.dot = svgEl('circle', { cx: p.x, cy: p.y, r: p.carded ? 9 : 6, fill: p.carded ? C.panel : C.line,
        stroke: C.line, 'stroke-width': 3, opacity: 0 }, dotG);
    });
    const head = svgEl('circle', { class: 'trend-curve-head', r: 10, fill: C.line, opacity: 0 }, root);
    cards.forEach((c) => {
      c.ring = svgEl('circle', { cx: c.p.x, cy: c.p.y, r: 9, fill: 'none', stroke: C.line, 'stroke-width': 3,
        'stroke-opacity': 0 }, dotG);
      c.lead = svgEl('line', { stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: 0 }, leadG);
      c.g = svgEl('g', { class: 'trend-curve-card', opacity: 0 }, cardG);
      c.box = svgEl('rect', { rx: 10, fill: C.panel, stroke: C.line, 'stroke-width': 2 }, c.g);
      c.dateT = text(c.g, 18, 33, dateText(c.p.date), 22, C.line, 'start', 700);
      c.lines = String(c.text || c.p.label).split('\n').map((s, k) => text(c.g, 18, 69 + k * 34, s, 26, C.ink, 'start', 600));
      c.h = 85 + (c.lines.length - 1) * 34;
    });
    const read = svgEl('g', { class: 'trend-curve-readout', opacity: 0 }, root);
    if (fit) {
      svgEl('line', { x1: 0, x2: 44, y1: -9, y2: -9, stroke: C.fit, 'stroke-width': 3, 'stroke-dasharray': '10 9' }, read);
    }
    const readT = fit && o.doubling !== false && months ? text(read, 58, 0, (o.doublingText || doublingText)(months), 26, C.fit,
      'start', 600) : null;

    /* ---- timing: one clock per step, in seconds since the step began ---- */
    const R = Math.max(fitR, ...cards.map((c) => c.r), 0);
    const clocks = Array.from({ length: R + 1 }, () => ({ s: 0 }));
    const FIT_T = 1.7;
    cards.forEach((c) => {
      if (c.r === 0) c.start = 0.5 + (c.p.t - tf) / ((tl - tf) || 1) * drawSec;
      else {
        const same = cards.filter((d) => d.r === c.r);
        c.start = (c.r === fitR ? FIT_T : 0.3) + same.indexOf(c) * 0.55;
      }
    });
    const need = (r) => {
      const ends = cards.filter((c) => c.r === r).map((c) => c.start + 1.6);
      const base = r === 0 ? 0.5 + drawSec + 0.3 : r === fitR ? FIT_T + 0.3 : 0.6;
      return Math.max(base, ...ends);
    };
    const min = [];
    for (let k = 0; k <= from + R; k++) min.push(k < from ? '' : +need(k - from).toFixed(2));

    /* ---- placement: measured when the text has layout, kept once the fonts are in ---- */
    let placed = false;
    const width = (t, size) => {
      let w = 0;
      try { w = t.getComputedTextLength(); } catch (e) { w = 0; }
      return { w: w > 0 ? w : t.textContent.length * size * 0.56, ok: w > 0 };
    };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    function place() {
      let ok = !document.fonts || document.fonts.status === 'loaded';
      const samples = [];
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10));
        for (let j = 0; j < n; j++) samples.push([a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n, 30]);
      }
      fitPts.forEach(([x, y], k) => { if (k % 2 === 0) samples.push([x, y, 8]); });
      pts.forEach((p) => samples.push([p.x, p.y, 120]));
      const inside = (b, m) => samples.reduce((a, [x, y, w]) =>
        a + (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m ? w : 0), 0);
      const taken = [];
      if (yLab) {
        const m = width(yLab, 22);
        ok = ok && m.ok;
        taken.push({ x: X0 - 4, y: YT - 62, w: m.w + 8, h: 36 });
      }
      if (readT) {
        const m = width(readT, 26), w = 58 + m.w, h = 34;
        ok = ok && m.ok;
        const spots = [{ x: X0 + 28, y: YT + 12, w, h }, { x: X1 - w - 20, y: YB - h - 24, w, h }];
        const best = spots.map((b) => [inside(b, 14), b]).sort((a, b) => a[0] - b[0])[0][1];
        read.setAttribute('transform', `translate(${best.x} ${best.y + 26})`);
        taken.push(best);
      }
      const bounds = { x: X0 + 10, y: 20, x2: 1580, y2: YB - 10 };
      cards.forEach((c) => {
        const ms = [width(c.dateT, 22), ...c.lines.map((t) => width(t, 26))];
        ok = ok && ms.every((m) => m.ok);
        const w = Math.ceil(Math.max(...ms.map((m) => m.w)) + 36), h = c.h, { x: px, y: py } = c.p;
        let best = null;
        [26, 64, 120, 190].forEach((g, gi) => {
          const d = g * 0.7;
          [[-w / 2, -g - h], [-w - d, -h - d], [d, d], [-w / 2, g], [g, -h / 2], [-g - w, -h / 2], [d, -h - d], [-w - d, d]]
            .forEach(([dx, dy], di) => {
              const b = { x: px + dx, y: py + dy, w, h };
              let score = gi * 40 + di * 2 + inside(b, 10);
              if (b.x < bounds.x || b.y < bounds.y || b.x + w > bounds.x2 || b.y + h > bounds.y2) score += 1e5;
              taken.forEach((t) => { if (hit({ x: b.x - 12, y: b.y - 12, w: w + 24, h: h + 24 }, t)) score += 1e4; });
              if (!best || score < best.score) best = { score, b };
            });
        });
        Object.assign(c, best.b);
        taken.push(best.b);
        c.box.setAttribute('width', w);
        c.box.setAttribute('height', h);
        const ex = clamp(px, c.x, c.x + w), ey = clamp(py, c.y, c.y + h), len = Math.hypot(ex - px, ey - py) || 1;
        c.lead.setAttribute('x1', px + (ex - px) / len * 14);
        c.lead.setAttribute('y1', py + (ey - py) / len * 14);
        c.lead.setAttribute('x2', ex);
        c.lead.setAttribute('y2', ey);
        if (len < 18) c.lead.setAttribute('stroke-opacity', 0);
      });
      placed = ok;
    }

    const path = (list) => list.map(([x, y], k) => (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
    function draw() {
      if (!placed) place();
      const s0 = clocks[0].s;
      root.setAttribute('opacity', clamp(s0 / 0.5));
      const p = clamp((s0 - 0.5) / drawSec), dc = tf + (tl - tf) * p;
      const done = pts.filter((q) => q.t <= dc + 1e-9), line = done.map((q) => [q.x, q.y]);
      const nx = pts[done.length];
      if (done.length && nx && p > 0) {
        const a = done[done.length - 1], f = (dc - a.t) / ((nx.t - a.t) || 1);
        line.push([a.x + (nx.x - a.x) * f, a.y + (nx.y - a.y) * f]);
      }
      curve.setAttribute('d', p > 0 ? path(line) : 'M0 0');
      const tip = line[line.length - 1];
      head.setAttribute('opacity', p > 0 ? 1 : 0);
      if (tip) { head.setAttribute('cx', tip[0]); head.setAttribute('cy', tip[1]); }
      pts.forEach((q) => q.dot && q.dot.setAttribute('opacity', p > 0 && q.t <= dc + 1e-9 ? 1 : 0));
      if (fit) {
        const fs = clocks[fitR].s, fp = clamp((fs - 0.2) / 1.2) * (fitPts.length - 1);
        const k = Math.floor(fp), part = fitPts.slice(0, k + 1);
        if (k < fitPts.length - 1 && fp > 0) {
          const a = fitPts[k], b = fitPts[k + 1], f = fp - k;
          part.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
        fitPath.setAttribute('d', fp > 0 ? path(part) : 'M0 0');
        fitPath.setAttribute('opacity', fp > 0 ? 1 : 0);
        read.setAttribute('opacity', clamp((fs - 1.3) / 0.3));
      }
      cards.forEach((c) => {
        const u = clocks[c.r].s - c.start, rise = u > 0 ? ease(u / 0.4) : 0;
        const hold = u < 1.1 ? 1 : 1 - clamp((u - 1.1) / 0.4);
        c.g.setAttribute('opacity', rise);
        c.g.setAttribute('transform', `translate(${c.x} ${c.y + 24 * (1 - rise)})`);
        c.box.setAttribute('stroke-opacity', 0.35 + 0.65 * hold);
        c.lead.setAttribute('opacity', rise);
        c.ring.setAttribute('r', 9 + 12 * rise * hold);
        c.ring.setAttribute('stroke-opacity', rise * hold);
      });
    }
    draw();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { placed = false; draw(); });

    return {
      root: svg, last: from + R, min,
      play(tl2, at) {
        clocks.forEach((c, r) => {
          const w = at(from + r);
          tl2.fromTo(c, { s: 0 }, { s: w.d, duration: w.d, ease: 'none', immediateRender: false, onUpdate: draw }, w.t);
        });
      },
      ambient: gsap.timeline({ paused: true, repeat: -1 })
        .to(head, { attr: { r: 15 }, duration: 0.7, yoyo: true, repeat: 1, ease: 'sine.inOut' }),
    };
  };
})();
