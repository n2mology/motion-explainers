/* Wireframe terrain: a glowing hidden-line landscape on a <canvas>, drawn with plain Canvas 2D.
 * Rows are painted far to near, each quad filled with the navy "night" before its lines are stroked,
 * so nearer hills hide the lines behind them. One state object S drives everything, so GSAP can tween it.
 *   const w = Wire.mount(canvas, { fly: 0.6 });  w.S.amp = 1;   (Wire.loop() redraws visible canvases each frame)
 */
(function () {
  'use strict';
  const NX = 54, NZ = 42, X0 = -7, X1 = 7, Z0 = 2.2, Z1 = 26, F = 720, HORIZON = 330, CAM_Y = 2.3;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Rolling hills plus one tall peak (the "answer"), scaled by S.amp so the land can rise from flat.
  function height(S, x, z) {
    const zz = z + S.scroll;
    let h = 0.34 * Math.sin(x * 0.9 + zz * 0.55) + 0.22 * Math.sin(x * 2.1 - zz * 1.3 + 1.7) + 0.16 * Math.sin(x * 3.7 + zz * 0.8 + 0.4);
    h = h * 0.8 + 0.35;
    const dx = x - S.peakX, dz = z - S.peakZ;
    h += S.peak * 1.9 * Math.exp(-(dx * dx + dz * dz) / 2.2);
    return Math.max(0, h) * S.amp;
  }

  function mount(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const S = { amp: 1, scroll: 0, fly: opts.fly ?? 0, sway: opts.sway ?? 0.25, peak: opts.peak ?? 0.6, peakX: opts.peakX ?? 1.6, peakZ: opts.peakZ ?? 9,
      scan: 1, probes: [], glow: 0, t: 0, __wire: true };
    let camX = 0;
    const P = (x, y, z) => [800 + (x - camX) * F / z, HORIZON + (CAM_Y - y) * F / z];

    function sky() {
      const g = ctx.createLinearGradient(0, 0, 0, 900);
      g.addColorStop(0, '#02051a'); g.addColorStop(0.33, '#081440'); g.addColorStop(0.37, '#0f2160'); g.addColorStop(1, '#02051a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1600, 900);
      for (let i = 0; i < 90; i++) { // fixed stars
        const x = (i * 977) % 1600, y = (i * 613) % 300, a = 0.25 + ((i * 37) % 50) / 100;
        ctx.fillStyle = `rgba(190,240,255,${a * (0.75 + 0.25 * Math.sin(S.t * 1.3 + i))})`; ctx.fillRect(x, y, 2, 2);
      }
    }

    function draw(t) {
      S.t = t;
      S.scroll = S.fly * t;
      camX = Math.sin(t * 0.12) * S.sway;
      sky();
      const xs = [], zs = [];
      for (let i = 0; i <= NX; i++) xs.push(mix(X0, X1, i / NX));
      for (let j = 0; j <= NZ; j++) zs.push(mix(Z1, Z0, j / NZ)); // far first
      const band = Z0 + ((t * 2.2) % (Z1 - Z0)) * S.scan;          // a bright scan band sweeps toward the viewer
      let prev = xs.map((x) => P(x, height(S, x, zs[0]), zs[0])), prevH = xs.map((x) => height(S, x, zs[0]));
      ctx.lineJoin = 'round';
      for (let j = 1; j <= NZ; j++) {
        const z = zs[j], fog = clamp((z - Z0) / (Z1 - Z0), 0, 1);
        const hs = xs.map((x) => height(S, x, z)), row = xs.map((x, i) => P(x, hs[i], z));
        const lit = Math.exp(-((z - band) ** 2) / 1.2) * (S.scan > 0 ? 1 : 0);
        ctx.fillStyle = `rgb(${mix(5, 14, fog) | 0},${mix(10, 30, fog) | 0},${mix(34, 88, fog) | 0})`;
        ctx.beginPath();
        for (let i = 0; i < NX; i++) { ctx.moveTo(...prev[i]); ctx.lineTo(...prev[i + 1]); ctx.lineTo(...row[i + 1]); ctx.lineTo(...row[i]); ctx.closePath(); }
        ctx.fill();
        const ridge = clamp(hs.reduce((a, b) => a + b, 0) / hs.length / 1.4, 0, 1);
        const r = mix(40, 210, ridge) + lit * 45, g = mix(200, 250, ridge) + lit * 5, alpha = (1 - fog * 0.75) * (0.75 + 0.25 * lit);
        ctx.strokeStyle = `rgba(${r | 0},${g | 0},255,${alpha})`; ctx.lineWidth = mix(1.8, 0.8, fog) + lit;
        ctx.beginPath();
        for (let i = 0; i < NX; i++) { ctx.moveTo(...row[i]); ctx.lineTo(...row[i + 1]); ctx.moveTo(...row[i]); ctx.lineTo(...prev[i]); }
        ctx.moveTo(...row[NX]); ctx.lineTo(...prev[NX]);
        ctx.stroke();
        prev = row; prevH = hs;
      }
      // Probes: stems with a dot on top (amber = tried by hand, green = suggested by a model).
      for (const p of S.probes) {
        if (p.a <= 0.01) continue;
        const h = height(S, p.x, p.z), [x0, y0] = P(p.x, h, p.z), [x1, y1] = P(p.x, h + 0.55 * p.a, p.z), s = F / p.z;
        ctx.strokeStyle = p.c; ctx.globalAlpha = p.a; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x1, y1, Math.max(3, s * 0.045) * (1 + 0.15 * Math.sin(t * 4 + p.x * 3)), 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (S.glow > 0.01) { // a warm glow on the summit when the answer is found
        const [gx, gy] = P(S.peakX, height(S, S.peakX, S.peakZ), S.peakZ), r = 90 + 12 * Math.sin(t * 2.4);
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
        g.addColorStop(0, `rgba(255,211,107,${0.75 * S.glow})`); g.addColorStop(1, 'rgba(255,211,107,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.fill();
      }
    }
    return { S, draw, canvas, peakPoint: () => P(S.peakX, height(S, S.peakX, S.peakZ), S.peakZ) };
  }

  // One animation loop for the deck: redraws only the canvases on the visible slide (all of them when printing).
  const ALL = [];
  const T0 = performance.now();
  function loop() {
    const cur = window.DECK ? DECK.current() : null;
    const t = (performance.now() - T0) / 1000;
    for (const w of ALL) if (cur && cur.contains(w.canvas)) w.draw(t);
    requestAnimationFrame(loop);
  }
  function drawAll(t = 6) { ALL.forEach((w) => w.draw(t)); }
  function add(canvas, opts) { canvas.width = 1600; canvas.height = 900; const w = mount(canvas, opts); ALL.push(w); return w; }
  window.Wire = { add, loop, drawAll, height };
})();
