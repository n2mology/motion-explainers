/* organic/swallowtail.js: zebra swallowtail, Protographium marcellus, summer form (load after module.js, look.js and
 * milkweed.js).
 *
 *   { type: 'swallowtail', id, on: '<milkweed id>', heading: 0, seed }
 *
 * Rides a host that offers perch(r, a) (the milkweed's top umbel does) and takes nectar on its crown, moving from
 * flower to flower. Built in millimetres in its own group. Keys are those of the showcase's SOURCES.md.
 * Shape and pattern are read from one specimen, MZLU-00107166 (Biological Museum, Lund University, CC0; Florida,
 * August 2001, a summer adult; seen from below) against its ruler: forewing about 42 mm from base to apex, body about
 * 22 mm, tail about 25 mm past the hindwing margin, antennae reddish brown and clubbed (CBP agrees on the colour).
 * Both sides carry black bands on a pale greenish-white ground (WP-Z, BAMONA); only the underside has the red stripe
 * down the middle of the hindwing (UF, WP-Z, FLMUS). The number and layout of the bands are this one specimen's.
 * Two blue spots at the hindwing's inner corner with red by the body (WP-Z, ALAB); the specimen shows two red spots
 * below. The tail black, edged and tipped white (ALAB, FLMUS). Body pale below with dark side stripes (specimen),
 * black above (inferred). Proboscis short (UF, ALAB, MDC-Z); its length is not sourced. Veins are a schematic; wing
 * scales and the body's hair are not modelled.
 * Motion, at family level: at a flower, swallowtails keep beating the forewings while the hindwings stay open and
 * still (GROD, Parides and Papilio; TPWD). The wingbeat of 9 Hz is inferred from other papilionids (8-15 Hz), not
 * measured for this species.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;
  const MM = 0.001;

  /* Wing outlines in mm, read from the specimen against its ruler: x outward from the wing base, y toward the tail end
   * of the body. The hindwing margin is scalloped between the veins. */
  const FORE = [[0, 0], [5, -2], [15, -3.2], [28, -2.8], [38, -1.2], [43, 0.6], [41, 4.5], [37, 9], [31.5, 13.5],
    [26, 16.8], [22, 17.6], [15, 14], [8, 8.5], [3, 3.5]];
  const scallop = (pts, d) => pts.flatMap((p, i) => {
    if (i === pts.length - 1) return [p];
    const q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    return [p, [(p[0] + q[0]) / 2 + dy / L * d, (p[1] + q[1]) / 2 - dx / L * d]];
  });
  const HIND_OUTER = scallop([[25, 13], [26.2, 18.5], [25.2, 24], [23.2, 29], [21, 32.6], [19.5, 34.5]], -0.7);
  const HIND_TORNUS = scallop([[16.5, 37.5], [13, 36.6], [10, 35.2], [7, 33.2], [4.5, 31]], -0.6);
  const HIND = [[0, 0], [6, -1.5], [14, 0.5], [21, 6]].concat(HIND_OUTER,
    [[28, 43.5], [35.5, 52.2], [37, 54.5], [35.6, 55.4], [33.6, 53.6], [25.5, 45.5]], HIND_TORNUS,
    [[3.4, 29.5], [2.4, 22], [1.4, 12], [0.4, 5]]);

  const INK = '#1d1915', RED = '#c4341f', BLUE = '#4d6fae';
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  /* The point a fraction f of the way along a polyline. */
  const along = (pts, f) => {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const s = Math.min(1, Math.max(0, f)) * L[L.length - 1];
    let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  /* Forewing: from the base, black and pale bands from the costa to the inner margin, a short narrow pale band in the
   * middle, then a wide black outer part holding one long pale band along the margin (specimen). */
  function paintFore(g, under) {
    const costa = FORE.slice(0, 6), inner = [[0, 0], [3, 3.5], [8, 8.5], [15, 14], [22, 17.6]];
    const h = (f) => Math.min(1, Math.max(0, f * 1.15 - 0.05));
    const band = (f0, f1, d1 = 1.2) => {
      const a0 = along(costa, f0), a1 = along(costa, f1), b0 = along(inner, h(f0)), b1 = along(inner, h(f1));
      poly(g, [lerp2(a0, b0, -0.2), lerp2(a1, b1, -0.2), lerp2(a1, b1, d1), lerp2(a0, b0, d1)]);
      g.fill();
    };
    g.fillStyle = INK; g.fillRect(-5, -5, 60, 30);
    g.fillStyle = under ? '#ebe8d3' : '#e2e8d2';
    [[0.06, 0.12], [0.19, 0.27], [0.35, 0.42]].forEach(([a, b]) => band(a, b));
    band(0.48, 0.545, 0.62);
    const margin = FORE.slice(5, 11), at = (k) => margin.map(([x, y]) => [x * k, y * k + 0.4 * (1 - k)]);
    poly(g, at(0.79).concat(at(0.86).reverse())); g.fill();
    veins(g, [6, 1.5], [0.56, 0.66, 0.76, 0.88].map((f) => along(costa, f)).concat(
      [0.12, 0.3, 0.48, 0.66, 0.84].map((f) => along(margin, f))), under);
  }

  /* Hindwing: black bands along the body's line on the pale ground; on the underside only, a scarlet stripe edged in
   * black runs out from the base about two thirds of the way; red and two blue spots at the inner corner; a black tail
   * edged and tipped white (specimen, UF, WP-Z, ALAB). */
  function paintHind(g, under) {
    const strip = (x0, x1, y0, y1, s = 0.05) => {
      poly(g, [[x0 + s * y0, y0], [x1 + s * y0, y0], [x1 + s * y1, y1], [x0 + s * y1, y1]]); g.fill();
    };
    g.fillStyle = under ? '#ebe8d3' : '#e2e8d2'; g.fillRect(-5, -5, 50, 70);
    g.fillStyle = INK;
    strip(1.5, 3.1, -2, 31);
    if (under) {
      strip(6.7, 7.8, -2, 31); strip(10.5, 11.6, -2, 31); strip(6.7, 11.6, 21.5, 31);
      g.fillStyle = RED; strip(7.8, 10.5, 1.5, 21.5); g.fillStyle = INK;
    } else strip(6.9, 11.2, -2, 31);
    strip(15.8, 18.4, -3, 40, 0.12);
    strip(21, 60, -3, 60, 0.12);
    strip(0, 30, 29.2, 60, 0);
    poly(g, [[19.5, 34.5], [28, 43.5], [35.5, 52.2], [37, 54.5], [35.6, 55.4], [33.6, 53.6], [25.5, 45.5], [16.5, 37.5]]); g.fill();
    /* A pale line inside the scalloped margin, and the tail's white edges and tip. */
    g.strokeStyle = under ? '#d9d3b8' : '#cfd6c0'; g.lineWidth = 0.45;
    g.beginPath(); HIND_OUTER.forEach(([x, y], i) => { const p = [x - 1.8, y - 0.3]; i ? g.lineTo(...p) : g.moveTo(...p); }); g.stroke();
    g.strokeStyle = '#f2efe2'; g.lineWidth = 1.0;
    poly(g, [[19.5, 34.5], [28, 43.5], [35.5, 52.2]]); g.stroke();
    g.beginPath(); g.moveTo(33.6, 53.6); g.lineTo(25.5, 45.5); g.lineTo(16.5, 37.5); g.stroke();
    g.fillStyle = '#f2efe2'; g.beginPath(); g.ellipse(36.3, 54.6, 1.6, 1.3, 0.8, 0, 6.3); g.fill();
    const spot = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0.35, 0, 6.3); g.fill(); };
    if (under) { spot(4.4, 27.4, 2.0, 1.25, RED); spot(9.2, 29.4, 2.0, 1.25, RED); } else spot(4.4, 27.6, 1.8, 1.1, RED);
    [[6.4, 32.6], [11.3, 34.5]].forEach(([x, y]) => { spot(x, y, 2.0, 1.1, BLUE); spot(x - 0.3, y - 0.8, 1.9, 0.9, INK); });
    veins(g, [4, 4], [[21, 6], [25, 13], [26, 20], [24.5, 26], [22, 31], [19.5, 34.5], [13, 36.6], [8, 34]], under);
  }

  /* Veins as a schematic: thin dark lines out from near the base to the margin. */
  function veins(g, hub, ends, under) {
    g.strokeStyle = under ? 'rgba(40,34,28,0.5)' : 'rgba(30,26,22,0.6)'; g.lineWidth = 0.18;
    /* Each starts a third of the way out, so they don't meet in one fan at the base. */
    ends.forEach((e) => {
      const a = lerp2(hub, e, 0.3), m = lerp2(hub, e, 0.62);
      g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(m[0], m[1] - 0.6, ...e); g.stroke();
    });
  }

  O.subjects.swallowtail = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, seed = rnd(), tier = (ctx.look && ctx.look.tier) || 'mid';
    const group = new TH.Group(), body = new TH.Group();
    group.add(body);
    body.scale.setScalar(MM);
    const part = (geo, mat) => { const m = new TH.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
    const place = (geo, p, s = [1, 1, 1], r = [0, 0, 0]) => geo.applyMatrix4(new TH.Matrix4().compose(new TH.Vector3(...p),
      new TH.Quaternion().setFromEuler(new TH.Euler(...r)), new TH.Vector3(...s)));

    /* ---- wings: one outline each, a pattern drawn in code on a canvas, an upper and an under face ---- */
    const pxmm = tier === 'low' ? 10 : 20;
    const wingSet = (outline, paint) => {
      const shape = new TH.Shape(), pts = outline.concat([outline[0]]);
      shape.moveTo(...pts[0]);
      shape.splineThru(pts.slice(1).map(([x, y]) => new TH.Vector2(x, y)));
      const edge = shape.getPoints(4).map((v) => [v.x, v.y]);
      const xs = edge.map((p) => p[0]), ys = edge.map((p) => p[1]);
      const x0 = Math.min(...xs) - 1, y0 = Math.min(...ys) - 1, w = Math.max(...xs) + 1 - x0, h = Math.max(...ys) + 1 - y0;
      const tex = (under) => {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(w * pxmm); cv.height = Math.ceil(h * pxmm);
        const g = cv.getContext('2d');
        g.setTransform(pxmm, 0, 0, pxmm, -x0 * pxmm, -y0 * pxmm);
        poly(g, edge); g.clip();
        paint(g, under);
        const t = new TH.CanvasTexture(cv);
        t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 8;
        return t;
      };
      /* Pale scales let the low sun through, black ones hardly at all. */
      const mat = (map, back) => {
        /* Scales are dull: a low specular, so the sky's reflection doesn't turn the black bands navy. */
        /* The under face is lit mostly by sun through the wing, and the low sun is warm: a cool light colour there
         * keeps the pale scales the greenish white the sources name, where the warm one read cream. */
        const m = O.material('matte', { color: 0xffffff, map, roughness: 0.85, specularIntensity: 0.3,
          trans: back ? { color: 0xd4eaf4, scale: 0.8, power: 2.5, distort: 0.3, ambient: 0.08 }
            : { color: 0xfff0d2, scale: 0.9, power: 2.5, distort: 0.3, ambient: 0.08 },
          hooks: { color: 'orgThick = smoothstep(0.12, 0.6, dot(diffuseColor.rgb, vec3(0.333)));' } }, ctx);
        m.side = back ? TH.BackSide : TH.FrontSide;
        return m;
      };
      const up = mat(tex(false), false), down = mat(tex(true), true);
      /* sx -1 is the left wing: mirrored, with the triangles turned so its upper face still faces up. */
      return (sx) => {
        const geo = new TH.ShapeGeometry(shape, 4), pos = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          uv.setXY(i, (pos.getX(i) - x0) / w, 1 - (pos.getY(i) - y0) / h);
          pos.setX(i, pos.getX(i) * sx);
        }
        if (sx < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; }
        geo.rotateX(-Math.PI / 2);
        const g = new TH.Group();
        g.add(part(geo, up), part(geo, down));
        return g;
      };
    };
    const foreWing = wingSet(FORE, paintFore), hindWing = wingSet(HIND, paintHind);
    const hinges = [];
    [-1, 1].forEach((sx) => {
      const f = new TH.Group(), h = new TH.Group();
      f.position.set(sx * 1.0, 7.7, 5.6); h.position.set(sx * 0.9, 7.35, 3.2);
      f.add(foreWing(sx)); h.add(hindWing(sx));
      f.rotation.order = h.rotation.order = 'ZYX';
      body.add(f, h);
      hinges.push({ f, h, sx });
    });

    /* ---- body, in mm: +Z forward, +Y up, the feet on y 0 ---- */
    const BY = 6;
    const headGeo = place(new TH.SphereGeometry(1, 24, 18), [0, BY + 0.2, 8.6], [1.5, 1.5, 1.4]);
    const thoraxGeo = place(new TH.SphereGeometry(1, 28, 20), [0, BY + 0.3, 4.6], [2.1, 2.2, 3.3]);
    const prof = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, r = 1.45 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.95)), 0.6) * (1 - 0.35 * u);
      prof.push([Math.max(0.0001, r), u * 12.6]);
    }
    const abdGeo = place(O.units.lathe(prof, { sides: 24 }), [0, BY, 1.9], [1, 1, 1], [-Math.PI / 2 - 0.08, 0, 0]);
    /* Black above, a pale line along each side, pale below with dark side stripes on the abdomen (specimen). */
    const bodyMat = O.material('velvet', { color: 0xffffff, roughness: 0.8, sheen: 0.35, sheenColor: 0x3a342c, hooks: { color: [
      `vec2 q = vOrgP.xy - vec2(0.0, ${BY.toFixed(1)}); float s = q.y / max(0.01, length(q));`,
      'vec3 c = mix(vec3(0.84, 0.82, 0.72), vec3(0.05, 0.045, 0.04), smoothstep(0.12, 0.3, s));',
      'c = mix(c, vec3(0.12, 0.1, 0.08), smoothstep(0.1, 0.0, abs(s + 0.42)) * step(vOrgP.z, 1.8) * 0.85);',
      'diffuseColor.rgb = c;',
    ].join('\n') } }, ctx);
    body.add(part(O.merge([headGeo, thoraxGeo, abdGeo]), bodyMat));
    const eyeMat = O.material('chitin', { color: 0x221813, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }, ctx);
    [-1, 1].forEach((sx) => body.add(part(place(new TH.SphereGeometry(1, 18, 14), [sx * 1.0, BY + 0.35, 9.0], [0.8, 1.0, 0.9]), eyeMat)));
    /* Antennae about 13 mm, slim, with a club at the end; reddish brown (specimen, CBP). */
    const antMat = O.material('matte', { color: 0x7a3f26, roughness: 0.6 }, ctx);
    const antennae = [-1, 1].map((sx) => {
      const g = new TH.Group();
      g.position.set(sx * 0.45, BY + 1.2, 9.4);
      g.add(part(O.units.tube([[0, 0, 0], [sx * 2.2, 4.0, 4.6], [sx * 4.3, 6.6, 9.6]],
        (u) => 0.12 + (u > 0.8 ? 0.22 * Math.sin(Math.PI * Math.min(1, (u - 0.8) / 0.21)) : 0), { segs: 24, sides: 6 }), antMat));
      body.add(g);
      return g;
    });
    /* The proboscis: short (UF, ALAB, MDC-Z), uncoiled into a flower while feeding; its length is not sourced. */
    const prob = new TH.Group();
    prob.position.set(0, BY - 1.0, 9.5);
    prob.add(part(O.units.tube([[0, 0, 0], [0, -1.6, 1.4], [0, -5.0, 2.2]], (u) => 0.13 - 0.05 * u, { segs: 12, sides: 6 }),
      O.material('chitin', { color: 0x3a2f26, roughness: 0.4 }, ctx)));
    body.add(prob);
    /* Six walking legs, pale (specimen), gripping the flowers. */
    const legMat = O.material('matte', { color: 0xcfc6a8, roughness: 0.7 }, ctx);
    [[6.0, 3.2], [4.7, 0.6], [3.4, -2.4]].forEach(([z, dz]) => [-1, 1].forEach((sx) => {
      const pts = [[sx * 0.8, BY - 1.4, z], [sx * 3.4, BY - 0.2, z + dz * 0.5], [sx * 4.4, 0, z + dz]];
      body.add(part(O.units.tube(pts, (u) => 0.2 - 0.1 * u, { segs: 12, sides: 6 }), legMat));
    }));

    /* ---- feeding: a seeded schedule of stays on the crown and short flights between flowers, a pure function of time
     * that loops back to its start, so print and re-entry show the same pose ---- */
    const UP = new TH.Vector3(0, 1, 0), P = new TH.Vector3(), N = new TH.Vector3(), Tg = new TH.Vector3(), X = new TH.Vector3();
    const B = new TH.Matrix4(), H0 = o.heading ?? 0;
    const ss = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    let plan = null;
    function build() {
      const rr = O.rng(Math.floor(seed * 1e6) + 17), segs = [];
      let t = 0, at = { r: 0.15, a: rr() * 6.28, h: H0 };
      const start = at;
      for (let i = 0; i < 5; i++) {
        segs.push({ type: 'feed', t0: t, dur: rr.range(4, 7.5), from: at, to: at }); t += segs[segs.length - 1].dur;
        const next = i === 4 ? start : { r: rr.range(0, 0.45), a: rr() * 6.28, h: H0 + rr.range(-0.2, 0.2) };
        segs.push({ type: 'hop', t0: t, dur: rr.range(1.1, 1.6), from: at, to: next }); t += segs[segs.length - 1].dur;
        at = next;
      }
      return { segs, loop: t };
    }
    const self = { group, update, setDetail: () => {},
      focus: { center: () => body.localToWorld(new TH.Vector3(0, BY, 3)), radius: 0.03 } };
    const HW = 0.5, BEAT = 9 * Math.PI * 2;
    function update(st) {
      const t = st.t || 0, host = self.host;
      if (!host || !host.perch) return;
      if (!plan) plan = build();
      const tt = ((t % plan.loop) + plan.loop) % plan.loop;
      let i = 0; while (i < plan.segs.length - 1 && plan.segs[i + 1].t0 <= tt) i++;
      const sg = plan.segs[i], k = Math.min(1, (tt - sg.t0) / sg.dur), hop = sg.type === 'hop';
      const kf = hop ? ss(0.1, 0.9, k) : 0, air = hop ? ss(0, 0.15, k) * (1 - ss(0.85, 1, k)) : 0;
      const r = sg.from.r + (sg.to.r - sg.from.r) * kf;
      const da = ((sg.to.a - sg.from.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI, a = sg.from.a + da * kf;
      const s = host.perch(r, a);
      P.fromArray(s.p).addScaledVector(N.fromArray(s.n), 0.009 * Math.sin(Math.PI * kf));
      N.fromArray(s.n).lerp(UP, 0.6).normalize();
      const h = sg.from.h + (sg.to.h - sg.from.h) * kf + 0.12 * Math.sin(t * 0.37 + seed * 6) * (1 - air);
      Tg.set(Math.cos(h), 0, Math.sin(h)).addScaledVector(N, -Tg.dot(N)).normalize();
      X.crossVectors(N, Tg).normalize();
      B.makeBasis(X, N, Tg);
      group.position.copy(P);
      group.quaternion.setFromRotationMatrix(B);
      body.rotation.x = 0.12 * (1 - air) - 0.15 * air;
      /* At a flower the forewings beat in bouts and the hindwings stay open and still (GROD); in flight all four beat. */
      const bout = ss(0.3, 0.8, 0.5 + 0.5 * Math.sin(t * 0.9 + seed * 6));
      const beat = Math.sin(t * BEAT), amp = (0.08 + 0.34 * bout) * (1 - air) + 0.8 * air;
      hinges.forEach((w) => {
        w.f.rotation.set(0, -w.sx * 0.18, w.sx * (HW + 0.25 + amp * beat + 0.1 * air));
        w.h.rotation.set(0, w.sx * 0.04, w.sx * (HW + air * 0.6 * Math.sin(t * BEAT - 0.5)));
      });
      const feeding = hop ? 0 : ss(0, 0.08, k) * (1 - ss(0.94, 1, k));
      prob.scale.set(1, 0.25 + 0.75 * feeding, 0.25 + 0.75 * feeding);
      prob.rotation.x = 0.1 * feeding * Math.sin(t * 2.3);
      antennae.forEach((an, j) => an.rotation.set(0.05 * Math.sin(t * 1.7 + j) - 0.2 * air, 0, 0.04 * Math.sin(t * 1.3 + j * 2)));
    }
    return self;
  };
})();
