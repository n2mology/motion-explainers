/* year-rail: a time rail with year ticks and a marker that travels to one pin per build step.
 * The year beside the marker counts smoothly as it moves. Everything is drawn from one clock { a, p }:
 * a (0..1) draws the rail in, p is the pin the marker has reached (-1 = the start year, 0 = first pin, ...). */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};

  const STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function injectCss() {
    if (document.querySelector('style[data-module="year-rail"]')) return;
    const st = document.createElement('style');
    st.dataset.module = 'year-rail';
    st.textContent = 'svg.year-rail { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }';
    document.head.appendChild(st);
  }

  MODULES['year-rail'] = function (el, o = {}) {
    const from = o.from || 0;
    const vertical = o.orientation === 'vertical';
    const range = o.range || [1900, 2000];
    const pins = (o.pins || [
      { year: 1912, label: 'first survey' },
      { year: 1958, label: 'second survey' },
      { year: 1994, label: 'third survey' },
    ]).slice().sort((a, b) => a.year - b.year);
    const startYear = Math.min(o.startYear === undefined ? range[0] : o.startYear, pins[0].year);
    /* anchors [[year, px], ...] bend the rail: piecewise linear between them, so a crowded era can get more room */
    const anchors = o.anchors ? o.anchors.slice().sort((a, b) => a[0] - b[0]) : null;
    const span = anchors ? [anchors[0][1], anchors[anchors.length - 1][1]] : o.span || (vertical ? [120, 780] : [160, 1440]);
    const drawIn = o.drawIn !== false;
    const cross = o.at === undefined ? (vertical ? 260 : 450) : o.at;
    const C = {
      rail: o.rail || '#4a5568',
      accent: o.accent || '#ffd36b',
      ink: o.ink || '#e9eef7',
      muted: o.muted || '#9aa7bd',
      bg: o.bg || '#0f1522',
    };
    const font = o.font || 'Inter, system-ui, sans-serif';
    const yearSize = Math.max(26, o.yearSize || 40);
    const labelSize = Math.max(26, o.labelSize || 28);
    const tickSize = Math.max(26, o.tickSize || 26);
    const format = o.format || ((y) => String(Math.round(y)));

    /* year -> position along the rail, and a point on the stage */
    const along = (y) => {
      if (!anchors) return span[0] + (span[1] - span[0]) * (y - range[0]) / (range[1] - range[0]);
      let i = 1;
      while (i < anchors.length - 1 && y > anchors[i][0]) i++;
      const [y0, s0] = anchors[i - 1], [y1, s1] = anchors[i];
      return s0 + (s1 - s0) * (y - y0) / (y1 - y0);
    };
    const pt = (s) => (vertical ? [cross, s] : [s, cross]);

    let ticks = o.ticks;
    if (!ticks) {
      const perYear = Math.abs(span[1] - span[0]) / (range[1] - range[0]);
      const gap = vertical ? 64 : 120;
      const step = STEPS.find((s) => s * perYear >= gap) || STEPS[STEPS.length - 1];
      ticks = [];
      for (let y = Math.ceil(range[0] / step) * step; y <= range[1]; y += step) ticks.push(y);
    }

    injectCss();
    const svg = DECK.svgEl('svg', { class: 'year-rail', viewBox: '0 0 1600 900', width: 1600, height: 900 }, el);
    const all = DECK.svgEl('g', { 'font-family': font }, svg);
    const tickG = DECK.svgEl('g', {}, all);
    const base = DECK.svgEl('line', { stroke: C.rail, 'stroke-width': 4, 'stroke-linecap': 'round' }, all);
    const on = DECK.svgEl('line', { stroke: C.accent, 'stroke-width': 4, 'stroke-linecap': 'round' }, all);

    const tickEls = ticks.map((y) => {
      const s = along(y), [x, yy] = pt(s);
      const g = DECK.svgEl('g', {}, tickG);
      const mark = vertical ? { x1: x - 9, y1: yy, x2: x + 9, y2: yy } : { x1: x, y1: yy - 9, x2: x, y2: yy + 9 };
      DECK.svgEl('line', Object.assign({ stroke: C.rail, 'stroke-width': 3 }, mark), g);
      const t = DECK.svgEl('text', vertical
        ? { x: x - 26, y: yy, dy: '0.35em', 'text-anchor': 'end' }
        : { x, y: yy + 50, 'text-anchor': 'middle' }, g);
      t.setAttribute('fill', C.muted);
      t.setAttribute('font-size', tickSize);
      t.textContent = format(y);
      return { g, f: (s - span[0]) / (span[1] - span[0]) };
    });

    const pinEls = pins.map((p) => {
      const [x, y] = pt(along(p.year));
      const dot = DECK.svgEl('circle', { cx: x, cy: y, r: 7, fill: C.bg, stroke: C.rail, 'stroke-width': 3 }, all);
      let lab = null;
      if (p.label) {
        lab = DECK.svgEl('text', vertical
          ? { x: x + 40 + yearSize * 2.9, y, dy: '0.35em', 'text-anchor': 'start' }
          : { x, y: y - 44 - yearSize * 1.1, 'text-anchor': 'middle' }, all);
        lab.setAttribute('fill', C.ink);
        lab.setAttribute('font-size', labelSize);
        lab.setAttribute('font-weight', 600);
        lab.textContent = p.label;
      }
      return { dot, lab, x0: x };
    });

    const ring = DECK.svgEl('circle', { r: 14, fill: 'none', stroke: C.accent, 'stroke-width': 3, 'stroke-opacity': 0 }, all);
    const marker = DECK.svgEl('circle', { r: 14, fill: C.bg, stroke: C.accent, 'stroke-width': 5 }, all);
    const year = DECK.svgEl('text', vertical
      ? { dx: 34, dy: '0.35em', 'text-anchor': 'start' }
      : { dy: -36, 'text-anchor': 'middle' }, all);
    year.setAttribute('fill', C.accent);
    year.setAttribute('font-size', yearSize);
    year.setAttribute('font-weight', 700);

    /* y: a year set by the scene's own clock through year(); it overrides the pins while set */
    const S = { a: drawIn ? 0 : 1, p: -1, y: null };
    const yearAt = (p) => {
      if (p <= -1) return startYear;
      const i = Math.floor(p), f = p - i;
      const y0 = i < 0 ? startYear : pins[Math.min(i, pins.length - 1)].year;
      const y1 = pins[Math.min(i + 1, pins.length - 1)].year;
      return y0 + (y1 - y0) * f;
    };
    /* keep a horizontal label on the stage: measured here, because a hidden element has no layout */
    const keepIn = (t, x) => {
      const w = t.getComputedTextLength ? t.getComputedTextLength() : 0;
      t.setAttribute('x', clamp(x, 24 + w / 2, 1576 - w / 2));
    };

    function draw() {
      const a = S.a;
      all.setAttribute('opacity', clamp(a * 3, 0, 1));
      const [bx0, by0] = pt(span[0]), [bx1, by1] = pt(span[0] + (span[1] - span[0]) * a);
      base.setAttribute('x1', bx0); base.setAttribute('y1', by0);
      base.setAttribute('x2', bx1); base.setAttribute('y2', by1);
      tickEls.forEach((t) => t.g.setAttribute('opacity', clamp((a - t.f) * 6 + 1, 0, 1)));

      const y = S.y === null ? yearAt(S.p) : S.y, [mx, my] = pt(along(y));
      on.setAttribute('x1', bx0); on.setAttribute('y1', by0);
      on.setAttribute('x2', mx); on.setAttribute('y2', my);
      [marker, ring].forEach((c) => { c.setAttribute('cx', mx); c.setAttribute('cy', my); });
      const show = clamp((a - 0.5) * 4, 0, 1);
      marker.setAttribute('opacity', show);
      ring.setAttribute('opacity', show);
      year.setAttribute('opacity', show);
      year.setAttribute('x', mx);
      year.setAttribute('y', my);
      year.textContent = format(y);
      if (!vertical) keepIn(year, mx);

      const cur = Math.floor(S.p + 0.001);
      pinEls.forEach((pe, i) => {
        const reached = S.p >= i - 0.001;
        pe.dot.setAttribute('fill', reached ? C.accent : C.bg);
        pe.dot.setAttribute('stroke', reached ? C.accent : C.rail);
        pe.dot.setAttribute('opacity', clamp(a * 2 - 1, 0, 1));
        if (!pe.lab) return;
        const k = clamp((S.p - (i - 0.25)) / 0.25, 0, 1);
        pe.lab.setAttribute('opacity', k * (i === cur ? 1 : 0.7));
        pe.lab.setAttribute('fill', i === cur ? C.ink : C.muted);
        if (!vertical) keepIn(pe.lab, pe.x0);
      });
    }
    draw();

    const min = [];
    for (let i = 0; i < from; i++) min.push('');
    min.push(1.6);
    for (let i = 1; i < pins.length; i++) min.push(1.2);

    return {
      root: svg,
      last: from + pins.length - 1,
      min,
      play(tl, at) {
        const w = at(from), appear = drawIn ? Math.min(0.6, w.d * 0.4) : 0;
        const move = (d) => (o.travel ? Math.min(o.travel, d) : d);
        if (drawIn) tl.fromTo(S, { a: 0 }, { a: 1, duration: appear, ease: 'power1.out', onUpdate: draw }, w.t);
        tl.fromTo(S, { p: -1 }, {
          p: 0, duration: move(w.d - appear), ease: 'power2.inOut', immediateRender: false, onUpdate: draw,
        }, w.t + appear);
        for (let i = 1; i < pins.length; i++) {
          const s = at(from + i);
          tl.fromTo(S, { p: i - 1 }, {
            p: i, duration: move(s.d), ease: 'power2.inOut', immediateRender: false, onUpdate: draw,
          }, s.t);
        }
      },
      /* set the marker to a year from the scene's own clock tween (call it in that tween's onUpdate) */
      year(y) {
        S.y = y;
        draw();
      },
      ambient: gsap.timeline({ paused: true, repeat: -1 }).fromTo(ring,
        { attr: { r: 14 }, strokeOpacity: 0.8 },
        { attr: { r: 34 }, strokeOpacity: 0, duration: 1.6, ease: 'power1.out', immediateRender: false }),
    };
  };
})();
