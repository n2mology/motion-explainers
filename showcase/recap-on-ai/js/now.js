/* "Let's recap on AI": the state-of-the-art scenes (13-18). Numbers and dates are sourced in the notes and SOURCES.md. */
(function () {
  'use strict';
  const { auto, at, svgEl } = DECK;
  const AMB = '#F8B737', RED = '#EF7071', INK = '#ECECEC', GREEN = '#7BD88F', PINK = '#FE6C9D', IDLE = '#5A5A5A';
  const q = (sec, s) => sec.querySelector(s);
  const T = (p, x, y, s, cls, anchor = 'start') => { const t = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, p); t.textContent = s; return t; };
  const T2 = (p, x, y, s, cls, anchor = 'middle', lh = 28) => { const t = svgEl('text', { x, y, class: cls, 'text-anchor': anchor }, p); s.split('|').forEach((w, i) => { const sp = svgEl('tspan', { x, dy: i ? lh : 0 }, t); sp.textContent = w; }); return t; };
  const div = (p, cls, html, style) => { const d = document.createElement('div'); d.className = cls; if (html !== undefined) d.innerHTML = html; if (style) d.setAttribute('style', style); p.appendChild(d); return d; };
  const fmt = (v) => Math.round(v).toLocaleString('en-GB');

  /* the field of nodes behind the opening and the close is MODULES['node-field'] */
  const FIELD = { color: '#A0A0A0', accent: AMB, accentShare: 0, nodeRadius: 4, linkAlpha: 0.35 };
  window.RECAP_FIELD = FIELD;

  /* ---------- 13 · what it can do now: three rows of real numbers ---------- */
  DECK.anim('arc', (sec) => {
    // METR 50% time horizons. Frontier: GPT-2..GPT-4 from Time Horizon 1.1; GPT-4o on from the Q4 2026 update (TH1.1 + TH2 pooled). Others: TH1.0 / TH1.1 (see notes).
    const yd = (iso) => { const [y, m, d] = iso.split('-').map(Number); return y + (m - 1) / 12 + (d - 1) / 365; };
    const F = [['GPT-2', '2019-02-14', 0.05, 'o'], ['GPT-3', '2020-05-28', 0.14, 'o'], ['GPT-3.5', '2022-03-15', 0.6, 'o'], ['GPT-4', '2023-03-14', 4.0, 'o'], ['GPT-4o', '2024-05-13', 7.1, 'o'], ['o1', '2024-12-05', 35.3, 'o'],
      ['GPT-5', '2025-08-07', 180.6, 'o'], ['Claude Opus 4.5', '2025-11-24', 275.4, 'a'], ['Claude Opus 4.6', '2026-02-05', 384.0, 'a'], ['Claude Opus 4.7', '2026-04-16', 503.0, 'a'], ['GPT-5.5', '2026-04-23', 664.3, 'o'],
      ['Claude Opus 4.8', '2026-05-28', 710.6, 'a'], ['Claude Fable 5', '2026-06-09', 934.7, 'a'], ['Claude Opus 5', '2026-07-24', 1194.8, 'a'], ['Claude Fable 5.1', '2026-09-01', 1812.9, 'a'], ['GPT-6 Astra', '2026-09-03', 2416.3, 'o']].map(([n, d, m, k]) => ({ n, t: yd(d), m, k }));
    const O = [['Qwen 2.5 72B', '2024-09-19', 5.8, null], ['DeepSeek-R1', '2025-01-20', 27.9, null], ['Gemini 2.5 Pro', '2025-06-05', 40.2, 'g'], ['Grok 4', '2025-07-09', 104.9, null], ['gpt-oss-120b', '2025-08-05', 45.1, null],
      ['Kimi K2 Thinking', '2025-11-06', 57.6, null], ['Gemini 3 Pro', '2025-11-18', 224.3, 'g'], ['Gemini 3.1 Pro', '2026-02-19', 384.2, 'g'], ['GPT-5.4', '2026-03-05', 356.7, null], ['GPT-5.6 Sol', '2026-07-09', 716.6, null]].map(([n, d, m, k]) => ({ n, t: yd(d), m, k }));
    const INS = [['19 Feb 2025', 'Google AI|co-scientist', '2025-02-19'], ['21 Jul 2025', 'IMO gold,|35 of 42 points', '2025-07-21'], ['20 Oct 2025', 'Claude for|Life Sciences', '2025-10-20'],
      ['16 Apr 2026', 'GPT-Rosalind,|for biology', '2026-04-16'], ['28 Oct 2026', 'AI for Science adds|NSF, the Crick, EMBL', '2026-10-28'], ['9 Nov 2026', 'Fermat’s Last|Theorem, in Lean', '2026-11-09']];
    const MAKER = { o: 'O', a: 'A', g: 'G' }; /* maker initial in the dot; names are text, never logos */
    const X0 = 190, X1 = 1490, YT = 170, YB = 790, L0 = -1.7, L1 = 3.7;
    const Ya = (m) => YB - (Math.log10(m) - L0) / (L1 - L0) * (YB - YT), Yb = (m) => 520 - (Math.log10(m) - 1) / 2.7 * 350;
    const xa = (t) => X0 + (t - 2019) / 7.95 * (X1 - X0); // one linear time axis, so the straight line on a log scale reads as steady doubling
    const xb = (t) => X0 + (t - 2024.8) / 2.15 * (X1 - X0);
    const S = { z: 0, d: 2019 }, xs = (t) => xa(t) + (xb(t) - xa(t)) * S.z, Y = (m) => Ya(m) + (Yb(m) - Ya(m)) * S.z;
    const s = q(sec, 'svg.tl13'), clip = svgEl('clipPath', { id: 'tl13c' }, svgEl('defs', {}, s)); svgEl('rect', { x: X0 - 30, y: 0, width: X1 - X0 + 60, height: 900 }, clip);
    const ax = svgEl('g', {}, s);
    const grid = [[1 / 60, '1 second'], [1, '1 minute'], [10, '10 minutes'], [60, '1 hour'], [480, '8 hours'], [2400, '40 hours']].map(([m, l]) => [m, svgEl('line', { x1: X0, x2: X1, class: 'tg13' }, ax), T(ax, X0 - 14, 0, l, 'tk', 'end')]);
    svgEl('line', { x1: X0, y1: YB, x2: X1, y2: YB, class: 'tx' }, ax);
    const yrs = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027].map((y) => [y, T(ax, 0, YB + 36, String(y), 'tk', 'middle')]);
    const brk = T(ax, 0, YB + 8, '//', 'tbrk', 'middle');
    // the ribbon: a full working day, and a working week
    const rib = svgEl('g', {}, s), ribR = svgEl('rect', { x: X0, width: X1 - X0, height: 26, class: 'trib' }, rib), ribT = T(rib, X0 + 14, 0, 'a full working day', 'tribt', 'start');
    const wk = svgEl('g', {}, s), wkT = T(wk, X0 + 14, 0, 'a working week', 'twkt', 'start');
    const reach = T(rib, X0 + 300, 0, '· passed in April 2026', 'treach', 'start');
    const plot = svgEl('g', { 'clip-path': 'url(#tl13c)' }, s);
    const line = svgEl('path', { class: 'tline' }, plot);
    const mk = (p, big) => { const g = svgEl('g', { 'data-overlap-ok': '' }, plot); /* data points crowd like any scatter */ p.f = big; p.r = p.k ? (big ? 22 : 16) : 9; if (p.k) { svgEl('circle', { r: p.r, class: big ? 'tdot' : 'tdot2' }, g); p.lt = T(g, 0, big ? 9 : 7, MAKER[p.k], big ? 'tmk' : 'tmk2', 'middle'); } else svgEl('circle', { r: 9, class: 'tdot3' }, g); p.g = g; return g; };
    F.forEach((p) => mk(p, true)); O.forEach((p) => mk(p, false));
    const MK = F.concat(O); /* drawing order: a later marker sits on top of an earlier one */
    const LB = { 'GPT-2': [0, -32, 'middle'], 'GPT-3': [0, -32, 'middle'], 'GPT-3.5': [26, 8, 'start'], 'GPT-4': [0, -32, 'middle'], 'GPT-4o': [-28, -16, 'end'], o1: [-28, -16, 'end'], 'GPT-5': [-28, -16, 'end'], 'GPT-6 Astra': [-28, -18, 'end'] };
    const LZ = { 'Claude Opus 4.5': [-28, -16, 'end'], 'Claude Opus 4.7': [20, 50, 'start'], 'Claude Fable 5': [-28, -18, 'end'] };
    const OZ = { 'DeepSeek-R1': [0, 40, 'middle'], 'Gemini 2.5 Pro': [-10, 40, 'end'], 'Grok 4': [-14, 20, 'end'], 'gpt-oss-120b': [10, 40, 'start'], 'Kimi K2 Thinking': [10, 44, 'start'], 'Gemini 3 Pro': [-16, 30, 'end'], 'Gemini 3.1 Pro': [0, 44, 'middle'], 'GPT-5.6 Sol': [14, 36, 'start'] };
    const labs = []; const lab = (p, o, cls, zoom) => { const t = T(plot, 0, 0, p.n, cls, o[2]); labs.push({ p, o, t, zoom }); };
    F.forEach((p) => { if (LB[p.n]) lab(p, LB[p.n], 'tlab', 0); if (LZ[p.n]) lab(p, LZ[p.n], 'tlab', 1); }); O.forEach((p) => { if (OZ[p.n]) lab(p, OZ[p.n], 'tlab2', 1); });
    const ins = INS.map(([d, t, iso], i) => { const g = svgEl('g', {}, s), x = xb(yd(iso)), w = 270, cx = Math.max(X0 + w / 2, Math.min(X1 - w / 2, x)) - (i === 3 ? 18 : 0), y = i % 2 ? 672 : 556; // 16 Apr steps left to clear the Fermat card
      svgEl('line', { x1: x, y1: y + 104, x2: x, y2: YB, class: 'tlead' }, g); svgEl('circle', { cx: x, cy: YB, r: 7, class: 'tpin' }, g);
      svgEl('rect', { x: cx - w / 2, y, width: w, height: 104, rx: 10, class: 'tc13' }, g); T(g, cx - w / 2 + 16, y + 30, d, 'tcd', 'start'); T2(g, cx - w / 2 + 16, y + 60, t, 'tct', 'start', 28); return g; });
    const front = F.slice();
    const render = () => {
      grid.forEach(([m, l, t]) => { const y = Y(m), v = y > YT - 30 && y < YB + 2 - (YB - 528) * S.z ? 1 : 0; l.setAttribute('y1', y); l.setAttribute('y2', y); t.setAttribute('y', y + 8); l.setAttribute('opacity', v); t.setAttribute('opacity', v); });
      ribR.setAttribute('y', Y(480) - 13); ribT.setAttribute('y', Y(480) - 22); reach.setAttribute('y', Y(480) - 22); wkT.setAttribute('y', Y(2400) - 14);
      yrs.forEach(([y, t]) => { const x = xs(y), vis = x >= X0 - 5 && x <= X1 + 5 && (S.z > 0.5 || y <= 2027); t.setAttribute('x', x); t.setAttribute('opacity', vis ? (y < 2024 ? 1 - S.z : 1) : 0); });
      brk.setAttribute('x', xs(2024) - 2); brk.setAttribute('opacity', 0);
      const pts = front.filter((p) => p.t <= S.d); let d = pts.map((p, i) => `${i ? 'L' : 'M'}${xs(p.t).toFixed(1)} ${Y(p.m).toFixed(1)}`).join(' ');
      const nx = front.find((p) => p.t > S.d); if (pts.length && nx) { const a = pts[pts.length - 1], f = (S.d - a.t) / (nx.t - a.t), m = Math.pow(10, Math.log10(a.m) + f * (Math.log10(nx.m) - Math.log10(a.m))); d += ` L${xs(S.d).toFixed(1)} ${Y(m).toFixed(1)}`; }
      line.setAttribute('d', d || 'M0 0');
      F.forEach((p) => { p.g.setAttribute('transform', `translate(${xs(p.t).toFixed(1)} ${Y(p.m).toFixed(1)})`); p.g.setAttribute('opacity', p.t <= S.d + 0.01 ? (xs(p.t) < X0 - 10 ? 0 : 1) : 0); });
      O.forEach((p) => { p.g.setAttribute('transform', `translate(${xs(p.t).toFixed(1)} ${Y(p.m).toFixed(1)})`); });
      MK.forEach((p, i) => { if (!p.lt) return; const x = xs(p.t), y = Y(p.m); /* a marker on top that reaches this one's letter hides it: plain dot, no fragments */
        const under = MK.slice(i + 1).some((o) => (!o.f || o.t <= S.d + 0.01) && xs(o.t) >= X0 - 30 && Math.hypot(xs(o.t) - x, Y(o.m) - y) < o.r + 9); p.lt.setAttribute('opacity', under ? 0 : 1); });
      labs.forEach(({ p, o, t, zoom }) => { const x = xs(p.t) + o[0]; t.setAttribute('x', x); t.setAttribute('y', Y(p.m) + o[1] + 8); const shown = p.t <= S.d + 0.01 && xs(p.t) >= X0 - 10; t.setAttribute('opacity', shown ? (zoom ? S.z : 1) * (p.n === 'GPT-6 Astra' || !zoom ? 1 : 1) : 0); });
    };
    const others = O.map((p) => p.g);
    const b = auto(sec), tl = b.tl, w1 = at(tl, 1);
    gsap.set([ax, rib, wk, reach, others, ins].flat(), { opacity: 0 });
    tl.to([ax, rib, wk], { opacity: 1, duration: 0.5 }, 0);
    const DR = 7.2, tOf = (t) => 0.3 + DR * (t - 2019) / (2026.75 - 2019);
    tl.fromTo(S, { d: 2019, z: 0 }, { d: 2026.75, z: 0, duration: DR, ease: 'none', onUpdate: render, immediateRender: false }, 0.3); // resets d and z itself: S is a plain object the engine's entry restore doesn't cover
    tl.to(q(sec, '.trib'), { fill: 'rgba(248,183,55,.55)', duration: 0.3, yoyo: true, repeat: 1 }, tOf(yd('2026-04-16')));
    tl.to(reach, { opacity: 1, duration: 0.4 }, tOf(yd('2026-04-16')));
    tl.to(others, { opacity: 1, duration: 0.5, stagger: 0.06 }, DR + 0.4);
    // the click: zoom into 2025-26, the late points spread out, then the results land on their dates
    tl.to(S, { z: 1, duration: 1.8, ease: 'power2.inOut', onUpdate: render }, w1.t);
    tl.to(reach, { opacity: 0, duration: 0.3 }, w1.t);
    ins.forEach((g, i) => tl.fromTo(g, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, w1.t + 2.0 + i * 0.45));
    tl.set(S, { z: 0, d: 2019 }, 0.001);
    render();
    if (DECK.PRINT) { S.d = 2026.75; render(); }
    return b;
  });
  /* ---------- 14 · one request becomes many agents ---------- */
  DECK.anim('swarm', (sec) => {
    const s = q(sec, 'svg.sw-net'), net = svgEl('g', {}, s), K = ['search', 'read', 'check|citations', 'fetch|data', 'clean', 'repository', 'fit in R', 'modular|scripts', 'figure 2'];
    const RX = 800, RY = 296, KY = 404, xs = K.map((_, i) => 160 + i * 160);
    svgEl('rect', { x: RX - 34, y: RY - 34, width: 68, height: 68, rx: 12, class: 'sw-root' }, net); svgEl('rect', { x: RX - 21, y: RY - 21, width: 42, height: 42, rx: 6, class: 'sw-win' }, net);
    const lines = xs.map((x) => svgEl('path', { d: `M${RX} ${RY + 34} C ${RX} ${KY - 60} ${x} ${RY + 60} ${x} ${KY - 28}`, class: 'sw-l' }, net));
    const kids = xs.map((x, i) => { const g = svgEl('g', {}, net); svgEl('circle', { cx: x, cy: KY, r: 26, class: 'sw-k' }, g); T2(g, x, KY + 54, K[i], 'sw-t', 'middle', 26); return g; });
    const out = svgEl('g', {}, net), prod = [], PY = 512;
    const P = (i, build) => { const g = svgEl('g', {}, out); build(g, xs[i], PY); prod.push(g); return g; };
    P(0, (g, x, y) => { for (let k = 0; k < 3; k++) svgEl('rect', { x: x - 30 + k * 12, y: y - 6 + k * 6, width: 38, height: 50, rx: 3, class: 'sw-pg' }, g); });
    P(1, (g, x, y) => { svgEl('rect', { x: x - 26, y, width: 52, height: 64, rx: 3, class: 'sw-pg' }, g); for (let k = 0; k < 4; k++) svgEl('line', { x1: x - 18, y1: y + 14 + k * 12, x2: x + 18 - (k % 2) * 10, y2: y + 14 + k * 12, class: 'sw-ink' }, g); });
    /* ticks and the cross are drawn: the shipped fonts are Latin-only */
    const ck = [1, 1, 0, 1].map((ok, k) => { const x = xs[2] - 39 + k * 26, y = PY + 30;
      return svgEl('path', { d: ok ? `M${x - 9} ${y} l6 7 l12 -15` : `M${x - 8} ${y - 8} l16 16 M${x + 8} ${y - 8} l-16 16`, class: ok ? 'sw-okp' : 'sw-badp' }, svgEl('g', {}, out)); });
    P(3, (g, x, y) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) svgEl('rect', { x: x - 30 + c * 20, y: y + r * 15, width: 18, height: 13, class: r ? 'sw-cell' : 'sw-cellh' }, g); });
    P(4, (g, x, y) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) svgEl('rect', { x: x - 30 + c * 20, y: y + r * 15, width: 18, height: 13, class: r ? 'sw-cello' : 'sw-cellh' }, g); });
    P(5, (g, x, y) => { [[0, 'sw-cellh'], [1, 'sw-cell'], [2, 'sw-cell'], [3, 'sw-cell']].forEach(([k, c]) => { svgEl('rect', { x: x - 28 + (k ? 16 : 0), y: y + k * 16, width: k ? 44 : 40, height: 12, rx: 2, class: c }, g); if (k) svgEl('path', { d: `M${x - 22} ${y + 12} V${y + k * 16 + 6} H${x - 12}`, class: 'sw-ink' }, g); }); });
    P(6, (g, x, y) => { svgEl('rect', { x: x - 34, y, width: 68, height: 60, rx: 4, class: 'sw-crt' }, g); T(g, x, y + 38, 'nls()', 'sw-code', 'middle'); });
    P(7, (g, x, y) => { for (let k = 0; k < 3; k++) svgEl('rect', { x: x - 30, y: y + k * 21, width: 60, height: 17, rx: 3, class: k === 1 ? 'sw-cello' : 'sw-cell' }, g); svgEl('path', { d: `M${x + 53} ${y + 23} A10 10 0 1 1 ${x + 44} ${y + 18} M${x + 39} ${y + 13} L${x + 44} ${y + 18} L${x + 39} ${y + 23}`, class: 'sw-okp' }, g); });
    P(8, (g, x, y) => { svgEl('path', { d: `M${x - 30} ${y} V${y + 60} H${x + 30}`, class: 'sw-ax' }, g); svgEl('path', { d: `M${x - 26} ${y + 54} C ${x - 10} ${y + 52} ${x} ${y + 10} ${x + 28} ${y + 8}`, class: 'sw-cv' }, g); });
    // the assembled figure
    const fig = svgEl('g', {}, s); svgEl('rect', { x: 560, y: 616, width: 480, height: 224, rx: 10, class: 'sw-fig' }, fig);
    svgEl('path', { d: 'M600 650 V820 H1010', class: 'sw-ax' }, fig);
    const curves = [['M604 814 C 680 812 720 750 790 690 S 940 662 1000 660', 'sw-c1'], ['M604 816 C 700 814 760 780 830 730 S 950 706 1000 702', 'sw-c2'], ['M604 818 C 720 817 800 802 870 776 S 960 760 1000 756', 'sw-c3']].map(([d, c]) => svgEl('path', { d, class: c }, fig));
    const pts = []; for (let k = 0; k < 18; k++) { const x = 620 + k * 21; pts.push(svgEl('circle', { cx: x, cy: 816 - 150 / (1 + Math.exp(-(x - 760) / 45)) + (k % 3 - 1) * 6, r: 5, class: 'sw-pt' }, fig)); }
    T(fig, 800, 872, 'Figure 2, journal draft', 'sw-t', 'middle');
    const b = auto(sec), tl = b.tl;
    gsap.set([lines, kids, prod, ck, fig].flat(), { opacity: 0 });
    lines.forEach((l) => { const L = DECK.strokeLength(l); l.style.strokeDasharray = `${L} ${L}`; gsap.set(l, { strokeDashoffset: L }); });
    let t = 5.4;
    tl.set(lines, { opacity: 1 }, t).to(lines, { strokeDashoffset: 0, duration: 0.6, stagger: 0.1, ease: 'power1.inOut' }, t);
    tl.fromTo(kids, { opacity: 0, scale: 0.4, transformOrigin: '50% 30%' }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.1, ease: 'back.out(2)' }, t + 0.5);
    t += 1.8;
    [...prod.slice(0, 2), ...ck, ...prod.slice(2)].forEach((p, i) => tl.fromTo(p, { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, t + i * 0.32));
    t += 4.3;
    tl.to(ck[2], { scale: 1.6, transformOrigin: '50% 50%', duration: 0.25, yoyo: true, repeat: 1 }, t - 0.4);
    tl.to(fig, { opacity: 1, duration: 0.4 }, t);
    tl.to([...prod, ck[0], ck[1], ck[3]], { opacity: 0.25, duration: 0.6 }, t);
    curves.forEach((c, i) => { const L = DECK.strokeLength(c); c.style.strokeDasharray = `${L} ${L}`; tl.fromTo(c, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut' }, t + 0.5 + i * 0.3); });
    tl.fromTo(pts, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.03 }, t + 0.3);
    // ambient: subagents pulse while they work
    const amb = gsap.timeline({ paused: true });
    amb.to(kids.map((k) => k.querySelector('circle')), { attr: { r: 31 }, duration: 0.7, yoyo: true, repeat: -1, stagger: { each: 0.2, from: 'random' }, ease: 'sine.inOut' }, 0);
    b.ambient = amb;
    return b;
  });

  /* ---------- 15 · the montage: dated events, one after another, no commentary ---------- */
  const EVENTS = [
    ['17 May 2024', 'A deepfake video call of company executives. Arup pays out US$25.6 million.'],
    ['1 Nov 2024', 'An AI agent finds an exploitable flaw in SQLite before release.'],
    ['21 Jan 2025', 'Stargate: “$500 billion over the next four years.”'],
    ['22 May 2025', 'Anthropic switches on its ASL-3 safeguards against weapons misuse.'],
    ['17 Jul 2025', 'OpenAI rates its agent “High capability” in biology and chemistry.'],
    ['4 Aug 2025', 'Suspected paper-mill output is doubling every 1.5 years.'],
    ['27 Aug 2025', 'China’s “AI+” plan: over 70% uptake of AI agents and smart devices by 2027.'],
    ['22 Sep 2025', 'Nvidia plans to invest up to $100 billion in OpenAI.'],
    ['13 Nov 2025', 'Anthropic: a state-sponsored group let AI run 80–90% of a cyber-espionage campaign.'],
    ['27 Jan 2026', 'Doomsday Clock: 85 seconds to midnight. The closest ever.'],
    ['13 Feb 2026', '“A country of geniuses in the data center in one to two years.” Dario Amodei'],
    ['7 May 2026', '1 in 277 papers now carries a fabricated reference. In 2023: 1 in 2,828.'],
    ['11 May 2026', 'Google sees the first attacker zero-day it believes was built with AI.'],
    ['22 May 2026', 'One model helps find over 10,000 high- or critical-severity vulnerabilities.'],
    ['26 Aug 2026', 'Sam Altman on AGI: “not quite yet.”'],
    ['29 Sep 2026', 'US federal agencies are told to say “Super Intelligence.”'],
    ['13 Oct 2026', 'IMF: 14 circular AI deals, $1.4 trillion in revenue commitments.'],
    ['20 Nov 2026', 'Nvidia loses about $491 billion of value in a day.'],
    ['26 Nov 2026', 'Bank of England: AI shares “fell sharply” after the US midterms.'],
  ];
  // creatures that perch on a few tiles (drawn for this deck; decoration, not data)
  const CRIT = {
    '17 May 2024': ['mask', '<path d="M8 40 C18 26 40 28 50 40 C60 28 82 26 92 40 C94 58 80 68 66 63 C58 60 54 54 50 54 C46 54 42 60 34 63 C20 68 6 58 8 40 Z" fill="#26262A" stroke="#F8B737" stroke-width="4"/><ellipse cx="31" cy="45" rx="10" ry="6" fill="#18181A"/><ellipse cx="69" cy="45" rx="10" ry="6" fill="#18181A"/><path d="M84 60 L94 94" stroke="#C9A36A" stroke-width="5" stroke-linecap="round"/>'],
    '1 Nov 2024': ['bug', '<g stroke="#222" stroke-width="4" stroke-linecap="round"><path d="M32 46 L14 38 M30 60 L10 60 M32 74 L14 84 M68 46 L86 38 M70 60 L90 60 M68 74 L86 84 M44 18 L34 6 M56 18 L66 6"/></g><ellipse cx="50" cy="60" rx="21" ry="27" fill="#D9473A" stroke="#222" stroke-width="4"/><circle cx="50" cy="26" r="11" fill="#222"/><path d="M50 34 V86" stroke="#222" stroke-width="3"/><circle cx="41" cy="54" r="4" fill="#222"/><circle cx="59" cy="66" r="4" fill="#222"/><circle cx="42" cy="73" r="3" fill="#222"/>'],
    '27 Jan 2026': ['clock', '<circle cx="50" cy="52" r="40" fill="#EDE8D8" stroke="#222" stroke-width="5"/>' + Array.from({ length: 12 }, (_, k) => `<path d="M50 16 V${k % 3 ? 22 : 26}" stroke="#222" stroke-width="${k % 3 ? 2 : 4}" transform="rotate(${k * 30} 50 52)"/>`).join('') + '<path d="M50 52 V30" stroke="#222" stroke-width="6" stroke-linecap="round" transform="rotate(-0.7 50 52)"/><path d="M50 52 V18" stroke="#222" stroke-width="4" stroke-linecap="round" transform="rotate(-8.5 50 52)"/><g class="cr-sec"><path d="M50 58 V20" stroke="#D9473A" stroke-width="2.5" transform="rotate(210 50 52)"/></g><circle cx="50" cy="52" r="4" fill="#D9473A"/>'],
    '7 May 2026': ['monkey', '<circle cx="15" cy="48" r="11" fill="#7A5230"/><circle cx="85" cy="48" r="11" fill="#7A5230"/><circle cx="15" cy="48" r="5" fill="#E8C39E"/><circle cx="85" cy="48" r="5" fill="#E8C39E"/><circle cx="50" cy="50" r="35" fill="#7A5230"/><path d="M26 56 C26 34 74 34 74 56 C74 80 26 80 26 56 Z" fill="#E8C39E"/><path d="M34 40 Q40 36 46 40 M54 40 Q60 36 66 40" stroke="#4A3018" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="40" cy="47" r="4" fill="#222"/><circle cx="60" cy="47" r="4" fill="#222"/><g class="cr-hands"><ellipse cx="38" cy="70" rx="15" ry="10" fill="#7A5230"/><ellipse cx="62" cy="70" rx="15" ry="10" fill="#7A5230"/><path d="M31 64 V74 M37 63 V75 M63 63 V75 M69 64 V74" stroke="#4A3018" stroke-width="2"/></g>'],
    '29 Sep 2026': ['badge', '<path d="M50 6 L88 19 V48 C88 72 72 87 50 95 C28 87 12 72 12 48 V19 Z" fill="#2B4FA8" stroke="#F8B737" stroke-width="5"/><path d="M58 20 L34 56 H50 L42 82 L68 42 H52 Z" fill="#F8B737"/><path class="cr-shine" d="M22 26 L30 22" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>'],
    '20 Nov 2026': ['cloud', '<g class="cr-bolt"><path d="M52 58 L38 80 H50 L42 98 L64 70 H52 L60 58 Z" fill="#F8B737"/></g><path d="M24 62 C8 62 8 40 24 40 C24 22 48 16 56 30 C64 20 84 24 82 40 C96 40 96 62 80 62 Z" fill="#5A5F6E" stroke="#2E3038" stroke-width="3"/><path d="M28 70 L24 80 M74 70 L70 80" stroke="#8FB8FF" stroke-width="3" stroke-linecap="round"/>'],
  };
  DECK.anim('montage', (sec) => {
    const wall = q(sec, '.mt-wall'), X = q(sec, '.mt-x'), xd = q(sec, '.mt-d'), xt = q(sec, '.mt-t'), xc = q(sec, '.mt-c'), dim = q(sec, '.mt-dim');
    const TW = 290, TH = 190, BX = 230, BY = 76, BW = 1140, BH = BW * TH / TW;
    const tiles = EVENTS.map(([d, t2], i) => { const cr = CRIT[d]; const c = div(wall, 'mt-tile' + (cr ? ' mt-cr' : ''), `<div class="d">${d}</div><div class="t">${t2}</div>` + (cr ? `<svg class="crit cr-${cr[0]}" viewBox="0 0 100 100">${cr[1]}</svg>` : ''));
      const col = i % 5, row = (i / 5) | 0; c.style.left = 20 + col * 316 + 'px'; c.style.top = 40 + row * 214 + 'px'; c.dataset.i = i; return c; });
    sec.dataset.min = '1.6';
    const b = auto(sec), tl = b.tl;
    gsap.set(tiles, { opacity: 0 }); gsap.set([X, dim], { opacity: 0, visibility: 'hidden' });
    tl.fromTo(tiles, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: { each: 0.02, from: 'center' }, immediateRender: false }, 0.2);
    // click a tile: it grows into the main view; click again (or Esc, or leave the slide) and it goes back
    let open = -1, busy = null;
    const from = (k) => { const t = tiles[k]; return { x: t.offsetLeft - BX, y: t.offsetTop - BY, scale: TW / BW }; };
    const show = (k) => { open = k; const [d, t2] = EVENTS[k], cr = CRIT[d]; xd.textContent = d; xt.textContent = t2; xc.innerHTML = cr ? `<svg class="crit cr-${cr[0]}" viewBox="0 0 100 100">${cr[1]}</svg>` : '';
      if (busy) busy.kill(); gsap.set(X, { visibility: 'visible', transformOrigin: '0 0', ...from(k) });
      busy = gsap.timeline().to(X, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'power3.inOut' }, 0).to(X, { opacity: 1, duration: 0.2 }, 0)
        .to(tiles[k], { opacity: 0, duration: 0.2 }, 0).to(dim, { visibility: 'visible', opacity: 1, duration: 0.4 }, 0); };
    const hide = (now) => { if (open < 0) return; const k = open; open = -1; if (busy) busy.kill();
      if (now) { gsap.set(X, { opacity: 0, visibility: 'hidden' }); gsap.set(dim, { opacity: 0, visibility: 'hidden' }); gsap.set(tiles[k], { opacity: 1 }); return; }
      busy = gsap.timeline().to(X, { ...from(k), duration: 0.5, ease: 'power3.inOut' }, 0).to(X, { opacity: 0, duration: 0.15 }, 0.35).set(X, { visibility: 'hidden' })
        .to(tiles[k], { opacity: 1, duration: 0.2 }, 0.35).to(dim, { opacity: 0, duration: 0.4 }, 0).set(dim, { visibility: 'hidden' }); };
    sec.addEventListener('click', (e) => { const t = e.target.closest('.mt-tile'); if (open >= 0) hide(); else if (t) show(+t.dataset.i); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && Reveal.getCurrentSlide() === sec && open >= 0) { e.stopImmediatePropagation(); e.preventDefault(); hide(); } }, true);
    Reveal.on('slidechanged', () => hide(true));
    // ambient: the creatures fidget (the clock's second hand trembles but never gets to midnight)
    const amb = gsap.timeline({ paused: true });
    const all = (c) => sec.querySelectorAll(c);
    amb.to(all('.cr-monkey'), { rotation: 6, transformOrigin: '50% 90%', duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
      .to(all('.cr-sec'), { rotation: 6, transformOrigin: '50% 52%', duration: 0.12, yoyo: true, repeat: -1, repeatDelay: 0.88, ease: 'power1.out' }, 0)
      .to(all('.cr-bolt'), { opacity: 0.15, duration: 0.08, yoyo: true, repeat: -1, repeatDelay: 1.6 }, 0)
      .to(all('.cr-bug'), { x: 5, rotation: -8, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
      .to(all('.cr-mask'), { rotation: -7, transformOrigin: '50% 60%', duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
      .to(all('.cr-shine'), { opacity: 0.1, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
      .to(all('.cr-hands'), { y: -2, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0);
    b.ambient = amb;
    return b;
  });

  /* ---------- 16 · the RAM quote: an isometric road through ghost buildings (none of them built yet); the arrow's colour wipes forward stop by stop ---------- */
  DECK.anim('ramq', (sec) => {
    const bq = q(sec, '.qt'), full = bq.textContent.trim();
    const CL = ['The reason why RAM has become 4x more expensive is that ', 'a huge amount of RAM that has not yet been produced ', 'was purchased with non-existent money ', 'to be installed in GPUs that also have not yet been produced, ',
      'in order to place them in data centers that have not yet been built, ', 'powered by infrastructure that may never appear, ', 'to satisfy demand that does not actually exist ', 'and to obtain profit that is mathematically impossible.'];
    if (CL.join('') !== full) console.warn('ramq: clauses do not rebuild the quote');
    bq.innerHTML = CL.map((c) => `<span>${c}</span>`).join(''); const sp = [...bq.children];
    const s = q(sec, 'svg.road'), U = [0.866, -0.5], V = [-0.866, -0.5];
    const ST = [['RAM', 70, 22, 16], ['money', 36, 36, 46], ['GPUs', 58, 40, 32], ['data centers', 62, 50, 74], ['power', 28, 28, 92], ['demand', 50, 50, 40], ['profit', 38, 38, 128]];
    const P = ST.map((_, i) => [160 + i * 213, i % 2 ? 668 : 790]);
    const pts = [...P, [1520, 790 - (1520 - P[6][0]) * 0.577]], d = 'M' + pts.map((p) => p.join(' ')).join(' L');
    svgEl('path', { d, class: 'rr-edge' }, s); svgEl('path', { d, class: 'rr-road' }, s); svgEl('path', { d, class: 'rr-mid' }, s);
    const wipe = svgEl('path', { d, class: 'rr-wipe' }, s), L = DECK.strokeLength(wipe); wipe.style.strokeDasharray = `${L} ${L}`;
    const E = pts[pts.length - 1], head = svgEl('path', { d: `M${E[0] - 24} ${E[1] - 2} L${E[0] + 12} ${E[1] - 21} L${E[0] - 4} ${E[1] + 19} Z`, class: 'rr-head' }, s);
    let acc = 0; const cum = [0]; for (let k = 1; k < pts.length; k++) { acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); cum.push(acc); }
    const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
    const box = (x, y, w, dd, h) => { const g = svgEl('g', { class: 'rr-b' }, s), F = [x, y], R = add(F, U, w), Lf = add(F, V, dd), B = add(R, V, dd), up = (p) => [p[0], p[1] - h];
      const face = (q2) => svgEl('path', { d: 'M' + q2.map((p) => p.join(' ')).join(' L') + ' Z' }, g);
      face([F, Lf, up(Lf), up(F)]); face([F, R, up(R), up(F)]); face([up(F), up(R), up(B), up(Lf)]); return g; };
    const blds = ST.map(([, w, dd, h], i) => box(P[i][0] + (w - dd) * -0.433, P[i][1] - 40, w, dd, h));
    const labs = ST.map(([n], i) => T(s, P[i][0], P[i][1] + (i % 2 ? 112 : 66), n, 'rr-lab', 'middle'));
    const dots = P.map(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 9, class: 'rr-dot' }, s));
    sec.dataset.min = '1.4,1.8,1.8,1.8,1.8,1.8,3.2'; // arrival lights RAM; each click moves one stop
    const b = auto(sec), tl = b.tl;
    // stop by stop: the arrow's colour reaches the stop, the ghost building lights (still dashed), the matching words light in the quote.
    // All of it is derived from the timeline's time, so any seek or replay shows the right state.
    const T0 = 0.8, STEP = 1.8, tEnd = T0 + 6 * STEP, clock = { t: 0 };
    const render = () => { const t = clock.t, n = t < T0 ? 0 : Math.min(7, 1 + Math.floor((t - T0) / STEP));
      sp.forEach((x, k) => { x.className = k >= 1 && k === n ? 'on' : ''; });
      blds.forEach((g, k) => g.setAttribute('class', k < n ? 'rr-b on' : 'rr-b')); labs.forEach((g, k) => g.setAttribute('class', k < n ? 'rr-lab on' : 'rr-lab'));
      dots.forEach((g, k) => g.setAttribute('class', k < n ? 'rr-dot on' : 'rr-dot')); head.setAttribute('class', t >= tEnd + 1.6 ? 'rr-head on' : 'rr-head');
      let off = L; if (t >= T0) { const k = Math.min(6, Math.floor((t - T0) / STEP)), f = Math.min(1, Math.max(0, (t - T0 - k * STEP - 0.4) / (STEP - 0.4)));
        off = k < 6 ? L - (cum[k] + (cum[k + 1] - cum[k]) * (0.5 - 0.5 * Math.cos(Math.PI * f))) : L - cum[6] - (L - cum[6]) * Math.min(1, Math.max(0, (t - tEnd - 0.4) / 1.2)) ** 2; }
      wipe.style.strokeDashoffset = off; };
    // the clock jumps stop to stop on the clicks: step 0 brings it to RAM, step k carries it from stop k-1 to stop k, the last also draws the arrowhead
    tl.fromTo(clock, { t: 0 }, { t: T0 + 0.01, duration: T0 + 0.01, ease: 'none', immediateRender: false, onUpdate: render }, 0);
    for (let k = 1; k <= 6; k++) { const w = at(tl, k), a = T0 + (k - 1) * STEP + 0.01, z = k < 6 ? T0 + k * STEP + 0.01 : tEnd + 2.4;
      tl.fromTo(clock, { t: a }, { t: z, duration: Math.min(w.d, z - a), ease: 'none', immediateRender: false, onUpdate: render }, w.t); }
    P.forEach((_, i) => tl.fromTo(blds[i], { y: 10 }, { y: 0, duration: 0.5, ease: 'back.out(2)', immediateRender: false }, i === 0 ? T0 : at(tl, i).t + STEP - 0.4));
    render();
    // ambient: the dashed outlines crawl, as if they might never set
    b.ambient = gsap.timeline({ paused: true }).fromTo(s.querySelectorAll('.rr-b path'), { strokeDashoffset: 0 }, { strokeDashoffset: -22, duration: 1.4, repeat: -1, ease: 'none' }, 0)
      .to(head, { x: 6, y: -3.5, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0);
    return b;
  });

  /* ---------- 17 · the race: two lanes on one time axis; each lane's yearly private AI investment (AI Index 2026, same scale) grows as its runner passes; dated flags; the line is AGI ---------- */
  DECK.anim('raceq', (sec) => {
    // Money in (private, then public) for the US and China on one scale, then what the leading labs are worth, past the finish line.
    // Figures and dates: SOURCES.md #race-2025 (AI Index 2026; NITRD; OpenAI's estimate for China, labelled; valuations as reported, with their month).
    const bq = q(sec, '.qt'); bq.innerHTML = bq.innerHTML.replace(/Super Power/g, '<b class="gold">Super Power</b>').replace(/\b(super)(?=powers|human)/gi, '<b class="gold">$1</b>');
    const s = q(sec, 'svg.race'), X = (y) => 290 + (y - 2013) * 58, FX = 1070, SC = 170 / 285.9, BW = 40;
    const INV = { us: [3.6, 7.0, 9.3, 10.2, 14.1, 21.1, 32.1, 44.2, 86.9, 61.2, 72.4, 109.5, 285.9], cn: [0.6, 0.7, 2.1, 4.5, 6.6, 14.0, 14.1, 17.1, 25.9, 15.1, 9.5, 9.4, 12.4] };
    const PUB = { us: [4.2, 4.2, '~$4.2bn federal AI R&D'], cn: [16.8, 36.4, '$17–36bn state, estimate (OpenAI)'] };
    const LANES = [['us', 560, 'United States', 'rc-a', { 8: 'middle', 12: 'end' }], ['cn', 730, 'China', 'rc-b', { 8: 'middle', 12: 'end' }]];
    const defs = svgEl('defs', {}, s), pat = svgEl('pattern', { id: 'rcHatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svgEl('rect', { width: 8, height: 8, fill: '#0A0A0A' }, pat); svgEl('rect', { width: 4, height: 8, fill: '#ECECEC' }, pat);
    const leg = svgEl('g', {}, s); svgEl('rect', { x: 300, y: 374, width: 22, height: 22, rx: 3, class: 'rc-a' }, leg); T(leg, 332, 393, 'private', 'rc-leg', 'start');
    const legPub = svgEl('g', {}, s); svgEl('rect', { x: 450, y: 374, width: 22, height: 22, rx: 3, fill: 'url(#rcHatch)' }, legPub); T(legPub, 482, 393, 'public', 'rc-leg', 'start');
    const ax = svgEl('g', {}, s); for (let y = 2013; y <= 2026; y++) { svgEl('line', { x1: X(y) + BW / 2 + 5, y1: 836, x2: X(y) + BW / 2 + 5, y2: 846, class: 'rc-tick' }, ax); if (y % 2 || y === 2026) T(ax, X(y) + BW / 2 + 5, 874, String(y), 'rc-yr', 'middle'); }
    svgEl('line', { x1: X(2013), y1: 836, x2: FX, y2: 836, class: 'rc-tick' }, ax);
    const bars = {}, vals = {}, run = {}, caps = {}, capLab = {};
    LANES.forEach(([k, y, name, cls, show]) => { svgEl('line', { x1: 270, y1: y, x2: FX, y2: y, class: 'rc-lane' }, s); T(s, 250, y + 10, name, 'rc-name', 'end');
      bars[k] = INV[k].map((v, i) => svgEl('rect', { x: X(2013 + i) + 5, y, width: BW, height: 0, rx: 3, class: cls + ' rc-bar' }, s));
      vals[k] = Object.entries(show).map(([i, a]) => { const v = INV[k][+i], x = X(2013 + +i) + 5 + BW / 2 + (a === 'end' ? -BW / 2 - 6 : 0), yy = a === 'end' ? y - Math.max(3, v * SC) + (v * SC > 40 ? 26 : -12) : y - Math.max(3, v * SC) - 12; // 'end': beside the bar, left of it
        const t = T(s, x, yy, '$' + v.toFixed(1) + 'bn', 'rc-val', a); t.dataset.i = i; return t; });
      // public money, 2025: a hatched cap on the private bar (China's is a range: solid to the low estimate, fainter to the high one)
      const top = y - INV[k][12] * SC, [lo, hi, lab] = PUB[k], g = svgEl('g', {}, s);
      svgEl('rect', { x: X(2025) + 5, y: top - lo * SC, width: BW, height: Math.max(2, lo * SC), fill: 'url(#rcHatch)' }, g);
      if (hi > lo) svgEl('rect', { x: X(2025) + 5, y: top - hi * SC, width: BW, height: (hi - lo) * SC, fill: 'url(#rcHatch)', opacity: 0.45 }, g);
      caps[k] = g; capLab[k] = T(s, X(2025) + 5 + BW, y + 36, lab, 'rc-pub', 'end');
      run[k] = svgEl('circle', { cx: X(2013), cy: y, r: 14, class: cls + ' rc-run' }, s); });
    // the finish: a checkered line called AGI
    const fin = svgEl('g', {}, s); for (let r = 0; r < 22; r++) for (let c = 0; c < 2; c++) svgEl('rect', { x: FX + c * 12, y: 380 + r * 18, width: 12, height: 9, class: (r + c) % 2 ? 'rc-ck' : 'rc-ck2' }, fin);
    T(fin, FX + 12, 366, 'AGI', 'rc-agi', 'middle');
    // valuations past the line, one shared scale: latest reported figure (market value if listed, last round's post-money if private), with its month
    const VX = 1235, VS = 185 / 1630, VAL = [
      ['us', 'Anthropic', 1630, '$1.63tn (Dec)'], ['us', 'OpenAI', 852, '$852bn (Mar)'], ['us', 'xAI', 250, '$250bn (Feb)'],
      ['cn', 'DeepSeek', 52, '~$52bn (Jul)'], ['cn', 'Moonshot', 35, '$35bn (Jul)'], ['cn', 'MiniMax', 13.7, '$13.7bn (Jan)'], ['cn', 'Zhipu', 7.1, '$7.1bn (Jan)']];
    const vg = svgEl('g', {}, s); T(vg, 1590, 337, 'Latest reported value, 2026', 'rc-leg', 'end');
    const rows = { us: 0, cn: 0 }, vrows = VAL.map(([k, src, v, lab, inv], vi) => { const nm = ['anthropic', 'openai', 'xai', 'deepseek', 'moonshot', 'minimax', 'zhipu'][vi]; /* by row, not by path: the single-file export turns paths into data URLs */ const n = rows[k]++, y = k === 'us' ? 408 + n * 46 : 588 + n * 40, g = svgEl('g', {}, vg);
      T(g, VX - 70, y + 8, src, 'rc-vname', 'middle'); /* names as text */
      const bar = svgEl('rect', { x: VX, y: y - 12, width: Math.max(2, v * VS), height: 24, rx: 3, class: k === 'us' ? 'rc-a' : 'rc-b' }, g);
      T(g, VX + Math.max(2, v * VS) + 10, y + 8, lab, 'rc-vlab', 'start'); return { g, bar, w: Math.max(2, v * VS) }; });
    sec.dataset.min = '9.2,3.2,4.2';
    const b = auto(sec), tl = b.tl, T0 = 1.0, DUR = 7.2, Y1 = 2025.6, clock = { y: 2013 };
    const render = () => { const yr = clock.y;
      LANES.forEach(([k, y]) => { run[k].setAttribute('cx', X(Math.min(yr, Y1)) + 25 + (yr >= Y1 ? (FX - X(Y1) - 25) * 0 : 0));
        bars[k].forEach((r, i) => { const f = Math.min(1, Math.max(0, (yr - (2013 + i) - 0.15) / 0.6)), h = Math.max(f ? 3 : 0, INV[k][i] * SC * (1 - Math.pow(1 - f, 3))); r.setAttribute('y', y - h); r.setAttribute('height', h); });
        vals[k].forEach((t) => { t.style.opacity = yr > 2013 + +t.dataset.i + 0.45 ? 1 : 0; }); }); };
    tl.fromTo(clock, { y: 2013 }, { y: Y1, duration: DUR, ease: 'power1.inOut', immediateRender: false, onUpdate: render }, T0);
    tl.to(fin, { opacity: 1, duration: 0.6 }, 0.4);
    render();
    const w1 = at(tl, 1), w2 = at(tl, 2);
    gsap.set([legPub, caps.us, caps.cn, capLab.us, capLab.cn, vg], { opacity: 0 });
    tl.to(legPub, { opacity: 1, duration: 0.4 }, w1.t + 0.2);
    ['us', 'cn'].forEach((k, i) => { tl.fromTo(caps[k], { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, w1.t + 0.4 + i * 0.6); tl.to(capLab[k], { opacity: 1, duration: 0.4 }, w1.t + 0.6 + i * 0.6); });
    tl.to(vg, { opacity: 1, duration: 0.3 }, w2.t + 0.2);
    vrows.forEach((r, i) => { tl.fromTo(r.g, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, w2.t + 0.3 + i * 0.32); tl.fromTo(r.bar, { attr: { width: 0 } }, { attr: { width: r.w }, duration: 0.5, ease: 'power2.out', immediateRender: false }, w2.t + 0.3 + i * 0.32); });
    b.ambient = gsap.timeline({ paused: true }).to([run.us, run.cn], { attr: { r: 17 }, duration: 0.5, yoyo: true, repeat: -1, stagger: 0.25, ease: 'sine.inOut' }, 0);
    return b;
  });


  /* ---------- 18 · close: the chat bar from the opening asks for something bigger; the whole field lights; the title returns ---------- */
  DECK.anim('close', (sec) => {
    const m = MODULES['node-field'](q(sec, '.nodes'), Object.assign({ density: 0.83, seed: 11, fadeIn: false }, FIELD)), txt = q(sec, '.cb-txt'), bar = q(sec, '.chatbar'), title = q(sec, '.closet');
    const ASK = 'Here is everything our lab has measured since 2019. What should we have been asking?';
    sec.dataset.min = '9';
    const b = auto(sec), tl = b.tl;
    const o = { n: 0 }, put = () => { txt.textContent = ASK.slice(0, Math.round(o.n)); };
    gsap.set(title, { opacity: 0 }); gsap.set(bar, { opacity: 0, y: 30 }); put();
    tl.to(bar, { opacity: 1, y: 0, duration: 0.5 }, 0.4);
    tl.fromTo(o, { n: 0 }, { n: ASK.length, duration: 3, ease: 'none', onUpdate: put, immediateRender: false }, 1);
    tl.to(q(sec, '.cb-send'), { scale: 1.4, duration: 0.15, yoyo: true, repeat: 1 }, 4.3);
    tl.to(txt, { opacity: 0, y: -40, duration: 0.4 }, 4.6).set(txt, { y: 0 }, 5.1);
    tl.to(m.fx, { light: 1, duration: 0.6, ease: 'power2.out', onUpdate: m.draw }, 4.8).to(m.fx, { light: 0.25, duration: 2.5, onUpdate: m.draw }, 5.6);
    tl.to(bar, { opacity: 0, duration: 0.6 }, 6);
    tl.to(title, { opacity: 1, duration: 1 }, 6.4);
    tl.call(() => { txt.style.opacity = ''; }, null, 0.01);
    /* ambient: the field drifts, and a point lights up here and there */
    const tick = { v: 0 }, amb = gsap.timeline({ paused: true });
    amb.add(m.ambient.paused(false), 0);
    amb.to(tick, { v: 1, duration: 1, repeat: -1, ease: 'none', onUpdate: () => { if (Math.random() < 0.08) m.strike((Math.random() * m.count) | 0, 0); } }, 0);
    b.ambient = amb;
    return b;
  });
})();
