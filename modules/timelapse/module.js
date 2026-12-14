/* timelapse: one fixed landscape that changes season as the years pass. One or two curves scroll slowly past it, a year
 * readout counts up, event cards rise, hold, travel with the scene and settle as small stones on their curve, and in
 * spring roots grow into trees that flower. Everything is drawn from one clock on the scene's timeline.
 *
 *   MODULES.timelapse(el, { years, seasons, curves, events, roots, steps, from })
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  let count = 0;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ramp = (y, a, b) => clamp((y - a) / (b - a));
  const ease = (v) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(v));
  const hex = (c) => c.replace('#', '').match(/\w\w/g).map((h) => parseInt(h, 16));
  const mixAll = (pairs) => {
    /* pairs: [[colour, weight], ...]; a weighted average */
    let r = 0, g = 0, b = 0, s = 0;
    pairs.forEach(([c, w]) => { const v = hex(c); r += v[0] * w; g += v[1] * w; b += v[2] * w; s += w; });
    s = s || 1;
    return '#' + [r, g, b].map((v) => Math.round(v / s).toString(16).padStart(2, '0')).join('');
  };

  const W = 1600, GROUND = 744, NOWX = 1500;
  const KINDS = ['summer', 'winter', 'thaw', 'spring'];
  const HORIZON = { summer: '#5a3410', winter: '#26384a', thaw: '#34443f', spring: '#4a2340' };

  const SAMPLE = {
    years: [2000, 2030],
    seasons: [
      { from: 2000, to: 2008, kind: 'summer', label: 'Summer' },
      { from: 2008, to: 2016, kind: 'winter', label: 'Winter' },
      { from: 2016, to: 2022, kind: 'thaw', label: 'Thaw' },
      { from: 2022, to: 2030, kind: 'spring', label: 'Spring' },
    ],
    curves: [
      { label: 'Interest', colour: '#f8b737',
        points: [[2000, 40], [2004, 85], [2007, 92], [2010, 30], [2015, 24], [2019, 45], [2024, 80], [2030, 90]] },
      { label: 'Steady work', colour: '#8fd3ff',
        points: [[2000, 12], [2008, 20], [2016, 30], [2022, 42], [2030, 58]] },
    ],
    events: [
      { year: 2002, label: 'First result' }, { year: 2005, label: 'Big promise' },
      { year: 2009, label: 'Funding cut' }, { year: 2012, label: 'New method', curve: 1 },
      { year: 2018, label: 'Better tools', curve: 1 }, { year: 2025, label: 'Wide use' },
    ],
    roots: [{ year: 2020, label: 'Tools' }, { year: 2023.5, label: 'People' }],
  };

  MODULES.timelapse = function (el, o = {}) {
    const id = 'timelapse-' + (++count);
    const svgEl = DECK.svgEl;
    const from = o.from || 0;
    /* the sample fills in only when no year range is given */
    const D = o.years ? { seasons: [{ from: o.years[0], to: o.years[1], kind: 'summer' }], curves: [], events: [], roots: [] }
      : SAMPLE;
    const [Y0, Y1] = o.years || SAMPLE.years;
    const seasons = o.seasons || D.seasons;
    const curves = o.curves || D.curves;
    const events = (o.events || D.events).slice().sort((a, b) => a.year - b.year);
    const roots = o.roots === false ? [] : (o.roots || D.roots);
    const trees = o.trees !== false;
    const font = o.font || 'Inter, system-ui, sans-serif';
    const accent = o.accent || '#f8b737';
    const fade = o.fade || 1.2;
    const hold = o.hold || 4;
    const showYear = o.readout !== false;
    const onYear = typeof o.onYear === 'function' ? o.onYear : null;
    /* the header (readout, season name, legend) moves down by `top`; without the readout the rest moves up into its place */
    const hy = (o.top || 0) - (showYear ? 0 : 70);
    const span = o.span || Math.max(6, (Y1 - Y0) * 0.45);
    const K = NOWX / span;
    const pace = o.yearsPerSecond || 0.6;
    const format = o.format || ((y) => String(Math.floor(y + 1e-6)));
    const steps = o.steps || seasons.map((s) => ({ to: s.to })).filter((s) => s.to > Y0 && s.to <= Y1);
    const selfPlay = steps.length === 0;
    const secs = (a, b, s) => s.seconds || Math.max(3, Math.abs(b - a) / pace);

    /* ---------- seasons: a weight per kind; each change cross-fades over the `fade` years after its boundary,
     * so a step that ends on a boundary rests on a clear season ---------- */
    const ordered = seasons.slice().sort((a, b) => a.from - b.from);
    const weights = (y) => {
      const w = { summer: 0, winter: 0, thaw: 0, spring: 0 };
      let top = null, best = -1;
      ordered.forEach((s, i) => {
        const up = i === 0 ? 1 : ease(ramp(y, s.from, s.from + fade));
        const down = i === ordered.length - 1 ? 1 : 1 - ease(ramp(y, s.to, s.to + fade));
        const v = up * down;
        w[s.kind] = (w[s.kind] || 0) + v;
        if (v > best) { best = v; top = s; }
      });
      return { w, top, best };
    };

    /* ---------- curves: value range and a smooth value by year ---------- */
    const all = curves.flatMap((c) => c.points.map((p) => p[1]));
    const lo = o.range ? o.range[0] : Math.min(...all), hi = o.range ? o.range[1] : Math.max(...all);
    const BAND = [660, 370];
    const vy = (v) => BAND[0] + (BAND[1] - BAND[0]) * (v - lo) / ((hi - lo) || 1);
    const valueAt = (c, y) => {
      const P = c.points;
      if (y <= P[0][0]) return P[0][1];
      for (let i = 1; i < P.length; i++) if (y <= P[i][0]) {
        const [a, va] = P[i - 1], [b, vb] = P[i];
        return va + (vb - va) * ease((y - a) / (b - a));
      }
      return P[P.length - 1][1];
    };
    const lineY = (ci, y) => (curves[ci] ? vy(valueAt(curves[ci], y)) : GROUND - 10);

    /* ---------- drawing ---------- */
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const svg = svgEl('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900, class: 'timelapse' }, el);
    svg.style.fontFamily = font;
    const defs = svgEl('defs', {}, svg);
    const sky = svgEl('linearGradient', { id: id + '-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svgEl('stop', { offset: 0, 'stop-color': '#0a0d14' }, sky);
    svgEl('stop', { offset: 0.5, 'stop-color': '#0a0d14' }, sky);
    const horizon = svgEl('stop', { offset: 1, 'stop-color': HORIZON.winter }, sky);
    const glow = svgEl('radialGradient', { id: id + '-sun' }, defs);
    svgEl('stop', { offset: 0, 'stop-color': '#ffd27a', 'stop-opacity': 0.8 }, glow);
    svgEl('stop', { offset: 1, 'stop-color': '#ffd27a', 'stop-opacity': 0 }, glow);

    svgEl('rect', { x: 0, y: 0, width: W, height: GROUND, fill: `url(#${id}-sky)` }, svg);
    const sunAt = o.sun || [1240, 110];
    const sunGlow = svgEl('circle', { cx: sunAt[0], cy: sunAt[1], r: 130, fill: `url(#${id}-sun)` }, svg);
    const sun = svgEl('circle', { cx: sunAt[0], cy: sunAt[1], r: 34, fill: '#ffc24d' }, svg);
    const HILL = 'M0 676 C 160 624 300 628 420 662 C 520 688 600 700 760 706 C 900 712 1000 708 1080 700'
      + ' C 1200 666 1320 624 1460 636 C 1530 642 1570 656 1600 666';
    svgEl('path', { d: HILL + ' L 1600 744 L 0 744 Z', fill: '#161a22' }, svg);
    const hillSnow = svgEl('path', { d: HILL, stroke: '#eaf4ff', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, svg);

    function tree(parent, h, leafColour) {
      /* a small deterministic tree drawn from (0, 0) upward: trunk, two levels of branches; tips carry leaves and blossoms */
      const g = svgEl('g', {}, parent), wood = svgEl('g', {}, g), cap = svgEl('g', {}, g);
      const leaves = svgEl('g', {}, g), bloom = svgEl('g', {}, g), tips = [];
      const w = h * 0.07;
      const trunk = `M${-w} 0 C ${-w * 0.7} ${-h * 0.4} ${-w * 0.4} ${-h * 0.6} 0 ${-h * 0.62}`
        + ` C ${w * 0.4} ${-h * 0.6} ${w * 0.7} ${-h * 0.4} ${w} 0 Z`;
      svgEl('path', { d: trunk, fill: '#7a5236' }, wood);
      const branch = (x0, y0, ang, len, lev) => {
        const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
        const d = `M${x0} ${y0} Q ${(x0 + x1) / 2 + Math.sin(ang) * len * 0.12} ${(y0 + y1) / 2} ${x1} ${y1}`;
        const sw = Math.max(1.6, w * (lev === 0 ? 0.9 : 0.5));
        svgEl('path', { d, stroke: '#7a5236', 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round' }, wood);
        svgEl('path', { d, stroke: '#eaf4ff', 'stroke-width': 2.2, fill: 'none', transform: 'translate(0 -2.5)' }, cap);
        if (lev < 2) [-0.42, 0.38].forEach((da) => branch(x1, y1, ang + da + (rnd() - 0.5) * 0.2, len * 0.66, lev + 1));
        else tips.push([x1, y1]);
      };
      [-2.25, -1.62, -0.95].forEach((a) => branch(0, -h * 0.58, a + (rnd() - 0.5) * 0.15, h * 0.3, 0));
      const R = h * 0.11;
      tips.forEach(([tx, ty]) => {
        svgEl('circle', { cx: tx, cy: ty, r: R * (0.8 + rnd() * 0.5), fill: leafColour }, leaves);
        for (let k = 0; k < 4; k++) {
          const b = svgEl('circle', { cx: tx + (rnd() - 0.5) * R * 2, cy: ty + (rnd() - 0.5) * R * 1.6,
            r: R * (0.28 + rnd() * 0.22), fill: rnd() < 0.62 ? '#fe6c9d' : '#ffd1e0' }, bloom);
          b.dataset.d = rnd();
        }
      });
      return { g, leaves, bloom: [...bloom.children], cap };
    }
    const blossom = (t, k) => t.bloom.forEach((b) => b.setAttribute('opacity', clamp((k - b.dataset.d * 0.5) * 2)));

    /* the fixed landscape's own trees, on the left-hand hill */
    const backTrees = [[96, 652, 140], [236, 640, 110]].map(([x, b, h]) => {
      const t = tree(svgEl('g', { transform: `translate(${x} ${b})` }, svg), h, '#4e8f5a');
      return t;
    });

    /* moving strip: the curves scroll left as the years pass; the present is at the right edge */
    const strip = svgEl('g', {}, svg);
    const lines = curves.map((c) => svgEl('path', { fill: 'none', stroke: c.colour || accent, 'stroke-width': 5,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, strip));
    const heads = curves.map((c) => svgEl('circle', { r: 8, cx: NOWX, fill: c.colour || accent }, strip));

    svgEl('rect', { x: 0, y: GROUND, width: W, height: 900 - GROUND, fill: '#11141b' }, svg);
    const groundSnow = svgEl('rect', { x: 0, y: GROUND - 4, width: W, height: 8, rx: 4, fill: '#eaf4ff' }, svg);

    /* roots under the ground, at their year on the strip; in spring each grows into a tree that flowers */
    const rootG = svgEl('g', {}, svg);
    const R = roots.map((r) => {
      const g = svgEl('g', {}, rootG), paths = [];
      [-1, -0.45, 0, 0.45, 1].forEach((d) => {
        const p = svgEl('path', { d: `M0 ${GROUND} C ${d * 24} ${GROUND + 40} ${d * 96} ${GROUND + 64} ${d * 132} ${GROUND + 96}`,
          stroke: '#8b5a2b', 'stroke-width': d === 0 ? 14 : 8, fill: 'none', 'stroke-linecap': 'round',
          pathLength: 1, 'stroke-dasharray': '1 1' }, g);
        paths.push(p);
      });
      const lab = svgEl('text', { y: 880, 'text-anchor': 'middle', fill: accent, 'font-size': 28, 'font-weight': 700 }, g);
      lab.textContent = r.label || '';
      const holder = svgEl('g', {}, g);
      const t = tree(holder, 190, '#5ba46a');
      return { r, g, paths, lab, holder, t };
    });

    /* a meadow that flowers in spring */
    const flowers = [];
    for (let k = 0; k < 46; k++) {
      const x = 20 + k * 34.5 + (rnd() - 0.5) * 18;
      const f = svgEl('g', { transform: `translate(${x.toFixed(1)} ${GROUND - 4})` }, svg);
      svgEl('path', { d: 'M0 0 V-16', stroke: '#5ba46a', 'stroke-width': 2.5 }, f);
      const c = rnd() < 0.5 ? '#fe6c9d' : rnd() < 0.5 ? '#f8b737' : '#ffd1e0';
      for (let p = 0; p < 5; p++) {
        svgEl('circle', { cx: Math.cos(p * 1.2566) * 5, cy: -18 + Math.sin(p * 1.2566) * 5, r: 4.2, fill: c }, f);
      }
      svgEl('circle', { cx: 0, cy: -18, r: 3, fill: '#fff3c4' }, f);
      f.dataset.d = rnd();
      flowers.push(f);
    }

    /* events: a stone on its line and a card that rises above it */
    const stoneG = svgEl('g', {}, svg), cardG = svgEl('g', {}, svg);
    const LANES = [176, 244, 312], CH = 56, FS = 28, PAD = 18;
    const E = events.map((ev) => {
      const ci = ev.curve === undefined ? (curves.length ? 0 : -1) : ev.curve;
      const colour = curves[ci] ? curves[ci].colour || accent : '#e9eef7';
      const stone = svgEl('circle', { r: 0, fill: '#e9eef7', stroke: colour, 'stroke-width': 3 }, stoneG);
      const g = svgEl('g', { opacity: 0 }, cardG);
      const lead = svgEl('line', { stroke: colour, 'stroke-width': 2, 'stroke-dasharray': '4 6' }, g);
      const box = svgEl('rect', { height: CH, rx: 12, fill: 'rgba(16,20,30,.94)', stroke: colour, 'stroke-width': 2 }, g);
      const tx = svgEl('text', { 'font-size': FS, fill: '#e9eef7' }, g);
      const a = svgEl('tspan', { fill: colour, 'font-weight': 700 }, tx);
      a.textContent = format(ev.year) + '  ';
      svgEl('tspan', {}, tx).textContent = ev.label;
      const est = (format(ev.year).length + 2 + ev.label.length) * FS * 0.6 + 2 * PAD;
      return { ev, ci, stone, g, lead, box, tx, w: 0, est, lane: 0, ta: Infinity, settle: Infinity };
    });

    /* falling snow, behind the cards: the ambient loop moves the layer; the season sets how much shows */
    const snow = svgEl('g', { opacity: 0 }, svg), fall = svgEl('g', {}, snow);
    svg.insertBefore(snow, stoneG);
    for (let k = 0; k < 70; k++) {
      const x = rnd() * W, y = rnd() * 900, r = (1.5 + rnd() * 2.5).toFixed(1);
      svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: '#eaf4ff' }, fall);
      svgEl('circle', { cx: x.toFixed(1), cy: (y - 900).toFixed(1), r, fill: '#eaf4ff' }, fall);
    }

    /* readout, season name and curve legend (top left) */
    const yearText = svgEl('text',
      { x: 64, y: 112 + hy, opacity: showYear ? 1 : 0, 'font-size': 84, 'font-weight': 700, fill: '#e9eef7' }, svg);
    yearText.style.fontVariantNumeric = 'tabular-nums';
    const seasonText = svgEl('text', { x: 66, y: 162 + hy, 'font-size': 32, fill: '#c9d3e3' }, svg);
    curves.forEach((c, i) => {
      const y = 222 + hy + i * 44;
      svgEl('line', { x1: 66, x2: 110, y1: y - 9, y2: y - 9, stroke: c.colour || accent, 'stroke-width': 5,
        'stroke-linecap': 'round' }, svg);
      svgEl('text', { x: 124, y, 'font-size': 28, fill: '#c9d3e3' }, svg).textContent = c.label || '';
    });

    /* ---------- time: the clock is the timeline's own time; year comes from keys laid out in play() ---------- */
    const clock = { t: 0 };
    let keys = [[0, Y0]], T0 = 0, played = false;
    const yearAt = (t) => {
      if (t <= keys[0][0]) return keys[0][1];
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [a, ya] = keys[i - 1], [b, yb] = keys[i];
        return ya + (yb - ya) * ease((t - a) / ((b - a) || 1));
      }
      return keys[keys.length - 1][1];
    };
    const timeOf = (y) => {
      /* first time the year reaches y (years only ever grow along the timeline) */
      const end = keys[keys.length - 1];
      if (y < keys[0][1]) return -Infinity;
      if (y > end[1] + 1e-6) return Infinity;
      let a = keys[0][0], b = end[0];
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (yearAt(m) < y) a = m; else b = m; }
      return b;
    };

    function draw() {
      const t = clock.t, year = yearAt(t);
      const sx = (y) => NOWX + (y - year) * K;
      svg.style.opacity = played ? ease(clamp((t - T0) / 0.8)).toFixed(3) : 1;

      /* season */
      const { w, top, best } = weights(year);
      const sum = KINDS.reduce((s, k) => s + w[k], 0) || 1;
      KINDS.forEach((k) => { w[k] /= sum; });
      horizon.setAttribute('stop-color', mixAll(KINDS.map((k) => [HORIZON[k], w[k] + 1e-4])));
      const warm = w.summer + 0.7 * w.spring + 0.35 * w.thaw;
      sun.setAttribute('fill', mixAll([['#9fb3c4', 1 - warm], ['#ffc24d', warm]]));
      sun.setAttribute('opacity', (0.3 + 0.7 * warm).toFixed(3));
      sunGlow.setAttribute('opacity', warm.toFixed(3));
      const cover = w.winter + 0.4 * w.thaw;
      hillSnow.setAttribute('opacity', cover.toFixed(3));
      groundSnow.setAttribute('opacity', cover.toFixed(3));
      snow.setAttribute('opacity', (0.85 * clamp(w.winter * 1.2)).toFixed(3));
      const bloom = w.spring;
      backTrees.forEach((tr) => {
        tr.leaves.setAttribute('opacity', (w.summer + 0.3 * w.thaw + 0.5 * w.spring).toFixed(3));
        tr.cap.setAttribute('opacity', w.winter.toFixed(3));
        blossom(tr, bloom);
      });
      flowers.forEach((f) => f.setAttribute('opacity', clamp((bloom - f.dataset.d * 0.6) * 2.5).toFixed(3)));
      seasonText.textContent = top && top.label ? top.label : '';
      seasonText.setAttribute('opacity', clamp((best - 0.5) * 2).toFixed(3));
      yearText.textContent = format(year);
      if (onYear) onYear(year);

      /* curves: from the left edge of the frame up to the present */
      curves.forEach((c, i) => {
        const a = Math.max(c.points[0][0], year - span - 0.5), b = Math.min(c.points[c.points.length - 1][0], year);
        let d = '';
        const n = Math.ceil((b - a) / 0.2);
        for (let k = 0; b > a && k <= n; k++) {
          const y = a + (b - a) * k / n;
          d += (d ? ' L' : 'M') + sx(y).toFixed(1) + ' ' + vy(valueAt(c, y)).toFixed(1);
        }
        lines[i].setAttribute('d', d || 'M0 0');
        heads[i].setAttribute('cy', vy(valueAt(c, year)).toFixed(1));
        heads[i].setAttribute('opacity', year >= c.points[0][0] && year <= b + 1e-6 ? 1 : 0);
      });

      /* roots grow once their year has passed; trees grow and flower with the spring */
      R.forEach((r) => {
        const x = sx(r.r.year), gr = ease(ramp(year, r.r.year, r.r.year + 1.5));
        r.g.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
        r.g.setAttribute('opacity', x < -160 || x > W + 160 ? 0 : 1);
        r.paths.forEach((p) => p.setAttribute('stroke-dashoffset', (1 - gr).toFixed(3)));
        r.lab.setAttribute('opacity', gr.toFixed(3));
        const g = trees ? Math.min(ease(ramp(year, r.r.year + 1, r.r.year + 2.5)), w.spring) : 0;
        r.holder.setAttribute('transform', `translate(0 ${GROUND}) scale(${(0.35 + 0.65 * g).toFixed(3)} ${g.toFixed(3)})`);
        r.holder.setAttribute('opacity', g > 0.01 ? 1 : 0);
        r.t.leaves.setAttribute('opacity', (0.4 * g).toFixed(3));
        r.t.cap.setAttribute('opacity', 0);
        blossom(r.t, clamp((g - 0.5) * 2));
      });

      /* cards: rise as their year arrives, hold, ride with the strip, then shrink into a stone on their line */
      E.forEach((c) => {
        /* measured on every draw: the first draws can run before the web font has loaded */
        const L = c.tx.getComputedTextLength ? c.tx.getComputedTextLength() : 0;
        if (L > 0) c.w = L + 2 * PAD;
        const wd = c.w || c.est, xr = sx(c.ev.year), xl = xr - wd, top = LANES[c.lane];
        const px = xr, py = lineY(c.ci, c.ev.year), dt = t - c.ta;
        const rise = ease(dt / 0.6);
        const settle = Math.max(ease((t - c.settle) / 0.8), ease((520 - xl) / 120));
        c.box.setAttribute('x', xl.toFixed(1));
        c.box.setAttribute('y', top);
        c.box.setAttribute('width', wd.toFixed(1));
        c.tx.setAttribute('x', (xl + PAD).toFixed(1));
        c.tx.setAttribute('y', top + 39);
        c.lead.setAttribute('x1', xr - 1);
        c.lead.setAttribute('x2', xr - 1);
        c.lead.setAttribute('y1', top + CH);
        c.lead.setAttribute('y2', (py - 12).toFixed(1));
        const s = 1 - 0.85 * settle, dy = 28 * (1 - rise);
        c.g.setAttribute('transform', `translate(${px.toFixed(1)} ${(py + dy).toFixed(1)}) scale(${s.toFixed(3)})`
          + ` translate(${(-px).toFixed(1)} ${(-py).toFixed(1)})`);
        c.g.setAttribute('opacity', (dt >= 0 ? rise * (1 - settle) : 0).toFixed(3));
        const on = dt >= 0 && xr > -20 ? 1 : 0;
        c.stone.setAttribute('cx', px.toFixed(1));
        c.stone.setAttribute('cy', py.toFixed(1));
        c.stone.setAttribute('r', (on * 9 * Math.max(clamp(settle * 1.6 - 0.4), 0.35 * rise)).toFixed(2));
      });
    }

    /* lanes: a card takes the lowest lane free of earlier cards it would overlap; if none, the oldest one settles early */
    function lanes() {
      const busy = LANES.map(() => null);
      E.forEach((c) => {
        if (!isFinite(c.ta)) return;
        const left = c.ev.year * K - c.est;
        const clash = (p) => p && p.ev.year * K > left && p.settle + 0.8 > c.ta;
        let lane = busy.findIndex((p) => !clash(p));
        if (lane < 0) {
          lane = busy.reduce((m, p, i) => (p.ta < busy[m].ta ? i : m), 0);
          busy[lane].settle = Math.min(busy[lane].settle, Math.max(busy[lane].ta + 0.8, c.ta - 0.6));
        }
        c.lane = lane;
        busy[lane] = c;
      });
    }

    /* ambient: the snow layer falls and the curve heads breathe; the season decides how much snow shows */
    const ambient = gsap.timeline({ paused: true })
      .fromTo(fall, { y: 0 }, { y: 900, duration: 14, ease: 'none', repeat: -1 }, 0);
    if (heads.length) ambient.to(heads, { attr: { r: 12 }, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0);

    draw();
    const min = [];
    for (let i = 0; i < from; i++) min.push('');
    if (selfPlay) min.push(secs(Y0, Y1, o));
    else {
      min.push(1);
      let a = Y0;
      steps.forEach((s) => { min.push(secs(a, s.to, s)); a = s.to; });
    }

    return {
      root: svg,
      last: from + steps.length,
      min,
      play(tl, at) {
        T0 = at(from).t;
        const last = at(from + steps.length);
        const T1 = last.t + last.d;
        if (selfPlay) keys = [[T0, Y0], [T1, Y1]];
        else {
          keys = [[at(from).t + at(from).d, Y0]];
          steps.forEach((s, i) => { const k = at(from + 1 + i); keys.push([k.t + k.d, s.to]); });
        }
        /* a card holds `hold` seconds, but never settles across a step's end: it stays readable at the rest */
        const ends = keys.map((k) => k[0]);
        E.forEach((c) => {
          c.ta = timeOf(c.ev.year);
          c.settle = c.ta + hold;
          ends.forEach((e) => { if (c.settle < e + 0.2 && c.settle + 0.8 > e) c.settle = e + 0.2; });
        });
        lanes();
        played = true;
        clock.t = T0;
        tl.fromTo(clock, { t: T0 }, { t: T1, duration: T1 - T0, ease: 'none', onUpdate: draw }, T0);
        draw();
      },
      ambient,
    };
  };
})();
