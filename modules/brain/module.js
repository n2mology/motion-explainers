/* brain: a cloud of points that flies in and assembles into a turning 3D form, wired to its nearest neighbours.
 * Drawn on a 2D canvas with a small perspective projection, so it needs no WebGL and prints as it shows.
 * Build state (assembly, settle, light) lives on the timeline; the ambient loop turns the form, breathes it,
 * and runs signals along the links. Every frame is derived from those clocks, so any seek shows the right picture.
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};

  const TAU = Math.PI * 2;

  function rgb(hex) {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
  }

  function seeded(seed) {
    let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }

  /* The default shape: two folded hemispheres, a smaller lobe at the back and a short stem. Generated, not traced. */
  function brainShape(n, rnd) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = rnd(), u = rnd() * TAU, v = Math.acos(2 * rnd() - 1);
      let x, y, z;
      if (r < 0.86) {
        const side = i % 2 ? 1 : -1;
        const fold = 1 + 0.07 * Math.sin(7 * u + 3 * v) * Math.sin(5 * v);
        x = side * (0.08 + 0.62 * Math.abs(Math.sin(v) * Math.cos(u))) * fold;
        y = 0.62 * Math.cos(v) * fold * (Math.cos(v) < 0 ? 0.8 : 1);
        z = Math.sin(v) * Math.sin(u) * fold;
      } else if (r < 0.96) {
        x = 0.42 * Math.sin(v) * Math.cos(u);
        y = -0.48 + 0.2 * Math.cos(v);
        z = -0.62 + 0.26 * Math.sin(v) * Math.sin(u);
      } else {
        const t = rnd();
        x = 0.09 * Math.cos(u);
        y = -0.45 - 0.45 * t;
        z = -0.28 + 0.07 * Math.sin(u);
      }
      out.push([x, y, z]);
    }
    return out;
  }

  /* Centre the points and scale them so the form fits a unit circle while it turns about the vertical axis. */
  function normalise(pts) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    pts.forEach((p) => p.forEach((c, k) => { lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c); }));
    const mid = lo.map((l, k) => (l + hi[k]) / 2);
    let r = (hi[1] - lo[1]) / 2;
    pts.forEach((p) => { r = Math.max(r, Math.hypot(p[0] - mid[0], p[2] - mid[2])); });
    r = r || 1;
    return pts.map((p) => [(p[0] - mid[0]) / r, (p[1] - mid[1]) / r, (p[2] - mid[2]) / r]);
  }

  /* Each point links to its k nearest neighbours, skipping links much longer than a typical neighbour gap. */
  function linkUp(P, k) {
    const n = P.length, near = [], E = [], seen = new Set();
    if (!k || n < 2) return E;
    for (let i = 0; i < n; i++) {
      const d = [];
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], dz = P[i][2] - P[j][2];
        d.push([dx * dx + dy * dy + dz * dz, j]);
      }
      d.sort((a, b) => a[0] - b[0]);
      near.push(d.slice(0, k));
    }
    const gaps = near.map((d) => d[0][0]).sort((a, b) => a - b);
    const cut = gaps[gaps.length >> 1] * 6.25;
    near.forEach((d, i) => d.forEach(([dd, j]) => {
      const key = i < j ? i + ',' + j : j + ',' + i;
      if (dd <= cut && !seen.has(key)) { seen.add(key); E.push([i, j]); }
    }));
    return E;
  }

  MODULES.brain = function (el, o = {}) {
    const from = o.from || 0;
    const light = o.light !== false;
    const formed = !!o.formed;
    const continuous = !!o.continuous;
    const A = o.assemble != null ? o.assemble : 2.6;
    const S = o.settle != null ? o.settle : 1;
    const LT = o.lightTime != null ? o.lightTime : 1.6;
    const cx = (o.center || [800, 450])[0], cy = (o.center || [800, 450])[1];
    const R = (o.size || 800) / 2;
    const period = o.period || 32;
    const spin = o.spin !== false;
    const tilt = o.tilt != null ? o.tilt : 0.18;
    const turn = o.turn != null ? o.turn : -0.5;
    const dot = o.dot || 2.4;
    const cPt = rgb(o.color || '#e8c48a'), cLink = rgb(o.link || '#c9a77a'), cGlow = rgb(o.glow || '#ffd36b');
    const rnd = seeded(o.seed != null ? o.seed : 5);

    const P = normalise(o.points && o.points.length ? o.points : brainShape(o.count || 900, rnd));
    const N = P.length;
    const E = linkUp(P, o.links != null ? o.links : 2);
    const nb = Array.from({ length: N }, () => []);
    E.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); });
    const phase = E.map(() => rnd());

    /* where each point starts: scattered over the whole stage, at a random depth */
    const scat = P.map(() => [40 + rnd() * 1520, 40 + rnd() * 820, rnd() * 2 - 1]);

    /* signals: short walks along the links, spread over one ambient period so the loop is seamless */
    const rate = o.signals != null ? o.signals : 3;
    const walks = [];
    const nSig = Math.round(rate * period);
    for (let s = 0; s < nSig && E.length; s++) {
      let i = (rnd() * N) | 0;
      const path = [i];
      for (let m = 1; m < 8 && nb[i].length; m++) { i = nb[i][(rnd() * nb[i].length) | 0]; path.push(i); }
      walks.push({ at: ((s + rnd() * 0.8) / nSig) * period, path });
    }

    const W = 1600, H = 900, DPR = 2;
    const cv = document.createElement('canvas');
    cv.width = W * DPR;
    cv.height = H * DPR;
    cv.className = 'brain-canvas';
    el.appendChild(cv);
    if (!document.querySelector('style[data-module="brain"]')) {
      const st = document.createElement('style');
      st.dataset.module = 'brain';
      st.textContent = '.brain-canvas { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; pointer-events: none; }';
      document.head.appendChild(st);
    }
    const ctx = cv.getContext('2d');

    const clock = formed ? { form: 1, settle: 1, lit: 1 } : { form: 0, settle: 0, lit: 0 };
    const amb = { t: 0 };
    const sx = new Float32Array(N), sy = new Float32Array(N), sd = new Float32Array(N), sk = new Float32Array(N);
    const xr = new Float32Array(N), glow = new Float32Array(N);
    const D = 6;
    const col = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
    const mix = (a, b, g) => [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * g));

    function draw() {
      const pr = DECK.PRINT;
      const form = pr ? 1 : clock.form, settle = pr ? 1 : clock.settle, lit = pr || !light ? 1 : clock.lit;
      /* continuous: the turn follows the wall clock, so twin brains on neighbouring slides share one pose */
      const t = pr ? 0 : continuous ? (performance.now() / 1000 / period) % 1 : amb.t;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const fIn = Math.min(1, form * 3.5);
      if (fIn <= 0.001) return;

      /* pose: a swirl that unwinds as the points land, then the ambient turn and a slow breath */
      const ang = turn + (spin ? t * TAU : 0) + (1 - form) * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt);
      const breath = 1 + 0.015 * Math.sin(t * TAU * 4);
      const r = R * breath * (D - 1) / D;
      for (let i = 0; i < N; i++) {
        const [x, y, z] = P[i];
        const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
        const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        const k = D / (D - z2);
        const px = cx + x1 * k * r, py = cy - y2 * k * r;
        const s = scat[i];
        sx[i] = s[0] + (px - s[0]) * form;
        sy[i] = s[1] + (py - s[1]) * form;
        sd[i] = 0.45 + 0.55 * ((s[2] + (z2 - s[2]) * form) + 1) / 2;
        sk[i] = k;
        xr[i] = x1;
      }

      /* glow: the light step sends one wave across the form; after it, signals run while the ambient plays */
      glow.fill(0);
      if (light && lit > 0 && lit < 1) {
        const front = -1.4 + 3 * lit;
        for (let i = 0; i < N; i++) glow[i] = Math.exp(-((xr[i] - front) ** 2) / 0.03);
      }
      const sig = light ? lit : settle;
      if (sig > 0) {
        walks.forEach((w) => {
          const tau = (((t * period - w.at) % period) + period) % period;
          if (tau > 2) return;
          w.path.forEach((i, m) => {
            const dt = tau - m * 0.06;
            if (dt >= 0) glow[i] = Math.max(glow[i], sig * Math.exp(-3.2 * dt));
          });
        });
      }

      ctx.globalCompositeOperation = 'lighter';
      const rest = light ? 0.3 : 1;
      const level = fIn * (0.15 + (rest - 0.15) * settle + (1 - rest) * lit);
      ctx.lineWidth = 1.2;
      for (let e = 0; e < E.length; e++) {
        const [a, b] = E[e];
        const g = Math.max(glow[a], glow[b]);
        const pulse = 0.8 + 0.2 * Math.sin((t * 6 + phase[e]) * TAU);
        const al = Math.min(1, (level * 0.55 * pulse + 0.7 * g * fIn) * (sd[a] + sd[b]) / 2);
        if (al < 0.01) continue;
        ctx.strokeStyle = col(g > 0.05 ? mix(cLink, cGlow, Math.min(1, g)) : cLink, al);
        ctx.beginPath();
        ctx.moveTo(sx[a], sy[a]);
        ctx.lineTo(sx[b], sy[b]);
        ctx.stroke();
      }
      for (let i = 0; i < N; i++) {
        const g = glow[i], rad = dot * sk[i];
        ctx.fillStyle = col(g > 0.05 ? mix(cPt, cGlow, Math.min(1, g)) : cPt, Math.min(1, fIn * sd[i] * (0.75 + 0.25 * g)));
        ctx.beginPath();
        ctx.arc(sx[i], sy[i], rad, 0, TAU);
        ctx.fill();
        if (g > 0.08) {
          ctx.fillStyle = col(cGlow, 0.25 * g * fIn);
          ctx.beginPath();
          ctx.arc(sx[i], sy[i], rad * 3, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    draw();

    const min = [];
    if (!formed) {
      for (let k = 0; k < from; k++) min.push('');
      min.push(A + S);
      if (light) min.push(LT);
    }

    return {
      root: cv,
      last: formed ? 0 : light ? from + 1 : from,
      min,
      play(tl, at) {
        if (formed) {
          tl.set(clock, { form: 1, settle: 1, lit: 1, onComplete: draw }, 0);
          return;
        }
        const a = at(from), dA = a.d * A / (A + S);
        tl.fromTo(clock, { form: 0 }, { form: 1, duration: dA, ease: 'power2.inOut', onUpdate: draw }, a.t);
        tl.fromTo(clock, { settle: 0 }, {
          settle: 1, duration: a.d - dA, ease: 'power1.out', immediateRender: false, onUpdate: draw,
        }, a.t + dA);
        if (light) {
          const b = at(from + 1);
          tl.fromTo(clock, { lit: 0 }, {
            lit: 1, duration: b.d, ease: 'power1.inOut', immediateRender: false, onUpdate: draw,
          }, b.t);
        }
      },
      ambient: gsap.timeline({ paused: true, repeat: -1 })
        .fromTo(amb, { t: 0 }, { t: 1, duration: period, ease: 'none', onUpdate: draw }),
    };
  };
})();
