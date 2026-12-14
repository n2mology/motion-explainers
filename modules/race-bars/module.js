/* race-bars: a race in lanes. Each lane has a runner that moves along a shared time axis; as it passes a period,
 * that period's bar rises from the lane. A finish line waits ahead. Optional hatched caps stack on a bar, and value
 * rows past the finish line grow as horizontal bars. Every bar, cap and row uses one shared scale (pixels per unit).
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const out3 = (u) => 1 - Math.pow(1 - clamp(u), 3);
  const inOut = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
  let copies = 0;

  function compact(v) {
    const a = Math.abs(v), s = (x, u) => String(+x.toPrecision(3)) + u;
    if (a >= 1e9) return s(v / 1e9, 'B');
    if (a >= 1e6) return s(v / 1e6, 'M');
    if (a >= 1e3) return s(v / 1e3, 'k');
    return String(+v.toPrecision(3));
  }

  const SAMPLE = {
    lanes: [
      { name: 'Lane A', color: '#ffd36b', values: [4, 6, 9, 10, 14, 21, 30, 44, 70, 61, 72, 110], cap: { value: 12 } },
      { name: 'Lane B', color: '#7fb4ff', values: [1, 1, 2, 5, 7, 14, 14, 17, 26, 15, 10, 12], cap: { value: 16, high: 34 } },
    ],
    rows: [
      { label: 'Row 1', value: 220, month: 'Mar', lane: 0 }, { label: 'Row 2', value: 150, month: 'Jan', lane: 0 },
      { label: 'Row 3', value: 48, month: 'Jul', lane: 1 }, { label: 'Row 4', value: 15, month: 'Feb', lane: 1 },
    ],
  };

  MODULES['race-bars'] = function (el, o = {}) {
    const from = o.from || 0, id = 'race-bars-' + (++copies);
    const C = Object.assign({ ink: '#e9eef7', muted: '#9aa7bd', line: '#3a4760', panel: '#0f1522', finish: '#e9eef7',
      row: '#c9d3e3' }, o.colors);
    const fmt = o.format || compact;
    const COLS = ['#ffd36b', '#7fb4ff', '#7bd88f', '#fe6c9d'];
    const lanes = (o.lanes || SAMPLE.lanes).map((l, i) => Object.assign({ i, color: COLS[i % 4] }, l));
    const rows = o.rows || (o.lanes ? [] : SAMPLE.rows);
    const n = Math.max(...lanes.map((l) => l.values.length));
    const ticks = o.ticks || Array.from({ length: n }, (_, i) => String(i + 1));
    const raceSec = o.seconds || 6;
    const hasCaps = lanes.some((l) => l.cap);
    const capR = hasCaps ? 1 : -1, rowR = rows.length ? (hasCaps ? 2 : 1) : -1;
    const R = Math.max(0, capR, rowR);

    /* ---- layout and the one shared scale ---- */
    const NX = 230, LX0 = 270, FX = rows.length ? 1030 : 1430, LX1 = FX - 40;
    const TOP = 170, BOT = 790, HL = (BOT - TOP) / lanes.length;
    const slot = (LX1 - LX0) / n, bw = Math.min(48, slot * 0.7);
    const RX = FX + 90, RW = 1580 - RX - 180;
    lanes.forEach((l, i) => {
      l.base = TOP + HL * (i + 1) - 10;
      l.cap = l.cap ? Object.assign({ at: l.values.length - 1 }, l.cap) : null;
      const c = l.cap;
      l.top = Math.max(...l.values, c ? l.values[c.at] + (c.high || c.value) : 0);
    });
    const SC = Math.min(...lanes.map((l) => (HL - 84) / (l.top || 1)),
      rows.length ? RW / Math.max(...rows.map((r) => r.value)) : Infinity);
    const valueAt = o.valueAt || [n - 1];

    /* ---- drawing ---- */
    const svgEl = DECK.svgEl;
    const svg = svgEl('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900, class: 'race-bars',
      'font-family': o.font || 'Inter, system-ui, sans-serif' }, el);
    const text = (p, x, y, s, size, fill, anchor = 'start', weight = 400) => {
      const t = svgEl('text', { x, y, 'font-size': size, fill, 'text-anchor': anchor, 'font-weight': weight }, p);
      t.textContent = s;
      return t;
    };
    const defs = svgEl('defs', {}, svg);
    const hatch = (key, color) => {
      const p = svgEl('pattern', { id: id + '-' + key, width: 9, height: 9, patternUnits: 'userSpaceOnUse',
        patternTransform: 'rotate(45)' }, defs);
      svgEl('rect', { width: 9, height: 9, fill: C.panel }, p);
      svgEl('rect', { width: 4, height: 9, fill: color }, p);
      return `url(#${id}-${key})`;
    };
    const root = svgEl('g', { class: 'race-bars-root', opacity: 0 }, svg);

    const legend = o.legend || { bar: 'measured', cap: 'added' };
    const legBar = svgEl('g', { opacity: hasCaps ? 1 : 0 }, root), legCap = svgEl('g', { opacity: 0 }, root);
    svgEl('rect', { x: LX0, y: 104, width: 24, height: 24, rx: 3, fill: C.muted }, legBar);
    const legT = text(legBar, LX0 + 34, 125, legend.bar, 24, C.muted);
    svgEl('rect', { x: 0, y: 104, width: 24, height: 24, rx: 3, fill: hatch('legend', C.muted) }, legCap);
    text(legCap, 34, 125, legend.cap, 24, C.muted);

    const axis = svgEl('g', { class: 'race-bars-axis' }, root);
    const last = lanes[lanes.length - 1].base;
    const every = Math.max(1, Math.ceil(90 / slot));
    for (let i = 0; i < n; i++) {
      const x = LX0 + slot * (i + 0.5);
      svgEl('line', { x1: x, x2: x, y1: last + 6, y2: last + 16, stroke: C.line, 'stroke-width': 2 }, axis);
      if ((n - 1 - i) % every === 0) text(axis, x, last + 48, ticks[i], 22, C.muted, 'middle');
    }

    const fin = svgEl('g', { class: 'race-bars-finish', opacity: 0 }, root);
    const rowsN = Math.ceil((last + 12 - TOP + 20) / 16);
    for (let r = 0; r < rowsN; r++) {
      for (let c = 0; c < 2; c++) {
        svgEl('rect', { x: FX + c * 12, y: TOP - 20 + r * 16, width: 12, height: 8, fill: (r + c) % 2 ? C.finish : C.line }, fin);
      }
    }
    text(fin, FX + 12, TOP - 34, o.finish || 'finish', 26, C.finish, 'middle', 700);

    lanes.forEach((l) => {
      svgEl('line', { x1: LX0 - 10, x2: FX, y1: l.base, y2: l.base, stroke: C.line, 'stroke-width': 2 }, root);
      text(root, NX, l.base + 9, l.name, 26, C.ink, 'end', 600);
      l.bars = l.values.map((v, i) => svgEl('rect', { x: LX0 + slot * i + (slot - bw) / 2, y: l.base, width: bw, height: 0,
        rx: 3, fill: l.color, class: 'race-bars-bar' }, root));
      if (l.cap) {
        const c = l.cap, x = LX0 + slot * c.at + (slot - bw) / 2, top = l.base - l.values[c.at] * SC;
        c.g = svgEl('g', { opacity: 0 }, root);
        const fill = hatch('lane' + l.i, l.color);
        svgEl('rect', { x, y: top - c.value * SC, width: bw, height: Math.max(2, c.value * SC), fill }, c.g);
        if (c.high > c.value) {
          svgEl('rect', { x, y: top - c.high * SC, width: bw, height: (c.high - c.value) * SC, fill, opacity: 0.45 }, c.g);
        }
        c.h = (c.high || c.value) * SC;
        const lab = c.label || '+' + fmt(c.value) + (c.high > c.value ? '–' + fmt(c.high) : '');
        c.t = text(root, 0, 0, lab, 22, C.muted, 'middle');
      }
      l.vals = valueAt.filter((i) => i >= 0 && i < l.values.length)
        .map((i) => ({ i, t: text(root, 0, 0, fmt(l.values[i]), 24, C.ink, 'middle', 700) }));
      l.run = svgEl('circle', { cx: LX0, cy: l.base, r: 14, fill: l.color, stroke: C.panel, 'stroke-width': 3,
        class: 'race-bars-runner' }, root);
    });

    const rowG = svgEl('g', { class: 'race-bars-rows' }, root);
    const rowTitle = o.rowsTitle ? text(rowG, RX, TOP - 34, o.rowsTitle, 26, C.ink, 'start', 700) : null;
    const pitch = Math.min(90, (BOT - TOP) / Math.max(1, rows.length));
    const laneOf = (ref) => lanes.find((l) => l.i === ref || l.name === ref);
    const rowEls = rows.map((r, k) => {
      const y = TOP + 10 + k * pitch, g = svgEl('g', { opacity: 0 }, rowG), w = Math.max(2, r.value * SC);
      const lane = laneOf(r.lane);
      text(g, RX, y + 24, r.label, 26, C.ink, 'start', 600);
      const bar = svgEl('rect', { x: RX, y: y + 36, width: 0, height: 26, rx: 3, fill: lane ? lane.color : C.row }, g);
      const t = text(g, RX + w + 12, y + 58, fmt(r.value) + (r.month ? ' (' + r.month + ')' : ''), 24, C.muted);
      return { g, bar, w, t };
    });

    /* ---- timing ---- */
    const clocks = Array.from({ length: R + 1 }, () => ({ s: 0 }));
    const capLanes = lanes.filter((l) => l.cap);
    const need = [0.6 + raceSec + 0.6];
    if (capR > 0) need[capR] = 0.5 + capLanes.length * 0.5 + 0.6;
    if (rowR > 0) need[rowR] = 0.4 + rows.length * 0.35 + 0.7;
    const min = [];
    for (let k = 0; k <= from + R; k++) min.push(k < from ? '' : +need[k - from].toFixed(2));

    let legPlaced = false;
    function draw() {
      const s0 = clocks[0].s;
      root.setAttribute('opacity', clamp(s0 / 0.5));
      fin.setAttribute('opacity', clamp(s0 / 0.6));
      const yr = n * inOut(clamp((s0 - 0.6) / raceSec));
      const cs = capR > 0 ? clocks[capR].s : 0;
      if (hasCaps && !legPlaced) {
        let w = 0;
        try { w = legT.getComputedTextLength(); } catch (e) { w = 0; }
        legPlaced = w > 0 && (!document.fonts || document.fonts.status === 'loaded');
        legCap.setAttribute('transform', `translate(${LX0 + 34 + (w || legend.bar.length * 13) + 36} 0)`);
      }
      legCap.setAttribute('opacity', clamp((cs - 0.2) / 0.3));
      lanes.forEach((l) => {
        l.run.setAttribute('cx', LX0 + slot * yr);
        const hs = l.values.map((v, i) => {
          const f = clamp((yr - i - 0.15) / 0.6), h = f > 0 ? Math.max(3, v * SC * out3(f)) : 0;
          l.bars[i].setAttribute('y', l.base - h);
          l.bars[i].setAttribute('height', h);
          return h;
        });
        let cp = 0;
        if (l.cap) {
          const k = capLanes.indexOf(l), u = clamp((cs - 0.5 - k * 0.5) / 0.5);
          cp = out3(u);
          l.cap.g.setAttribute('opacity', cp);
          l.cap.g.setAttribute('transform', `translate(0 ${-16 * (1 - cp)})`);
        }
        l.vals.forEach(({ i, t }) => {
          const capped = l.cap && l.cap.at === i, x = LX0 + slot * (i + 0.5);
          const y = l.base - hs[i] - (capped ? l.cap.h * cp : 0) - 12;
          t.setAttribute('x', Math.min(x, FX - 14 - fmt(l.values[i]).length * 7));
          t.setAttribute('y', y);
          t.setAttribute('opacity', clamp((yr - i - 0.6) / 0.3));
          if (capped) {
            l.cap.t.setAttribute('x', Math.min(x, FX - 14 - l.cap.t.textContent.length * 6.5));
            l.cap.t.setAttribute('y', y - 30);
            l.cap.t.setAttribute('opacity', cp);
          }
        });
        if (l.cap && !l.vals.some((v) => v.i === l.cap.at)) {
          const x = LX0 + slot * (l.cap.at + 0.5);
          l.cap.t.setAttribute('x', Math.min(x, FX - 14 - l.cap.t.textContent.length * 6.5));
          l.cap.t.setAttribute('y', l.base - hs[l.cap.at] - l.cap.h * cp - 12);
          l.cap.t.setAttribute('opacity', cp);
        }
      });
      const rs = rowR > 0 ? clocks[rowR].s : 0;
      if (rowTitle) rowTitle.setAttribute('opacity', clamp(rs / 0.3));
      rowEls.forEach((r, k) => {
        const u = clamp((rs - 0.3 - k * 0.35) / 0.5);
        r.g.setAttribute('opacity', clamp(u * 3));
        r.bar.setAttribute('width', r.w * out3(u));
        r.t.setAttribute('opacity', clamp((u - 0.6) / 0.4));
      });
    }
    draw();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { legPlaced = false; draw(); });

    return {
      root: svg, last: from + R, min,
      play(tl, at) {
        clocks.forEach((c, r) => {
          const w = at(from + r);
          tl.fromTo(c, { s: 0 }, { s: w.d, duration: w.d, ease: 'none', immediateRender: false, onUpdate: draw }, w.t);
        });
      },
      ambient: gsap.timeline({ paused: true })
        .to(lanes.map((l) => l.run), { attr: { r: 17 }, duration: 0.5, yoyo: true, repeat: -1, stagger: 0.25, ease: 'sine.inOut' }),
    };
  };
})();
