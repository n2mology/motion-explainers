/* glossary: linked terms on a slowly turning globe. Click a term to bring it forward with its neighbours in a ring and
 * open a panel with its definition and a small looping diagram. Drag to spin the globe; a drag never counts as a click.
 * The scene that uses it carries data-noclick, and calls reset() from DECK.onEnter so every entry starts closed.
 * Diagram templates live in MODULES.glossary.templates: each is fn(g, labels, clock) and returns update(), which
 * draws the whole picture from clock.t (seconds) alone, so it replays cleanly. */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  const TAU = Math.PI * 2;
  const FOC = 1100;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sm = (x) => {
    const c = clamp(x);
    return c * c * (3 - 2 * c);
  };
  const ramp = (t, a, b) => sm((t - a) / (b - a));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const hash = (i) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const mk = (tag, attrs, parent) => DECK.svgEl(tag, attrs, parent);
  const fontsReady = () => !document.fonts || document.fonts.status === 'loaded';

  /* ---------- small drawing helpers for the diagrams (a 520 x 320 box) ---------- */
  const txt = (p, x, y, s, cls = 'glossary-t', anchor = 'middle') => {
    const t = mk('text', { x, y, class: cls, 'text-anchor': anchor }, p);
    t.textContent = s;
    return t;
  };
  const textW = (s) => String(s).length * 13 + 4; /* 22px bold, estimated */
  const pillW = (s) => textW(s) + 28;
  /* a rounded label centred on its own origin; place it with put() */
  const pill = (p, s, cls = 'glossary-pill') => {
    const g = mk('g', {}, p), w = pillW(s);
    mk('rect', { x: -w / 2, y: -18, width: w, height: 36, rx: 18, class: cls }, g);
    txt(g, 0, 8, s, 'glossary-pt');
    return g;
  };
  const put = (e, x, y, s = 1) => {
    const sc = s === 1 ? '' : ` scale(${s.toFixed(3)})`;
    e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${sc}`);
  };
  const show = (e, v) => e.setAttribute('opacity', clamp(v).toFixed(3));
  const cls = (e, c) => e.setAttribute('class', c);
  /* a tick or a cross drawn as a path, centred on (x, y): fonts don't carry these glyphs everywhere */
  const mark = (p, x, y, bad, s = 12) => mk('path', {
    d: bad ? `M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`
      : `M${x - s} ${y} L${x - s / 3} ${y + s * 0.75} L${x + s} ${y - s}`,
    class: 'glossary-mk ' + (bad ? 'glossary-mkbad' : 'glossary-mkgood'),
  }, p);
  const pick = (labels, def) => (labels && labels.length ? labels : def);
  const spreadX = (n, a, b) => Array.from({ length: n }, (_, i) => (n < 2 ? (a + b) / 2 : a + (i * (b - a)) / (n - 1)));

  /* ---------- diagram templates ---------- */
  const TPL = {};

  /* stages in a row; a dot runs through and lights each one. labels: 2-5 stages */
  TPL.pipeline = (g, labels, clock) => {
    const L = pick(labels, ['input', 'model', 'output']).slice(0, 5), n = L.length;
    const xs = spreadX(n, 70, 450), ys = L.map((_, i) => (n > 3 ? (i % 2 ? 220 : 110) : 160));
    for (let i = 1; i < n; i++) mk('line', { x1: xs[i - 1], y1: ys[i - 1], x2: xs[i], y2: ys[i], class: 'glossary-ln' }, g);
    const dot = mk('circle', { r: 11, class: 'glossary-dot' }, g);
    const st = L.map((s, i) => {
      const p = pill(g, s);
      put(p, xs[i], ys[i]);
      return p;
    });
    const run = (n - 1) * 0.9, P = run + 1.6;
    return () => {
      const t = clock.t % P, u = clamp(t / run) * (n - 1), seg = Math.min(n - 2, Math.floor(u)), f = u - seg;
      dot.setAttribute('cx', xs[seg] + (xs[seg + 1] - xs[seg]) * f);
      dot.setAttribute('cy', ys[seg] + (ys[seg + 1] - ys[seg]) * f);
      show(dot, 1 - ramp(t, run + 0.1, run + 0.3));
      st.forEach((p, i) => cls(p.firstChild, u >= i - 0.05 && t < P - 0.3 ? 'glossary-boxa' : 'glossary-pill'));
    };
  };

  /* pieces appear one by one; the last one is the new piece. labels: the pieces, in order */
  TPL.sequence = (g, labels, clock) => {
    const L = pick(labels, ['the', 'cat', 'sat', 'on', 'the', 'mat']).slice(0, 10), n = L.length, pos = [];
    let x = 0, row = 0;
    const rows = [[]];
    L.forEach((s) => {
      const w = pillW(s);
      if (x + w > 500 && x > 0) { rows.push([]); row++; x = 0; }
      rows[row].push([x + w / 2, s]);
      x += w + 12;
    });
    rows.forEach((r, ri) => {
      const last = r[r.length - 1], used = last[0] + pillW(last[1]) / 2, x0 = 260 - used / 2;
      r.forEach(([cx]) => pos.push([x0 + cx, 160 + (ri - (rows.length - 1) / 2) * 64]));
    });
    const ps = L.map((s, i) => pill(g, s, i === n - 1 ? 'glossary-boxa' : 'glossary-pill'));
    const P = n * 0.35 + 2.4;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.15);
      ps.forEach((p, i) => {
        const k = ramp(t, i * 0.35, i * 0.35 + 0.3) * out;
        show(p, k);
        put(p, pos[i][0], pos[i][1] + (1 - k) * 18);
      });
    };
  };

  /* layers land one on another, bottom first; the top one is lit. labels: bottom to top, up to 5 */
  TPL.stack = (g, labels, clock) => {
    const L = pick(labels, ['input', 'layer 1', 'layer 2', 'output']).slice(0, 5), n = L.length, h = 50, gap = 10;
    const bottom = 160 + (n * (h + gap) - gap) / 2;
    mk('rect', { x: 110, y: bottom - n * (h + gap) - 4, width: 300, height: n * (h + gap) + 12, rx: 12, class: 'glossary-ln' }, g);
    const ys = L.map((_, i) => bottom - h / 2 - i * (h + gap));
    const items = L.map((s, i) => {
      const e = mk('g', {}, g), top = i === n - 1;
      mk('rect', { x: -135, y: -h / 2, width: 270, height: h, rx: 8, class: top ? 'glossary-boxa' : 'glossary-box' }, e);
      txt(e, 0, 8, s, top ? 'glossary-pt' : 'glossary-t');
      return e;
    });
    const P = n * 0.4 + 2.4;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.15);
      items.forEach((e, i) => {
        const k = clamp((t - i * 0.4) / 0.4), y = ys[i] - 70 * (1 - k) * (1 - k);
        show(e, (k > 0 ? 1 : 0) * out);
        put(e, 260, y);
      });
    };
  };

  /* stages around a loop; a dot goes round and lights the stage it passes. labels: 3-6 stages */
  TPL.loop = (g, labels, clock) => {
    const L = pick(labels, ['plan', 'act', 'check', 'adjust']).slice(0, 6), n = L.length;
    const cx = 260, cy = 160, rx = 175, ry = 115, ang = (i) => -Math.PI / 2 + (i * TAU) / n;
    mk('ellipse', { cx, cy, rx, ry, class: 'glossary-ln' }, g);
    const dot = mk('circle', { r: 11, class: 'glossary-dot' }, g);
    const ps = L.map((s, i) => {
      const p = pill(g, s);
      put(p, cx + rx * Math.cos(ang(i)), cy + ry * Math.sin(ang(i)));
      return p;
    });
    const P = n * 0.9;
    return () => {
      const ph = ((clock.t % P) / P) * n, a = ang(0) + (ph / n) * TAU;
      dot.setAttribute('cx', cx + rx * Math.cos(a));
      dot.setAttribute('cy', cy + ry * Math.sin(a));
      ps.forEach((p, i) => cls(p.firstChild, (ph - i + n) % n < 0.55 ? 'glossary-boxa' : 'glossary-pill'));
    };
  };

  /* a centre with spokes to the things around it; each spoke lights in turn. labels: [centre, ...around (2-6)] */
  TPL.hub = (g, labels, clock) => {
    const L = pick(labels, ['app', 'files', 'search', 'database', 'calendar']).slice(0, 7), m = L.length - 1;
    const ps = L.slice(1).map((_, i) => {
      const a = -Math.PI / 2 + (i * TAU) / m + 0.3;
      return [260 + 185 * Math.cos(a), 160 + 120 * Math.sin(a)];
    });
    const spokes = ps.map(([x, y]) => mk('line', { x1: 260, y1: 160, x2: x, y2: y, class: 'glossary-ln' }, g));
    L.slice(1).forEach((s, i) => put(pill(g, s), ps[i][0], ps[i][1]));
    put(pill(g, L[0], 'glossary-boxa'), 260, 160);
    const P = m * 0.5 + 0.4;
    return () => {
      const t = clock.t % P;
      spokes.forEach((l, i) => cls(l, t >= i * 0.5 && t < i * 0.5 + 0.6 ? 'glossary-lw' : 'glossary-ln'));
    };
  };

  /* one job splits into parts that work side by side, then a result comes back. labels: [top, ...parts (2-5)] */
  TPL.tree = (g, labels, clock) => {
    const L = pick(labels, ['the whole job']), kidsL = L.slice(1, 6), m = kidsL.length || 4;
    const xs = spreadX(m, 70, 450), ky = kidsL.length ? 170 : 190;
    xs.forEach((x) => mk('line', { x1: 260, y1: 70, x2: x, y2: ky, class: 'glossary-ln' }, g));
    put(pill(g, L[0], 'glossary-boxa'), 260, 52);
    const kids = xs.map((x, i) => {
      const e = mk('g', {}, g);
      mk('circle', { r: 22, class: 'glossary-box' }, e);
      if (kidsL[i]) txt(e, 0, 58, kidsL[i]);
      return e;
    });
    const ret = mk('circle', { r: 10, class: 'glossary-okf' }, g);
    const lit = xs.map((_, i) => 1.1 + ((i * 3) % m) * 0.25), P = 1.3 + m * 0.25 + 1.8;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2), back = 1.3 + m * 0.25;
      kids.forEach((e, i) => {
        const k = ramp(t, i * 0.15, i * 0.15 + 0.35);
        put(e, xs[i], ky, Math.max(0.01, k));
        show(e, out);
        cls(e.firstChild, t >= lit[i] && t < P - 0.4 ? 'glossary-boxa' : 'glossary-box');
      });
      const r = ramp(t, back, back + 0.6), x0 = xs[Math.min(1, m - 1)];
      ret.setAttribute('cx', x0 + (260 - x0) * r);
      ret.setAttribute('cy', ky - 22 + (88 - ky + 22) * r);
      show(ret, t > back && t < back + 0.8 ? 1 : 0);
    };
  };

  /* a grid of dials; some turn, then hold. labels: [caption] */
  TPL.dials = (g, labels, clock) => {
    const L = pick(labels, ['set in training, then fixed']), needles = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 125 + c * 90, y = 95 + r * 95;
        mk('circle', { cx: x, cy: y, r: 32, class: 'glossary-box' }, g);
        const n = mk('g', {}, g);
        mk('line', { x1: 0, y1: 0, x2: 0, y2: -25, class: 'glossary-lw' }, n);
        needles.push([n, x, y]);
      }
    }
    txt(g, 260, 300, L[0], 'glossary-tm');
    const P = 1.7, ang = (c, i) => (hash(c * 31 + i) - 0.5) * 240;
    return () => {
      const c = Math.floor(clock.t / P), u = ramp(clock.t - c * P, 0, 0.6);
      needles.forEach(([n, x, y], i) => {
        const a = ang(c - 1, i) + (ang(c, i) - ang(c - 1, i)) * u;
        n.setAttribute('transform', `translate(${x} ${y}) rotate(${a.toFixed(1)})`);
      });
    };
  };

  /* a long strip of pages moves past a fixed window. labels: [caption] */
  TPL.window = (g, labels, clock) => {
    const L = pick(labels, ['what it can see now']), W = 14 * 44;
    const pages = Array.from({ length: 14 }, () => mk('rect', { y: 92, width: 34, height: 116, rx: 4 }, g));
    mk('rect', { x: 150, y: 74, width: 220, height: 152, rx: 10, class: 'glossary-lw' }, g);
    txt(g, 260, 270, L[0], 'glossary-tm');
    return () => {
      pages.forEach((p, i) => {
        const x = ((((i * 44 - clock.t * 36) % W) + W) % W) - 48;
        p.setAttribute('x', x.toFixed(1));
        show(p, clamp((x + 10) / 50) * clamp((496 - x) / 50));
        cls(p, x > 150 && x + 34 < 370 ? 'glossary-page' : 'glossary-page-dim');
      });
    };
  };

  /* bars of a choice switch between sharp and flat. labels: [state A, state B, ...choices (2-5)] */
  TPL.spread = (g, labels, clock) => {
    const L = pick(labels, ['low', 'high', 'cat', 'dog', 'car', 'sun', 'map']);
    const cats = L.length > 3 ? L.slice(2, 7) : ['a', 'b', 'c'], n = cats.length, step = 440 / n;
    const sharp = cats.map((_, i) => (i ? 0.2 / (n - 1) / (1 + 0.4 * i) * 1.6 : 0.8));
    const flat = cats.map((_, i) => 0.36 - (0.22 * i) / Math.max(1, n - 1));
    const bars = cats.map((s, i) => {
      txt(g, 40 + step * (i + 0.5), 300, s, 'glossary-tm');
      return mk('rect', { x: 40 + step * (i + 0.5) - 30, width: 60, class: i ? 'glossary-bar' : 'glossary-boxa' }, g);
    });
    mk('line', { x1: 30, y1: 262, x2: 490, y2: 262, class: 'glossary-ln' }, g);
    const lab = txt(g, 490, 30, L[0], 'glossary-ta', 'end');
    const P = 4.4;
    return () => {
      const t = clock.t % P, m = ramp(t, 1.4, 2.2) * (1 - ramp(t, 3.6, 4.4));
      bars.forEach((b, i) => {
        const h = (sharp[i] + (flat[i] - sharp[i]) * m) * 250;
        b.setAttribute('y', (260 - h).toFixed(1));
        b.setAttribute('height', h.toFixed(1));
      });
      lab.textContent = m < 0.5 ? L[0] : L[1];
    };
  };

  /* the last word looks back at the earlier ones; thicker arcs = more weight. labels: words (3-6) */
  TPL.attention = (g, labels, clock) => {
    const L = pick(labels, ['the', 'dog', 'chased', 'its', 'tail']).slice(0, 6), n = L.length, xs = spreadX(n, 55, 465);
    const arcs = L.slice(0, -1).map((_, i) => {
      const h = 230 - (xs[n - 1] - xs[i]) * 0.42;
      const d = `M${xs[n - 1]} 238 C ${xs[n - 1]} ${h} ${xs[i]} ${h} ${xs[i]} 238`;
      return mk('path', { d, class: 'glossary-la' }, g);
    });
    L.forEach((s, i) => txt(g, xs[i], 275, s, i === n - 1 ? 'glossary-ta' : 'glossary-t'));
    const w1 = arcs.map((_, i) => hash(i + 3)), w2 = arcs.map((_, i) => hash(i + 11));
    return () => {
      const m = 0.5 - 0.5 * Math.cos((clock.t * TAU) / 3.2);
      arcs.forEach((a, i) => {
        const w = w1[i] + (w2[i] - w1[i]) * m;
        a.setAttribute('stroke-width', (2 + 9 * w).toFixed(2));
        a.setAttribute('stroke-opacity', (0.25 + 0.75 * w).toFixed(3));
      });
    };
  };

  /* points in a space form groups by meaning; an optional query finds its nearest group.
   * labels: [group 1, group 2, group 3, query (optional)] */
  TPL.clusters = (g, labels, clock) => {
    const L = pick(labels, ['animals', 'tools', 'colours', 'query']);
    const C = [[115, 135], [400, 120], [250, 250]], T = [[115, 60], [400, 45], [250, 316]], pts = [];
    C.forEach(([cx, cy], c) => {
      txt(g, T[c][0], T[c][1], L[c] || '', 'glossary-tm');
      for (let i = 0; i < 7; i++) {
        const k = c * 7 + i, x = cx + (hash(k) - 0.5) * 100, y = cy + (hash(k + 50) - 0.5) * 70;
        pts.push([mk('circle', { r: 9, class: 'glossary-c' + c }, g), x, y, k]);
      }
    });
    const Q = [290, 150], q = L[3] ? mk('g', {}, g) : null, lines = [];
    if (q) {
      pts.slice(7, 10).forEach(() => lines.push(mk('line', { x1: Q[0], y1: Q[1], class: 'glossary-la' }, g)));
      mk('circle', { cx: Q[0], cy: Q[1], r: 13, class: 'glossary-lw' }, q);
      txt(q, Q[0] - 24, Q[1] + 8, L[3], 'glossary-ta', 'end');
    }
    const P = 3.6;
    return () => {
      const t = clock.t, ph = t % P;
      pts.forEach(([p, x, y, k]) => {
        p.setAttribute('cx', (x + 8 * Math.sin(t * 1.3 + k)).toFixed(1));
        p.setAttribute('cy', (y + 8 * Math.cos(t * 1.1 + k * 2)).toFixed(1));
      });
      if (!q) return;
      show(q, ramp(ph, 0.2, 0.5) * (1 - ramp(ph, P - 0.4, P - 0.1)));
      lines.forEach((l, i) => {
        const p = pts[7 + i][0];
        l.setAttribute('x2', p.getAttribute('cx'));
        l.setAttribute('y2', p.getAttribute('cy'));
        show(l, ramp(ph, 0.6 + i * 0.15, 0.9 + i * 0.15) * (1 - ramp(ph, P - 0.4, P - 0.1)));
      });
    };
  };

  /* a few pieces are picked from a pile and carried into a box. labels: [the pile, the box] */
  TPL.lookup = (g, labels, clock) => {
    const L = pick(labels, ['documents', 'context']);
    for (let i = 0; i < 9; i++) {
      mk('rect', { x: 22 + i * 26, y: 130 + (i % 3) * 8, width: 20, height: 130 - (i % 3) * 8, rx: 3, class: 'glossary-box' }, g);
    }
    mk('rect', { x: 330, y: 50, width: 170, height: 210, rx: 10, class: 'glossary-la' }, g);
    txt(g, 140, 300, L[0], 'glossary-tm');
    txt(g, 415, 300, L[1], 'glossary-tm');
    const cards = [0, 1, 2].map(() => {
      const e = mk('g', {}, g);
      mk('rect', { x: -32, y: -22, width: 64, height: 44, rx: 4, class: 'glossary-page' }, e);
      for (let j = 0; j < 3; j++) mk('line', { x1: -22, y1: -10 + j * 10, x2: 18 - j * 8, y2: -10 + j * 10, class: 'glossary-lk' }, e);
      return e;
    });
    const P = 3.8;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      cards.forEach((e, i) => {
        const k = ramp(t, i * 0.35, i * 0.35 + 0.8), x0 = 70 + i * 70, y0 = 160;
        put(e, x0 + (415 - x0) * k, y0 + (95 + i * 65 - y0) * k - Math.sin(k * Math.PI) * 50);
        show(e, ramp(t, i * 0.35, i * 0.35 + 0.15) * out);
      });
    };
  };

  /* several inputs feed one box, which gives one output. labels: [...inputs (1-4), box, output] */
  TPL.merge = (g, labels, clock) => {
    const L = pick(labels, ['text', 'images', 'sound', 'model', 'reply']);
    const ins = L.slice(0, Math.max(1, Math.min(4, L.length - 2))), m = ins.length;
    const ys = spreadX(m, 60, 260), bx = 290, by = 160;
    ins.forEach((s, i) => {
      const x1 = 80 + pillW(s) / 2;
      mk('path', { d: `M${x1} ${ys[i]} C ${x1 + 60} ${ys[i]} ${bx - 120} ${by} ${bx - 65} ${by}`, class: 'glossary-ln' }, g);
    });
    mk('line', { x1: bx + 65, y1: by, x2: 410, y2: by, class: 'glossary-ln' }, g);
    const box = mk('g', {}, g);
    mk('rect', { x: bx - 65, y: by - 45, width: 130, height: 90, rx: 12, class: 'glossary-box' }, box);
    txt(box, bx, by + 8, L[L.length - 2] || 'model');
    const ps = ins.map((s, i) => {
      const p = pill(g, s);
      put(p, 80 + pillW(s) / 2 - 50, ys[i]);
      return p;
    });
    const outL = L[L.length - 1] || 'output', out = pill(g, outL, 'glossary-boxa');
    put(out, Math.min(520 - pillW(outL) / 2, 410 + pillW(outL) / 2), by);
    const P = m * 0.35 + 2.4;
    return () => {
      const t = clock.t % P, end = 1 - ramp(t, P - 0.5, P - 0.2);
      ps.forEach((p, i) => show(p, 0.3 + 0.7 * ramp(t, i * 0.35, i * 0.35 + 0.3) * end));
      show(out, ramp(t, m * 0.35 + 0.3, m * 0.35 + 0.6) * end);
    };
  };

  /* a big thing becomes a small one. labels: [before, after] */
  TPL.shrink = (g, labels, clock) => {
    const L = pick(labels, ['large', 'small']);
    mk('rect', { x: 40, y: 50, width: 200, height: 200, rx: 14, class: 'glossary-box' }, g);
    mk('path', { d: 'M258 150 H338 M326 140 L340 150 L326 160', class: 'glossary-ln' }, g);
    const small = mk('g', {}, g);
    mk('rect', { x: -45, y: -45, width: 90, height: 90, rx: 10, class: 'glossary-boxa' }, small);
    txt(g, 140, 292, L[0], 'glossary-tm');
    txt(g, 410, 292, L[1], 'glossary-tm');
    const dot = mk('circle', { cy: 150, r: 9, class: 'glossary-dot' }, g), P = 2.2;
    return () => {
      const t = clock.t % P, k = clamp((t - 0.6) / 0.4);
      dot.setAttribute('cx', (258 + 72 * clamp(t / 0.8)).toFixed(1));
      show(dot, t < 0.85 ? 1 : 0);
      put(small, 410, 150, 0.7 + 0.3 * (1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)));
    };
  };

  /* a large fixed part and a small part beside it that changes. labels: [fixed part, small part] */
  TPL.addon = (g, labels, clock) => {
    const L = pick(labels, ['frozen', 'small add-on']);
    mk('rect', { x: 50, y: 60, width: 250, height: 200, rx: 14, class: 'glossary-box' }, g);
    txt(g, 175, 168, L[0]);
    for (let i = 0; i < 3; i++) mk('line', { x1: 300, y1: 125 + i * 35, x2: 360, y2: 125 + i * 35, class: 'glossary-ln' }, g);
    const add = mk('g', {}, g);
    mk('rect', { x: -50, y: -45, width: 100, height: 90, rx: 10, class: 'glossary-boxa' }, add);
    txt(g, 410, 260, L[1], 'glossary-tm');
    return () => put(add, 410, 160, 1 + 0.08 * Math.sin((clock.t * TAU) / 1.4));
  };

  /* a file travels from a shared place to your own machine. labels: [from, to] */
  TPL.transfer = (g, labels, clock) => {
    const L = pick(labels, ['shared online', 'your computer']);
    mk('path', { d: 'M80 130 C 50 130 40 95 75 85 C 80 50 145 48 158 78 C 195 66 220 112 190 130 Z', class: 'glossary-li' }, g);
    txt(g, 130, 176, L[0], 'glossary-tm');
    mk('rect', { x: 330, y: 140, width: 160, height: 100, rx: 8, class: 'glossary-li' }, g);
    mk('path', { d: 'M310 252 H510', class: 'glossary-li' }, g);
    txt(g, 410, 296, L[1], 'glossary-tm');
    const f = mk('g', {}, g);
    mk('rect', { x: -22, y: -28, width: 44, height: 56, rx: 4, class: 'glossary-boxa' }, f);
    const P = 2.8;
    return () => {
      const t = clock.t % P, k = ramp(t, 0.2, 1.6);
      put(f, 125 + (410 - 125) * k, 100 + (190 - 100) * k - Math.sin(k * Math.PI) * 40);
      show(f, ramp(t, 0, 0.2) * (1 - ramp(t, 2.2, 2.5)));
    };
  };

  /* a request goes from one side to the other and a result comes back. labels: [left, right] */
  TPL.roundtrip = (g, labels, clock) => {
    const L = pick(labels, ['model', 'tool']);
    [[105, L[0]], [415, L[1]]].forEach(([x, s]) => {
      mk('rect', { x: x - 85, y: 110, width: 170, height: 100, rx: 10, class: 'glossary-box' }, g);
      txt(g, x, 168, s);
    });
    mk('line', { x1: 195, y1: 140, x2: 325, y2: 140, class: 'glossary-ln' }, g);
    mk('line', { x1: 195, y1: 180, x2: 325, y2: 180, class: 'glossary-ln' }, g);
    const go = mk('circle', { cy: 140, r: 10, class: 'glossary-dot' }, g);
    const back = mk('circle', { cy: 180, r: 10, class: 'glossary-okf' }, g), P = 2.6;
    return () => {
      const t = clock.t % P, a = clamp(t / 0.8), b = clamp((t - 1.2) / 0.8);
      go.setAttribute('cx', (195 + 130 * a).toFixed(1));
      back.setAttribute('cx', (325 - 130 * b).toFixed(1));
      show(go, t < 0.9 ? 1 : 0);
      show(back, t > 1.2 && t < 2.1 ? 1 : 0);
    };
  };

  /* lines type into a terminal. labels: lines (up to 5, about 30 characters);
     '! ' marks a failure (drawn cross), '+ ' a success (drawn tick) */
  TPL.terminal = (g, labels, clock) => {
    const L = pick(labels, ['load data.csv', 'fit model', '! column x missing', 'rename the column', '+ tests pass']).slice(0, 5);
    mk('rect', { x: 20, y: 20, width: 480, height: 280, rx: 10, class: 'glossary-term' }, g);
    const ls = L.map((s, i) => {
      const bad = /^! /.test(s), ok = /^\+ /.test(s), y = 66 + i * 50;
      const c = 'glossary-code' + (bad ? ' glossary-bad' : ok ? ' glossary-good' : '');
      const line = mk('g', {}, g);
      if (bad || ok) mark(line, 54, y - 8, bad, 8);
      txt(line, bad || ok ? 76 : 44, y, bad || ok ? s.slice(2) : s, c, 'start');
      return line;
    });
    const P = L.length * 0.55 + 1.8;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      ls.forEach((l, i) => show(l, (t >= i * 0.55 ? 1 : 0) * out));
    };
  };

  /* a list of checks is marked pass or fail. labels: items (up to 5); an item starting with '!' fails */
  TPL.checklist = (g, labels, clock) => {
    const L = pick(labels, ['units are correct', 'cites a source', '!invents a number', 'code runs']).slice(0, 5);
    const marks = L.map((s, i) => {
      const bad = s[0] === '!';
      txt(g, 40, 70 + i * 56, bad ? s.slice(1) : s, 'glossary-tm', 'start');
      return mark(g, 470, 62 + i * 56, bad, 12);
    });
    const P = L.length * 0.45 + 2;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      marks.forEach((m, i) => show(m, ramp(t, i * 0.45, i * 0.45 + 0.15) * out));
    };
  };

  /* a barrier lets one request through and stops another. labels: [barrier, passes, stopped] */
  TPL.gate = (g, labels, clock) => {
    const L = pick(labels, ['checks', 'request', 'unsafe request']);
    mk('rect', { x: 425, y: 120, width: 80, height: 80, rx: 12, class: 'glossary-boxa' }, g);
    mk('line', { x1: 330, y1: 40, x2: 330, y2: 270, class: 'glossary-li' }, g);
    txt(g, 330, 305, L[0], 'glossary-tm');
    const a = pill(g, L[1]), b = pill(g, L[2], 'glossary-pillb');
    const xa = Math.max(70, pillW(L[1]) / 2 + 6), xb = Math.max(70, pillW(L[2]) / 2 + 6), stop = 330 - pillW(L[2]) / 2 - 8;
    const P = 3.2;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.6, P - 0.3);
      put(a, xa + (465 - xa) * clamp(t / 1.6), 100);
      show(a, out * (1 - ramp(t, 1.5, 1.7)));
      const k = clamp((t - 0.3) / 0.9);
      put(b, xb + (stop - xb) * k - 22 * ramp(t, 1.2, 1.4), 220);
      show(b, out);
    };
  };

  /* a wait, then the answer streams in piece by piece. labels: [the wait, the stream] */
  TPL.stream = (g, labels, clock) => {
    const L = pick(labels, ['wait', 'pieces stream in']);
    mk('line', { x1: 40, y1: 250, x2: 480, y2: 250, class: 'glossary-ln' }, g);
    const w = mk('rect', { x: 40, y: 230, height: 40, class: 'glossary-boxa' }, g);
    txt(g, 115, 300, L[0], 'glossary-tm');
    txt(g, 345, 300, L[1], 'glossary-tm');
    const toks = Array.from({ length: 9 }, (_, i) => mk('rect', {
      x: 210 + i * 30, y: 140, width: 24, height: 40, rx: 5, class: 'glossary-boxa',
    }, g));
    const P = 3.6;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      w.setAttribute('width', (150 * clamp(t / 1)).toFixed(1));
      show(w, out);
      toks.forEach((r, i) => show(r, (t >= 1 + i * 0.12 ? 1 : 0) * out));
    };
  };

  /* steps appear one after another while it works, then the answer. labels: [...steps (1-4), answer] */
  TPL.steps = (g, labels, clock) => {
    const L = pick(labels, ['step 1', 'step 2', 'check', 'answer']), st = L.slice(0, -1).slice(0, 4), m = st.length;
    const xs = spreadX(m, 80, 440);
    const ps = st.map((s) => pill(g, s));
    const dots = [0, 1, 2].map((i) => mk('circle', { cx: 230 + i * 30, cy: 190, r: 8, class: 'glossary-dot' }, g));
    const ans = pill(g, L[L.length - 1], 'glossary-boxa');
    put(ans, 260, 270);
    const P = m * 0.5 + 2.2;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      ps.forEach((p, i) => {
        const k = ramp(t, i * 0.5, i * 0.5 + 0.3);
        put(p, xs[i], 110 + 15 * (1 - k));
        show(p, k * out);
      });
      dots.forEach((d, i) => d.setAttribute('r', (5 + 4 * Math.max(0, Math.sin(t * 6 - i))).toFixed(2)));
      dots.forEach((d) => show(d, t < m * 0.5 + 0.2 ? 1 : 0.25));
      show(ans, ramp(t, m * 0.5 + 0.2, m * 0.5 + 0.5) * out);
    };
  };

  /* a short request gets a short answer, a detailed one a fuller answer. labels: [short request, detailed request] */
  TPL.detail = (g, labels, clock) => {
    const L = pick(labels, ['summarise this', 'full methods']);
    const a = pill(g, L[0]), b = pill(g, L[1]);
    const ra = pillW(L[0]), rb = pillW(L[1]);
    put(a, 10 + ra / 2, 80);
    put(b, 10 + rb / 2, 230);
    mk('path', { d: `M${Math.min(ra + 22, 360)} 80 H370 M${Math.min(rb + 22, 360)} 230 H370`, class: 'glossary-ln' }, g);
    const r1 = mk('rect', { x: 380, y: 60, width: 120, height: 40, rx: 8, class: 'glossary-box' }, g);
    const r2 = mk('rect', { x: 380, y: 180, width: 120, height: 110, rx: 8, class: 'glossary-boxa' }, g);
    const lines = [0, 1, 2, 3].map((i) => {
      const y = 205 + i * 22;
      return mk('line', { x1: 396, y1: y, x2: 484 - (i % 2) * 24, y2: y, class: 'glossary-ln' }, g);
    });
    const P = 3.6;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      show(a, ramp(t, 0, 0.3) * out);
      show(b, ramp(t, 0.3, 0.6) * out);
      const k1 = ramp(t, 0.6, 1.0), k2 = ramp(t, 1.0, 1.6);
      r1.setAttribute('width', (120 * k1).toFixed(1));
      r2.setAttribute('height', (110 * k2).toFixed(1));
      show(r1, (k1 > 0 ? 1 : 0) * out);
      show(r2, (k2 > 0 ? 1 : 0) * out);
      lines.forEach((l, i) => show(l, ramp(t, 1.2 + i * 0.12, 1.4 + i * 0.12) * out));
    };
  };

  /* a claim points to a source that turns out not to exist. labels: [claim, the source it gives, verdict] */
  TPL.citation = (g, labels, clock) => {
    const L = pick(labels, ['as shown by', 'Journal of Results 12: 345', 'not found']);
    const a = pill(g, L[0]);
    put(a, 20 + pillW(L[0]) / 2, 60);
    mk('path', { d: 'M110 82 C 120 140 150 170 190 190', class: 'glossary-ln' }, g);
    const ref = mk('g', {}, g);
    mk('rect', { x: 110, y: 195, width: 380, height: 54, rx: 6, class: 'glossary-box', 'stroke-dasharray': '8 6' }, ref);
    txt(ref, 300, 230, L[1], 'glossary-tm');
    const v = pill(g, L[2], 'glossary-pillb');
    const vx = 500 - pillW(L[2]) / 2, P = 4.2;
    return () => {
      const t = clock.t % P, out = 1 - ramp(t, P - 0.5, P - 0.2);
      show(a, ramp(t, 0, 0.3) * out);
      show(ref, ramp(t, 0.5, 0.9) * out);
      const k = ramp(t, 1.7, 2.0);
      put(v, vx, 290, 0.5 + 0.5 * k);
      show(v, k * out);
    };
  };

  /* ---------- sample content ---------- */
  const GROUPS = {
    data: { label: 'data', color: '#8fc2ff' },
    models: { label: 'models', color: '#ffd36b' },
    training: { label: 'training', color: '#ff9db8' },
    systems: { label: 'systems', color: '#8fe0a0' },
  };
  const T = (name, group, links, definition, template, labels) => ({ name, group, links, definition, diagram: { template, labels } });
  const TERMS = [
    T('token', 'models', ['context window', 'attention', 'temperature', 'embedding'],
      'A small piece of text, often part of a word. A language model reads and writes text one token at a time.',
      'sequence', ['the', 'cat', 'sat', 'on', 'the', 'mat']),
    T('embedding', 'data', ['token', 'retrieval', 'attention'],
      'A list of numbers that places a word or an item in a space where similar meanings sit close together.',
      'clusters', ['animals', 'tools', 'colours', 'query']),
    T('attention', 'models', ['token', 'layer', 'context window'],
      'Each token weighs the tokens before it and takes most from the ones that matter for its meaning.',
      'attention', ['the', 'dog', 'chased', 'its', 'tail']),
    T('layer', 'models', ['attention', 'parameters', 'inference'],
      'One stage of a network. Each layer turns what the layer below found into a richer description.',
      'stack', ['input', 'layer 1', 'layer 2', 'output']),
    T('parameters', 'training', ['layer', 'training', 'quantization'],
      'The adjustable numbers inside a model, also called weights. Training sets them; then they stay fixed.',
      'dials', ['set in training, then fixed']),
    T('training', 'training', ['parameters', 'dataset', 'evaluation'],
      'Showing a model many examples and nudging its parameters a little each time it gets one wrong.',
      'loop', ['predict', 'measure error', 'adjust', 'next example']),
    T('inference', 'models', ['layer', 'temperature', 'quantization', 'tool call'],
      'Running a trained model to get an answer. Its parameters do not change while it runs.',
      'pipeline', ['input', 'model', 'output']),
    T('context window', 'models', ['token', 'attention', 'retrieval'],
      'How much text a model can take in at once. When the text grows longer, the oldest part drops out.',
      'window', ['what it can see now']),
    T('retrieval', 'data', ['embedding', 'context window', 'dataset'],
      'Finding the passages that match a question and placing them in the context window before answering.',
      'lookup', ['documents', 'context']),
    T('dataset', 'data', ['training', 'evaluation', 'retrieval'],
      'The collection of examples a model learns from or is tested on, cleaned and put in one format.',
      'merge', ['text', 'images', 'tables', 'clean up', 'dataset']),
    T('quantization', 'systems', ['parameters', 'inference'],
      'Storing each parameter with fewer bits, so a model needs less memory, at some cost in accuracy.',
      'shrink', ['16 bits each', '4 bits each']),
    T('temperature', 'models', ['token', 'inference'],
      'How adventurous the choice of the next token is. Low picks the likeliest one; high spreads the choice.',
      'spread', ['low', 'high', 'cat', 'dog', 'car', 'sun', 'map']),
    T('tool call', 'systems', ['inference', 'evaluation'],
      'The model asks the program around it to run something, such as a calculation, and reads the result.',
      'roundtrip', ['model', 'calculator']),
    T('evaluation', 'training', ['training', 'dataset', 'tool call'],
      'A set of tests that measures how well a model does one job, rerun after every change.',
      'checklist', ['units are correct', 'cites a source', '!invents a number', 'code runs']),
  ];

  /* ---------- styles, injected once ---------- */
  function injectCss() {
    if (document.querySelector('style[data-module="glossary"]')) return;
    const s = document.createElement('style');
    s.setAttribute('data-module', 'glossary');
    s.textContent = `
.glossary-root { display: block; cursor: grab; font-family: var(--glossary-font); user-select: none; touch-action: none; }
.glossary-root.glossary-dragging, .glossary-root.glossary-dragging * { cursor: grabbing; }
.glossary-node { cursor: pointer; }
.glossary-node text { font-weight: 600; fill: var(--glossary-dark); }
.glossary-node rect.glossary-sel { stroke: var(--glossary-ink); stroke-width: 4; }
.glossary-edge { fill: none; stroke: var(--glossary-edge); stroke-width: 2; }
.glossary-edge.glossary-on { stroke: var(--glossary-ink); stroke-width: 3.5; }
.glossary-legend text { font-size: 22px; fill: var(--glossary-ink); fill-opacity: .8; }
.glossary-panel-bg { fill: var(--glossary-panel); }
.glossary-html { font-family: var(--glossary-font); color: var(--glossary-ink); }
.glossary-title { font-size: 40px; font-weight: 700; line-height: 1.15; margin: 0 0 14px; }
.glossary-def { font-size: 26px; line-height: 1.4; margin: 0; }
.glossary-chips { display: flex; flex-wrap: wrap; gap: 10px; }
.glossary-chip { font: 600 22px var(--glossary-font); background: transparent; color: var(--glossary-ink); cursor: pointer;
  border: 2px solid; border-radius: 999px; padding: 3px 16px 5px; }
.glossary-ln { stroke: var(--glossary-mute); stroke-width: 3; fill: none; }
.glossary-la { stroke: var(--glossary-accent); stroke-width: 3; fill: none; }
.glossary-lw { stroke: var(--glossary-accent); stroke-width: 5; fill: none; stroke-linecap: round; }
.glossary-li { stroke: var(--glossary-ink); stroke-width: 4; fill: none; }
.glossary-lk { stroke: var(--glossary-dark); stroke-width: 3; }
.glossary-box { fill: var(--glossary-box); stroke: var(--glossary-mute); stroke-width: 2; }
.glossary-boxa, .glossary-dot, .glossary-c0 { fill: var(--glossary-accent); }
.glossary-c1 { fill: var(--glossary-ink); }
.glossary-c2, .glossary-okf { fill: var(--glossary-good); }
.glossary-pill, .glossary-page { fill: var(--glossary-ink); }
.glossary-pillb { fill: var(--glossary-bad); }
.glossary-bar, .glossary-page-dim { fill: var(--glossary-mute); }
.glossary-term { fill: var(--glossary-dark); stroke: var(--glossary-box); stroke-width: 3; }
.glossary-t, .glossary-ta { font-size: 22px; font-weight: 600; fill: var(--glossary-ink); }
.glossary-ta { fill: var(--glossary-accent); }
.glossary-tm { font-size: 22px; fill: var(--glossary-ink); fill-opacity: .8; }
.glossary-pt { font-size: 22px; font-weight: 700; fill: var(--glossary-dark); }
.glossary-code { font-family: "JetBrains Mono", monospace; font-size: 22px; fill: var(--glossary-accent); }
.glossary-mk { fill: none; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.glossary-mkgood { stroke: var(--glossary-good); }
.glossary-mkbad { stroke: var(--glossary-bad); }
.glossary-good { fill: var(--glossary-good); }
.glossary-bad { fill: var(--glossary-bad); }
`;
    document.head.appendChild(s);
  }

  /* ---------- the module ---------- */
  MODULES.glossary = function (el, o = {}) {
    const from = o.from || 0;
    const terms = o.terms || TERMS, groups = o.groups || GROUPS, n = terms.length;
    const C = Object.assign({
      ink: '#e9eef7', dark: '#10131a', edge: '#5a6478', mute: '#7a869c', box: '#26304a', panel: '#182033',
      good: '#8fe0a0', bad: '#ff8a7a',
    }, o.colors);
    const R = o.radius || 300, center = o.center || [800, 430], CX = center[0], CY = center[1];
    const SPIN = o.spin === undefined ? 0.12 : o.spin, TILT = o.tilt === undefined ? -0.25 : o.tilt;
    const FONT = o.fontSize || 30, H = FONT * 1.55, PAD = FONT * 0.6;
    const PX = o.panelX === undefined ? 1010 : o.panelX, PY = 70, PW = 560, PH = 760, FX = (PX - 20) / 2, FY = 450;
    const colorOf = (t) => (groups[t.group] || {}).color || C.mute;
    injectCss();

    const root = mk('svg', { viewBox: '0 0 1600 900', width: 1600, height: 900, class: 'glossary-root' }, el);
    root.style.setProperty('--glossary-font', o.font || 'Inter, system-ui, sans-serif');
    Object.keys(C).forEach((k) => root.style.setProperty('--glossary-' + k, C[k]));
    const edgeL = mk('g', {}, root), nodeL = mk('g', { 'data-live-text': '' }, root), legL = mk('g', { class: 'glossary-legend' }, root);
    const panel = mk('g', { class: 'glossary-panel', opacity: 0 }, root);

    /* links, both ways, without repeats */
    const idx = new Map(terms.map((t, i) => [t.name, i])), E = [], seen = new Set(), NB = terms.map(() => new Set());
    terms.forEach((t, i) => (t.links || []).forEach((w) => {
      const j = idx.get(w);
      if (j === undefined || j === i) return;
      const key = Math.min(i, j) + '-' + Math.max(i, j);
      if (seen.has(key)) return;
      seen.add(key);
      E.push([i, j, mk('path', { class: 'glossary-edge' }, edgeL)]);
      NB[i].add(j);
      NB[j].add(i);
    }));

    /* terms spread evenly over a sphere (a Fibonacci spiral) */
    const GA = Math.PI * (3 - Math.sqrt(5));
    const N = terms.map((t, i) => {
      const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), th = (GA * i) % TAU, col = colorOf(t);
      const g = mk('g', { class: 'glossary-node', 'data-glossary-term': i }, nodeL);
      const dot = mk('circle', { r: 8, fill: col }, g), lab = mk('g', {}, g);
      const est = t.name.length * FONT * 0.56;
      const rect = mk('rect', { x: -est / 2 - PAD, y: -H / 2, width: est + 2 * PAD, height: H, rx: H / 2, fill: col }, lab);
      const text = mk('text', { y: (FONT * 0.35).toFixed(1), 'text-anchor': 'middle', 'font-size': FONT }, lab);
      text.textContent = t.name;
      return { g, dot, lab, rect, text, tw: est, twOk: false, p: [R * r * Math.cos(th), R * y * 0.92, R * r * Math.sin(th)],
        sx: 0, sy: 0, sc: 1, depth: 0, ef: 0, lv: 1, hot: false, far: false };
    });
    /* label width in stage px at scale 1; measured once the fonts are in (hidden elements measure 0) */
    const wid = (nd) => {
      if (!nd.twOk) {
        const m = nd.text.getComputedTextLength();
        if (m > 0) {
          nd.tw = m;
          nd.twOk = fontsReady();
          nd.rect.setAttribute('x', (-m / 2 - PAD).toFixed(1));
          nd.rect.setAttribute('width', (m + 2 * PAD).toFixed(1));
        }
      }
      return nd.tw + 2 * PAD;
    };

    /* legend: one swatch per group in use */
    const used = Object.keys(groups).filter((k) => terms.some((t) => t.group === k));
    const LEG = o.legend === false ? [] : used.map((k) => {
      const g = mk('g', {}, legL);
      mk('circle', { cx: 9, cy: -8, r: 9, fill: groups[k].color }, g);
      const t = txt(g, 26, 0, groups[k].label || k, '', 'start');
      return { g, t, w: 0 };
    });

    /* the panel: title and definition, the diagram, then links to the neighbours */
    mk('rect', { x: PX, y: PY, width: PW, height: PH, rx: 18, class: 'glossary-panel-bg' }, panel);
    const html = (tag, c, parent) => {
      const e = document.createElement(tag);
      e.className = c;
      parent.appendChild(e);
      return e;
    };
    const fo1 = mk('foreignObject', { x: PX + 24, y: PY + 22, width: PW - 48, height: 250 }, panel);
    const box1 = html('div', 'glossary-html', fo1), titleE = html('div', 'glossary-title', box1), defE = html('p', 'glossary-def', box1);
    const diagG = mk('g', { transform: `translate(${PX + 20} ${PY + 280})` }, panel);
    const fo2 = mk('foreignObject', { x: PX + 24, y: PY + PH - 124, width: PW - 48, height: 110 }, panel);
    const chips = html('div', 'glossary-html glossary-chips', fo2);

    /* state: A = arrival (build timeline), S = idle spin (ambient), V = drag, F = selection (presenter's clicks) */
    const A = { t: 0 }, S = { a: 0 }, V = { off: 0, tilt: TILT }, F = { focus: 0, m: 1 }, D = { t: 0, fn: null };
    /* a term click during the arrival finishes it at once (as a press finishes a build step); reset() clears this */
    let rushed = false;
    const arr = () => (rushed ? 1 : A.t);
    let sel = -1, open = false, nb = new Set(), ring = { ks: [], a0: 0 }, order = '', lastNow = 0, lastAmb = 0;
    let tgt = { y: 0, x: 0 }, prev = { y: 0, x: 0 }, rot = { y: 0, x: TILT };

    const amb = gsap.timeline({ paused: true, repeat: -1 });

    const projector = (ry, rx, cx, cy, Z) => {
      const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      return (p) => {
        const x1 = p[0] * cY + p[2] * sY, z1 = -p[0] * sY + p[2] * cY, y2 = p[1] * cX - z1 * sX, z2 = p[1] * sX + z1 * cX;
        const ps = FOC / (FOC - z2);
        return [cx + x1 * ps * Z, cy + y2 * ps * Z, z2];
      };
    };
    /* the rotation that brings term i to the front */
    const aim = (i) => {
      const [x, y, z] = N[i].p, ry = Math.atan2(-x, z), z1 = -x * Math.sin(ry) + z * Math.cos(ry);
      return { y: ry, x: Math.atan2(y, z1) };
    };
    const current = () => ({ y: prev.y + wrap(tgt.y - prev.y) * F.m, x: prev.x + (tgt.x - prev.x) * F.m });
    /* the spin goes on only now: GSAP may render a new tween at once, and tick -> frame reads everything above */
    amb.fromTo(S, { a: 0 }, { a: SPIN > 0 ? TAU : 0, duration: SPIN > 0 ? TAU / SPIN : 10, ease: 'none', onUpdate: tick });

    function frame() {
      const now = performance.now(), live = amb.isActive() && !DECK.PRINT;
      const kf = live ? 1 - Math.exp(-clamp((now - lastNow) / 1000, 0, 0.1) * 10) : 1;
      lastNow = now;
      const fo = F.focus, ar = sm(arr()), cur = current();
      const base = S.a + V.off + (1 - ar) * 1.6;
      rot = { y: base + wrap(cur.y - base) * fo, x: V.tilt + (cur.x - V.tilt) * fo };
      const cx = CX + (FX - CX) * fo, cy = CY + (FY - CY) * fo;
      const proj = projector(rot.y, rot.x, cx, cy, 1 + 0.2 * fo);

      N.forEach((nd, k) => {
        const [gx, gy, z] = proj(nd.p), ef = sm(arr() * 1.5 - (k / n) * 0.5);
        nd.ef = ef;
        nd.sx = cx + (gx - cx) * ef;
        nd.sy = cy + (gy - cy) * ef;
        nd.depth = (z + R) / (2 * R);
        nd.hot = sel >= 0 && (k === sel || nb.has(k));
        nd.far = sel >= 0 && !nd.hot;
        const s0 = (0.78 + 0.22 * nd.depth) * (0.7 + 0.3 * ef);
        nd.sc = nd.hot ? s0 + (1.06 - s0) * fo : s0;
      });

      /* the selected term's neighbours leave the globe for a ring around it, sized to their labels */
      if (sel >= 0 && fo > 0) {
        const S0 = N[sel], rf = fo * F.m, half = (nd) => [(wid(nd) * nd.sc) / 2, (H * nd.sc) / 2];
        const [shw, shh] = half(S0);
        let mw = 0, mh = 0;
        ring.ks.forEach((k) => {
          const [w, h] = half(N[k]);
          mw = Math.max(mw, w);
          mh = Math.max(mh, h);
        });
        const rx = shw + mw + 40, ry = shh + mh + 30 + 18 * ring.ks.length;
        ring.ks.forEach((k, j) => {
          const nd = N[k], [hw, hh] = half(nd), a = ring.a0 + (j / ring.ks.length) * TAU;
          const ax = rx * Math.cos(a);
          let ay = ry * Math.sin(a);
          if (Math.abs(ax) < shw + hw + 20 && Math.abs(ay) < shh + hh + 14) ay = (ay < 0 ? -1 : 1) * (shh + hh + 14);
          const x = clamp(S0.sx + ax, 24 + hw, PX - 24 - hw), y = clamp(S0.sy + ay, 24 + hh, 876 - hh);
          nd.sx += (x - nd.sx) * rf;
          nd.sy += (y - nd.sy) * rf;
        });
      }

      /* labels, nearest first; one that would cover a nearer label shrinks to a dot */
      const pri = (k) => N[k].depth + (k === sel ? 4 : N[k].hot ? 2 : 0);
      const ord = N.map((_, k) => k).sort((a, b) => pri(b) - pri(a)), placed = [];
      ord.forEach((k) => {
        const nd = N[k], hw = (wid(nd) * nd.sc) / 2 + 10, hh = (H * nd.sc) / 2 + 6;
        let want = nd.hot || (nd.depth > 0.45 && !nd.far);
        if (want && !nd.hot) want = !placed.some((b) => Math.abs(b[0] - nd.sx) < b[2] + hw && Math.abs(b[1] - nd.sy) < b[3] + hh);
        if (want) placed.push([nd.sx, nd.sy, hw, hh]);
        nd.lv += ((want ? 1 : 0) - nd.lv) * kf;
      });
      N.forEach((nd, k) => {
        const idle = 0.5 + 0.5 * nd.depth, op = nd.ef * (idle + ((nd.hot ? 1 : 0.12) - idle) * fo);
        nd.g.setAttribute('transform', `translate(${nd.sx.toFixed(1)} ${nd.sy.toFixed(1)})`);
        show(nd.g, op);
        /* near the back a label fades with depth, so two there trading places never stack up as a smudge */
        const lo = nd.hot ? nd.lv : nd.lv * ramp(nd.depth, 0.45, 0.62);
        show(nd.lab, lo);
        nd.lab.setAttribute('transform', `scale(${(nd.sc * (0.6 + 0.4 * nd.lv)).toFixed(3)})`);
        nd.lab.style.pointerEvents = lo > 0.5 ? '' : 'none';
        show(nd.dot, 1 - lo);
        nd.dot.setAttribute('r', (6 + 3 * nd.depth).toFixed(1));
        nd.rect.setAttribute('class', k === sel && open ? 'glossary-sel' : '');
      });
      const key = ord.slice().reverse().join(',');
      if (key !== order) {
        order = key;
        ord.slice().reverse().forEach((k) => nodeL.appendChild(N[k].g));
      }

      /* links: curves that bow outward; the selected term's links straighten and light up */
      const eIn = clamp(arr() * 2 - 1);
      E.forEach(([a, b, path]) => {
        const P = N[a], Q = N[b], [mx, my] = proj([0, 1, 2].map((d) => (P.p[d] + Q.p[d]) * 0.6));
        const on = sel >= 0 && (a === sel || b === sel), st = on ? fo * F.m : 0;
        const qx = mx + ((P.sx + Q.sx) / 2 - mx) * st, qy = my + ((P.sy + Q.sy) / 2 - my) * st;
        const f = (v) => v.toFixed(1);
        path.setAttribute('d', `M${f(P.sx)} ${f(P.sy)} Q ${f(qx)} ${f(qy)} ${f(Q.sx)} ${f(Q.sy)}`);
        const idle = 0.12 + 0.5 * ((P.depth + Q.depth) / 2);
        show(path, eIn * (idle + ((on ? 1 : 0.05) - idle) * fo));
        path.setAttribute('class', on ? 'glossary-edge glossary-on' : 'glossary-edge');
      });

      /* legend along the bottom, gone while a term is open */
      if (LEG.length) {
        LEG.forEach((L) => {
          if (!L.ok) {
            const m = L.t.getComputedTextLength();
            if (m > 0) { L.w = m + 26; L.ok = fontsReady(); }
          }
        });
        const total = LEG.reduce((s, L) => s + (L.w || 100), 0) + 36 * (LEG.length - 1);
        let x = 800 - total / 2;
        LEG.forEach((L) => {
          L.g.setAttribute('transform', `translate(${x.toFixed(1)} 868)`);
          x += (L.w || 100) + 36;
        });
        show(legL, clamp((arr() - 0.7) * 4) * (1 - fo));
      }
      show(panel, fo);
      panel.style.pointerEvents = open && fo > 0.5 ? '' : 'none';
    }

    function tick() {
      const tt = amb.totalTime();
      let dt = tt - lastAmb;
      lastAmb = tt;
      if (dt < 0 || dt > 0.2) dt = 0;
      if (D.fn) {
        D.t += dt;
        D.fn();
      }
      frame();
    }

    function fillPanel(i) {
      const t = terms[i], col = colorOf(t), d = t.diagram, fn = d && TPL[d.template];
      titleE.textContent = t.name;
      titleE.style.color = col;
      defE.textContent = t.definition || '';
      diagG.replaceChildren();
      D.t = 0;
      D.fn = null;
      if (fn) {
        const g = mk('g', {}, diagG);
        g.style.setProperty('--glossary-accent', col);
        D.fn = fn(g, d.labels || [], D);
        D.fn();
      }
      chips.replaceChildren();
      NB[i].forEach((j) => {
        const b = html('button', 'glossary-chip', chips);
        b.textContent = terms[j].name;
        b.style.borderColor = colorOf(terms[j]);
        b.setAttribute('data-glossary-term', j);
      });
      /* a well-linked term needs more rows: the chips grow up from the panel's foot and the diagram moves up to make room */
      const need = Math.max(110, Math.ceil(chips.scrollHeight));
      fo2.setAttribute('y', PY + PH - 14 - need);
      fo2.setAttribute('height', need);
      diagG.setAttribute('transform', `translate(${PX + 20} ${PY + 280 - Math.max(0, need - 126)})`);
    }

    /* select a term (index or name): it turns to the front, its neighbours ring it, the panel opens */
    function select(which) {
      const i = typeof which === 'number' ? which : idx.get(which);
      if (i === undefined || i < 0 || i >= n || (i === sel && open)) return;
      if (arr() < 0.99) {
        rushed = true;
        frame();
      }
      const t = aim(i);
      if (sel >= 0) {
        prev = current();
        F.m = 0;
      } else {
        prev = t;
        F.m = 1;
      }
      tgt = t;
      sel = i;
      open = true;
      nb = NB[i];
      /* ring order: the neighbours' angles around the term as they will be seen once it is in front */
      const p = projector(t.y, t.x, FX, FY, 1.2), s = p(N[i].p);
      const ang = (k) => {
        const q = p(N[k].p);
        return Math.atan2(q[1] - s[1], q[0] - s[0]);
      };
      const ks = [...nb].sort((a, b) => ang(a) - ang(b));
      ring = { ks, a0: ks.length ? ang(ks[0]) : 0 };
      fillPanel(i);
      gsap.killTweensOf(F);
      gsap.to(F, { focus: 1, m: 1, duration: 0.9, ease: 'power2.inOut', onUpdate: frame });
    }

    /* close: the globe keeps the turn it has and eases back to its idle spin */
    function close() {
      if (!open) return;
      open = false;
      prev = tgt = { y: rot.y, x: rot.x };
      F.m = 1;
      V.off = rot.y - S.a;
      V.tilt = TILT;
      gsap.killTweensOf(F);
      gsap.to(F, { focus: 0, duration: 0.8, ease: 'power2.inOut', onUpdate: frame, onComplete: () => {
        sel = -1;
        nb = new Set();
        D.fn = null;
        frame();
      } });
    }

    function reset() {
      gsap.killTweensOf(F);
      rushed = false;
      open = false;
      sel = -1;
      nb = new Set();
      F.focus = 0;
      F.m = 1;
      V.off = 0;
      V.tilt = TILT;
      D.fn = null;
      diagG.replaceChildren();
      frame();
    }

    root.addEventListener('click', (e) => {
      const hit = e.target.closest('[data-glossary-term]');
      if (hit) {
        e.stopPropagation();
        select(+hit.getAttribute('data-glossary-term'));
      } else if (e.target.closest('.glossary-panel')) {
        e.stopPropagation();
      } else if (open) {
        e.stopPropagation();
        close();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !open) return;
      const cur = DECK.current();
      if (cur && !cur.contains(root)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    }, true);
    DECK.drag(root, {
      inertia: true,
      friction: 2,
      onStart: () => root.classList.add('glossary-dragging'),
      onMove: (dx, dy) => {
        if (sel >= 0 || arr() < 0.99) return;
        V.off += dx * 0.005;
        V.tilt = clamp(V.tilt + dy * 0.003, -1.1, 0.8);
        frame();
      },
      onEnd: () => root.classList.remove('glossary-dragging'),
    });

    frame();
    const min = [];
    for (let i = 0; i < from; i++) min.push('');
    min.push(3.4);
    return {
      root, last: from, min,
      play(tl, at) {
        const s = at(from);
        tl.fromTo(A, { t: 0 }, { t: 1, duration: s.d, ease: 'none', onUpdate: frame, onReverseComplete: frame }, s.t);
      },
      ambient: amb,
      reset, select, close,
    };
  };
  MODULES.glossary.templates = TPL;
})();
