/* protein: a protein structure from PDB text, drawn as a cartoon with three.js. Helices are wide flat ribbons, the
 * rest thin tubes. It turns slowly, can be dragged and thrown, and can fold from a stretched-out chain on a step.
 *
 *   MODULES.protein(el, { pdb: text, color: 'structure', fold: true, size: 0.9, spin: 0.25, from: 0 })
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};

  const CSS = '.protein-wrap { position: absolute; inset: 0; }'
    + ' .protein-wrap canvas, .protein-wrap img { display: block; width: 100%; height: 100%; }'
    + ' .protein-wrap canvas { cursor: grab; touch-action: none; }';
  const PALETTES = {
    structure: ['#ff9f5a', '#9fb4d6'], /* helix, everything else */
    chain: ['#5fa8ff', '#ffb35c', '#7ddc8a', '#f27da5', '#b89cff', '#5fd3d0'],
    confidence: ['#0053d6', '#65cbf3', '#ffdb13', '#ff7d45'], /* above 90, above 70, above 50, the rest */
    rainbow: ['#4b7bff', '#ff5a5a'], /* first residue, last residue */
  };

  /* PDB text -> residues { chain, seq, p: [x, y, z] in angstrom, b, helix }. C-alpha atoms of the first model only. */
  function parse(txt) {
    const res = [], hel = [], seen = new Set();
    for (const l of String(txt).split(/\r?\n/)) {
      const rec = l.slice(0, 6);
      if (rec === 'ENDMDL') break;
      if (rec === 'HELIX ') hel.push([l[19], +l.slice(21, 25), +l.slice(33, 37)]);
      if (rec !== 'ATOM  ' || l.slice(12, 16) !== ' CA ') continue;
      const key = l.slice(21, 27);
      if (seen.has(key)) continue; /* a second alternate location */
      seen.add(key);
      const p = [+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)];
      res.push({ chain: l[21], seq: +l.slice(22, 26), p, b: +l.slice(60, 66) || 0, helix: 0 });
    }
    if (hel.length) {
      res.forEach((r) => { r.helix = hel.some((h) => h[0] === r.chain && r.seq >= h[1] && r.seq <= h[2]) ? 1 : 0; });
    }
    return { res, hasHelix: hel.length > 0 };
  }

  /* Runs of residues joined by a bond: a new run at each chain change or gap. */
  function segments(res) {
    const segs = [];
    res.forEach((r, i) => {
      const q = res[i - 1];
      if (!q || q.chain !== r.chain || dist(q.p, r.p) > 4.3) segs.push([]);
      segs[segs.length - 1].push(i);
    });
    return segs.filter((s) => s.length > 1);
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }

  /* Helices from the C-alpha trace alone: i to i+3 and i to i+4 spacings of a helix, kept in runs of 5 or more. */
  function findHelices(res, seg) {
    const d = (x, y) => dist(res[seg[x]].p, res[seg[y]].p), n = seg.length, h = new Array(n).fill(0);
    for (let i = 0; i + 4 < n; i++) {
      const d3 = d(i, i + 3), d4 = d(i, i + 4);
      if (d3 > 4.4 && d3 < 5.9 && d4 > 5.4 && d4 < 7.0) for (let q = i; q <= i + 4; q++) h[q] = 1;
    }
    for (let i = 0; i < n;) {
      if (!h[i]) { i++; continue; }
      let e = i;
      while (e < n && h[e]) e++;
      if (e - i < 5) for (let q = i; q < e; q++) h[q] = 0;
      i = e;
    }
    seg.forEach((ri, q) => { res[ri].helix = h[q]; });
  }

  /* With no pdb given: a drawn three-helix bundle (a schematic, not a real structure). */
  function bundle() {
    const res = [], axes = [[-5, -3], [5, -3], [0, 5.5]], H = 18, L = 5;
    const at = (k, a, dir) => [a[0] + 2.3 * Math.cos(k * 1.745 * dir), dir * (k - (H - 1) / 2) * 1.5,
      a[1] + 2.3 * Math.sin(k * 1.745 * dir)];
    for (let h = 0; h < 3; h++) {
      const dir = h % 2 ? -1 : 1;
      for (let k = 0; k < H; k++) res.push({ chain: 'A', p: at(k, axes[h], dir), b: 90, helix: 1 });
      if (h === 2) break;
      const a = res[res.length - 1].p, b = at(0, axes[h + 1], -dir);
      for (let k = 1; k <= L; k++) {
        const t = k / (L + 1), s = Math.sin(t * Math.PI);
        res.push({ chain: 'A', p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + dir * 4 * s,
          a[2] + (b[2] - a[2]) * t + 3 * s], b: 60, helix: 0 });
      }
    }
    return res;
  }

  MODULES.protein = function (el, o = {}) {
    if (!window.THREE) throw new Error('protein: load three.js before the module');
    const T = window.THREE, from = o.from || 0, fold = o.fold !== false, size = o.size || 0.9;
    const spin = o.spin === undefined ? 0.25 : o.spin, mode = o.color || 'structure';
    const pal = (o.palette || PALETTES[mode] || PALETTES.structure).map((c) => new T.Color(c));
    if (!document.querySelector('style[data-module="protein"]')) {
      const st = document.createElement('style');
      st.dataset.module = 'protein';
      st.textContent = CSS;
      document.head.appendChild(st);
    }

    /* ---- data ---- */
    let res = [];
    if (o.pdb) {
      const P = parse(o.pdb);
      res = P.res;
      if (res.length >= 4 && !P.hasHelix) segments(res).forEach((s) => findHelices(res, s));
    }
    if (res.length < 4) res = bundle();
    const segs = segments(res), N = res.length;
    const c = [0, 1, 2].map((a) => res.reduce((s, r) => s + r.p[a], 0) / N);
    const folded = res.map((r) => new T.Vector3(r.p[0] - c[0], r.p[1] - c[1], r.p[2] - c[2]));
    const rmax = Math.max(...folded.map((v) => v.length()));
    const chains = [...new Set(res.map((r) => r.chain))];
    const colors = res.map((r, i) => {
      if (mode === 'chain') return pal[chains.indexOf(r.chain) % pal.length];
      if (mode === 'confidence') return pal[r.b > 90 ? 0 : r.b > 70 ? 1 : r.b > 50 ? 2 : 3] || pal[pal.length - 1];
      if (mode === 'rainbow') return pal[0].clone().lerpHSL(pal[1], i / (N - 1));
      return pal[r.helix ? 0 : 1];
    });

    /* ---- three.js scene ---- */
    const wrap = document.createElement('div');
    wrap.className = 'protein-wrap';
    el.appendChild(wrap);
    const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    R.setClearColor(0, 0);
    wrap.appendChild(R.domElement);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 16 / 9, 0.1, 100), D = 10;
    cam.position.set(0, 0, D);
    const sun = new T.DirectionalLight(0xffffff, 2.2);
    sun.position.set(2, 3, 4);
    scene.add(new T.AmbientLight(0xffffff, 0.7), new T.HemisphereLight(0xdfe9ff, 0x223355, 1.0), sun);
    const group = new T.Group(), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.05 });
    scene.add(group);

    /* One tube per bonded run: SPR samples per residue, M vertices round each sample. */
    const SPR = 6, M = 12;
    const parts = segs.map((seg) => {
      const NS = (seg.length - 1) * SPR + 1, g = new T.BufferGeometry(), ix = [];
      for (let s = 0; s < NS - 1; s++) {
        for (let j = 0; j < M; j++) {
          const a = s * M + j, b = s * M + (j + 1) % M;
          ix.push(a, a + M, b, b, a + M, b + M);
        }
      }
      g.setIndex(ix);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(NS * M * 3), 3));
      g.setAttribute('color', new T.BufferAttribute(new Float32Array(NS * M * 3), 3));
      group.add(new T.Mesh(g, mat));
      return { seg, NS, g, pts: seg.map(() => new T.Vector3()) };
    });

    /* ---- layout: fit the folded structure, and size the stretched chain to the box ---- */
    const stretched = res.map(() => new T.Vector3());
    let W = 0, H = 0;
    function layout() {
      const w = wrap.clientWidth || 1600, h = wrap.clientHeight || 900;
      if (w === W && h === H) return false;
      W = w; H = h;
      R.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      const hh = Math.tan(T.MathUtils.degToRad(15)) * D, hw = hh * cam.aspect, m = size * Math.min(hw, hh);
      const k = (m * D / (D + 0.4 * m)) / rmax;
      group.scale.setScalar(k);
      const half = (0.8 * size * hw) / k;
      stretched.forEach((v, i) => v.set((i / (N - 1) - 0.5) * 2 * half, 1.5 * Math.sin(i * 0.45), 0));
      return true;
    }

    /* ---- the picture for a fold amount f (0 stretched, 1 folded) ---- */
    const clock = { f: fold ? 0 : 1 }, rot = { x: 0.3, y: DECK.PRINT ? 0.6 : 0 };
    const tA = new T.Vector3(), nA = new T.Vector3(), wA = new T.Vector3(), tmp = new T.Vector3(), P = new T.Vector3();
    function build() {
      const f = DECK.PRINT ? 1 : clock.f;
      const done = res.map((r, i) => {
        const lt = Math.max(0, Math.min(1, f * 1.6 - (i / N) * 0.6));
        return 1 - Math.pow(1 - lt, 3);
      });
      parts.forEach(({ seg, NS, g, pts }) => {
        const n = seg.length, pos = g.attributes.position.array, col = g.attributes.color.array;
        seg.forEach((ri, q) => pts[q].copy(stretched[ri]).lerp(folded[ri], done[ri]));
        /* Width direction per residue: across the chain, away from the local bend, kept from flipping. */
        const Wd = [];
        let prev = null;
        for (let q = 0; q < n; q++) {
          const a = pts[Math.max(0, q - 1)], b = pts[q], cc = pts[Math.min(n - 1, q + 1)];
          tA.subVectors(cc, a).normalize();
          nA.copy(b).multiplyScalar(2).sub(a).sub(cc);
          let w = new T.Vector3().crossVectors(tA, nA);
          if (w.lengthSq() < 1e-8) w = prev ? prev.clone() : new T.Vector3(0, 1, 0);
          w.normalize();
          if (prev && w.dot(prev) < 0) w.negate();
          Wd.push(w);
          prev = w;
        }
        const curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
        for (let s = 0; s < NS; s++) {
          const u = s / (NS - 1), rq = u * (n - 1), q0 = Math.min(n - 2, Math.floor(rq)), fr = rq - q0;
          curve.getPoint(u, P);
          curve.getTangent(u, tA);
          wA.copy(Wd[q0]).lerp(Wd[q0 + 1], fr);
          wA.sub(tmp.copy(tA).multiplyScalar(wA.dot(tA))).normalize();
          nA.crossVectors(tA, wA).normalize();
          const r0 = res[seg[q0]], r1 = res[seg[q0 + 1]];
          const hx = r0.helix * done[seg[q0]] * (1 - fr) + r1.helix * done[seg[q0 + 1]] * fr;
          const a = 0.5 + 1.2 * hx, bb = 0.5 - 0.2 * hx, cl = colors[seg[Math.round(rq)]];
          for (let j = 0; j < M; j++) {
            const th = (j / M) * Math.PI * 2, cs = Math.cos(th) * a, sn = Math.sin(th) * bb, v = (s * M + j) * 3;
            pos[v] = P.x + wA.x * cs + nA.x * sn;
            pos[v + 1] = P.y + wA.y * cs + nA.y * sn;
            pos[v + 2] = P.z + wA.z * cs + nA.z * sn;
            col[v] = cl.r; col[v + 1] = cl.g; col[v + 2] = cl.b;
          }
        }
        g.attributes.position.needsUpdate = true;
        g.attributes.color.needsUpdate = true;
        g.computeVertexNormals();
        g.computeBoundingSphere();
      });
    }

    /* In print the canvas hides behind one finished still. */
    let still = null;
    if (DECK.PRINT) {
      still = document.createElement('img');
      still.alt = '';
      R.domElement.style.display = 'none';
      wrap.appendChild(still);
    }
    function paint() {
      group.rotation.set(rot.x, rot.y, 0);
      R.render(scene, cam);
      if (still) still.src = R.domElement.toDataURL('image/png');
    }
    function draw() { layout(); build(); paint(); }
    function turn() { if (layout()) build(); paint(); }
    draw();
    if (DECK.PRINT) {
      const prevPrint = DECK.onPrint;
      DECK.onPrint = () => { if (prevPrint) prevPrint(); draw(); };
    }

    /* ---- drag to turn; a throw slows down, then the idle spin carries on ---- */
    let held = false;
    DECK.drag(R.domElement, {
      inertia: true,
      friction: 3,
      onStart: () => { held = true; },
      onMove: (dx, dy) => {
        rot.y += dx * 0.008;
        rot.x = Math.max(-1.4, Math.min(1.4, rot.x + dy * 0.008));
        turn();
      },
      onEnd: () => { held = false; },
    });

    const tick = { t: 0 };
    let lastT = 0;
    const ambient = spin ? gsap.timeline({ paused: true, repeat: -1 }) : null;
    if (ambient) {
      ambient.to(tick, {
        t: 10, duration: 10, ease: 'none',
        onUpdate: () => {
          const dt = (tick.t - lastT + 10) % 10;
          lastT = tick.t;
          if (!held && dt < 0.1) rot.y += spin * dt;
          turn();
        },
      });
    }

    const min = [];
    for (let i = 0; i <= from; i++) min[i] = '';
    min[from] = 0.8;
    if (fold) min[from + 1] = 3.2;
    return {
      root: R.domElement,
      last: from + (fold ? 1 : 0),
      min,
      play(tl, at) {
        const a = at(from);
        tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: a.d, ease: 'power1.out' }, a.t);
        if (!fold) return;
        const b = at(from + 1);
        tl.fromTo(clock, { f: 0 }, { f: 1, duration: b.d, ease: 'none', immediateRender: false, onUpdate: draw }, b.t);
      },
      ambient,
    };
  };
})();
