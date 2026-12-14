/* node-field: a background of points joined by faint links, drifting slowly in an ambient loop.
 * Node positions come from a seeded random generator and the ambient's clock, so the same options and the
 * same clock always draw the same picture (a still or a print shows the clock at 0). */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  const TAU = Math.PI * 2;

  function injectCss() {
    if (document.querySelector('style[data-module="node-field"]')) return;
    const st = document.createElement('style');
    st.dataset.module = 'node-field';
    st.textContent = 'canvas.node-field { position: absolute; left: 0; top: 0; z-index: 0; pointer-events: none; }';
    document.head.appendChild(st);
  }

  /* hex colour -> 'r,g,b' for rgba() */
  const rgb = (hex) => {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
  };

  MODULES['node-field'] = function (el, o = {}) {
    const from = o.from || 0;
    const W = o.width || 1600, H = o.height || 900;
    const density = o.density === undefined ? 0.8 : o.density;
    const linkDist = o.linkDistance || 150;
    const linkAlpha = o.linkAlpha === undefined ? 0.35 : o.linkAlpha;
    const drift = o.drift === undefined ? 28 : o.drift;
    const speed = o.speed || 1;
    const radius = o.nodeRadius || 3.5;
    const fadeIn = o.fadeIn !== false;
    const colNode = rgb(o.color || '#8b98b0');
    const colAccent = rgb(o.accent || '#ffd36b');
    const accentShare = o.accentShare === undefined ? 0.1 : o.accentShare;
    const period = 40;
    const glow = o.glow || o.accent || '#ffd36b';
    const colGlow = rgb(glow);

    /* seeded random (Park-Miller): never Math.random, so every draw is reproducible */
    let seed = ((o.seed || 1) * 16807) % 2147483647 || 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    /* nodes on a jittered grid, so the field covers the stage evenly */
    const count = Math.max(2, Math.round(density * W * H / 10000));
    const cols = Math.max(1, Math.round(Math.sqrt(count * W / H))), rows = Math.max(1, Math.ceil(count / cols));
    const cw = W / cols, ch = H / rows, N = [];
    for (let i = 0; i < count; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      N.push({
        bx: (c + 0.15 + rnd() * 0.7) * cw,
        by: (r + 0.15 + rnd() * 0.7) * ch,
        /* whole numbers of turns per loop, so the loop has no seam */
        fx: TAU * (1 + Math.floor(rnd() * 2)) / period,
        fy: TAU * (1 + Math.floor(rnd() * 2)) / period,
        px: rnd() * TAU, py: rnd() * TAU,
        amp: drift * (0.5 + rnd() * 0.5),
        accent: rnd() < accentShare,
        x: 0, y: 0,
        g0: 0, gt: 0,
      });
    }

    /* each node's three nearest neighbours (by home position): the paths a strike runs along */
    const nbr = N.map((a, i) => N
      .map((b, j) => [Math.hypot(a.bx - b.bx, a.by - b.by), j])
      .filter((p) => p[1] !== i)
      .sort((p, q) => p[0] - q[0])
      .slice(0, 3)
      .map((p) => p[1]));
    N.forEach((n, i) => nbr[i].forEach((j) => { if (!nbr[j].includes(i)) nbr[j].push(i); }));
    let seed2 = ((o.seed || 1) * 48271) % 2147483647 || 1;
    const rnd2 = () => (seed2 = (seed2 * 48271) % 2147483647) / 2147483647;

    injectCss();
    const cv = document.createElement('canvas');
    cv.className = 'node-field';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    el.insertBefore(cv, el.firstChild);
    const ctx = cv.getContext('2d');

    const S = { a: fadeIn ? 0 : 1, t: 0 };
    /* fx: what a scene tweens on its own timeline. light 0..1 lights every node; burst 0..1 throws the field outward */
    const fx = { light: 0, burst: 0 };
    let bolts = [];
    /* seconds since clock time t0, across the loop's wrap */
    const age = (t0) => ((S.t - t0) % period + period) % period;
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const alpha = S.a * (1 - fx.burst);
      if (alpha <= 0) return;
      const t = S.t, k = 1 + fx.burst * 1.6;
      N.forEach((n) => {
        const x = n.bx + Math.sin(n.fx * t + n.px) * n.amp;
        const y = n.by + Math.cos(n.fy * t + n.py) * n.amp;
        n.x = W / 2 + (x - W / 2) * k;
        n.y = H / 2 + (y - H / 2) * k;
        let g = n.g0 ? n.g0 * Math.pow(0.046, age(n.gt)) : 0;
        if (g < 0.01) {
          g = 0;
          n.g0 = 0;
        }
        n.g = Math.max(g, fx.light);
      });
      ctx.globalAlpha = alpha;
      for (let i = 0; i < N.length; i++) {
        for (let j = i + 1; j < N.length; j++) {
          const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y) / k;
          if (d >= linkDist) continue;
          const g = Math.max(N[i].g, N[j].g);
          const accent = N[i].accent && N[j].accent;
          const a = linkAlpha * (1 - d / linkDist);
          ctx.lineWidth = 1.5 + 2 * g;
          ctx.strokeStyle = g > 0.05
            ? `rgba(${colGlow},${Math.max(a, 0.12 + 0.6 * g).toFixed(3)})`
            : `rgba(${accent ? colAccent : colNode},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(N[i].x, N[i].y);
          ctx.lineTo(N[j].x, N[j].y);
          ctx.stroke();
        }
      }
      N.forEach((n) => {
        const g = n.g;
        let r = n.accent ? radius * (1.4 + 0.3 * Math.sin(n.fx * 3 * t + n.px)) : radius;
        r += 6 * g;
        if (g > 0.05) {
          ctx.fillStyle = `rgba(${colGlow},${Math.min(1, 0.3 + 0.7 * g).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(${n.accent ? colAccent : colNode},${n.accent ? 0.95 : 0.7})`;
        }
        if (g > 0.3) {
          ctx.shadowColor = glow;
          ctx.shadowBlur = 24 * g;
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      bolts = bolts.filter((b) => age(b.t0) < 1 / 2.2);
      bolts.forEach((b) => {
        const life = 1 - age(b.t0) * 2.2;
        ctx.strokeStyle = `rgba(${colGlow},${life.toFixed(3)})`;
        ctx.lineWidth = 4 * life + 1;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 30 * life;
        ctx.beginPath();
        b.path.forEach((j, i) => {
          if (i) ctx.lineTo(N[j].x, N[j].y);
          else ctx.moveTo(N[j].x, N[j].y);
        });
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    }

    /* a strike lights node i and runs along `len` links from it, then fades over the next second or two.
     * Call it from a scene's ambient (it reads the ambient's clock); the build never needs it. */
    function strike(i, len = 0) {
      const lit = (j, v) => {
        const n = N[j];
        const now = n.g0 ? n.g0 * Math.pow(0.046, age(n.gt)) : 0;
        n.g0 = Math.max(now, v);
        n.gt = S.t;
      };
      i = ((i % N.length) + N.length) % N.length;
      if (!len) {
        lit(i, 1);
        nbr[i].forEach((j) => lit(j, 0.5));
        return;
      }
      const path = [i];
      for (let s = 0; s < len; s++) {
        const c = nbr[path[path.length - 1]].filter((j) => !path.includes(j));
        if (!c.length) break;
        path.push(c[Math.floor(rnd2() * c.length)]);
      }
      path.forEach((j, s) => lit(j, 1 - s * 0.06));
      bolts.push({ path, t0: S.t });
    }
    draw();

    const min = [];
    for (let i = 0; i < from; i++) min.push('');
    min.push(fadeIn ? 1.2 : '');

    /* one loop of the clock is `period` seconds of drift; speed shortens or lengthens the loop */
    const ambient = gsap.timeline({ paused: true, repeat: -1 });
    ambient.fromTo(S, { t: 0 }, { t: period, duration: period / speed, ease: 'none', immediateRender: false, onUpdate: draw });

    return {
      root: cv,
      last: from,
      min,
      play(tl, at) {
        if (!fadeIn) return;
        const w = at(from);
        tl.fromTo(S, { a: 0 }, { a: 1, duration: Math.min(1.2, w.d), ease: 'power1.out', onUpdate: draw }, w.t);
      },
      ambient,
      fx,
      draw,
      strike,
      count: N.length,
    };
  };
})();
