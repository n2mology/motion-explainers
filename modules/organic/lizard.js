/* organic/lizard.js: eastern fence lizard, Sceloporus undulatus, an adult male basking (load after module.js and
 * look.js).
 *
 *   { type: 'lizard', id, perch: { on: 'rail', x: 0.6 }, reverse: false, yaw: 0, seed }
 *
 * perch asks the backdrop for a spot (garden.js offers the porch's top rail); without one the lizard lies at its
 * subject's `at`, facing +Z turned by `heading`. Built in millimetres. Keys are those of the showcase's SOURCES.md.
 * The body is one loft (head, trunk, tail as three parts that turn at the neck and the hips), covered in instanced
 * keeled scales on the back, flanks and tail; the belly, head and limbs carry their scales in the shader.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;
  const MM = 0.001;

  /* ---- sizes, mm (see SOURCES.md, "Eastern fence lizard") ---- */
  const SVL = 66, TAIL = 88, TL = SVL + TAIL;
  /* Dorsal scale rows from the nape to the hips. */
  const DORSALS = 37;
  /* The display: push-ups in bouts of 4-5 bobs lasting 4-5 s (VHS; about 4.5 per display, CARP62); how often a basking male displays is not
   * sourced (every 7-12 s here). */
  const BOUT = { every: [7, 12], bobs: [4, 5], bob: 1.0 };

  /* A smooth curve through [s, value] knots (monotone cubic, so it never overshoots between them). */
  function curve(tab) {
    const n = tab.length, xs = tab.map((t) => t[0]), ys = tab.map((t) => t[1]), d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
      if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
    }
    return (x) => {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0; while (x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  }
  /* s runs from the snout (0) to the tail tip (TL). W: half width; H: back above the side line; HB: side line above
   * the belly; LIFT: the head held up off the rail. Flattened and wide, as a basking lizard presses down. */
  const W = curve([[0, 0.3], [1.2, 2.2], [4, 3.6], [10, 5.6], [14, 6.4], [18, 5.8], [24, 8.2], [38, 11], [52, 11.4], [62, 9],
    [SVL, 6.2], [SVL + 6, 4.2], [SVL + 30, 2.8], [SVL + 70, 1.2], [TL, 0.2]]);
  const H = curve([[0, 0.5], [4, 2.4], [12, 4.1], [16, 4.3], [20, 3.9], [30, 4.7], [45, 5.1], [62, 4.1], [SVL + 2, 3],
    [SVL + 22, 2.2], [TL, 0.15]]);
  const HB = curve([[0, 0.6], [10, 2.4], [16, 2.9], [22, 3], [40, 3.4], [SVL - 2, 3], [SVL + 4, 2.6], [SVL + 30, 1.8], [TL, 0.15]]);
  const LIFT = curve([[0, 4.2], [12, 2.6], [20, 0.8], [28, 0]]);
  /* The tail lies in a gentle curve to one side. */
  const CX = (s) => (s > SVL ? 11 * Math.pow((s - SVL) / TAIL, 2) : 0);

  /* A point on the skin: th 0 is the midline of the back, +-PI/2 the sides, +-PI the belly (flat on the rail). */
  function section(s, th, shrink, out) {
    const w = W(s) * shrink, h = H(s) * shrink, hb = HB(s) * shrink, sx = Math.sin(th), cy = Math.cos(th);
    const x = w * Math.sign(sx) * Math.pow(Math.abs(sx), 0.75);
    const y = cy >= 0 ? hb + h * Math.pow(cy, 0.85) : hb * (1 - Math.pow(-cy, 0.5));
    return out.set(CX(s) + x, y + LIFT(s) + (1 - shrink) * 2, SVL - s);
  }

  /* The pattern, per scale and in the skin shader: grey-brown above with dark wavy crossbands, each with a pale
   * trailing edge; the male's blue patches on the lower flanks edged black (see SOURCES.md). */
  const GROUND = [0.45, 0.37, 0.29], DARK = [0.17, 0.14, 0.11], PALE = [0.62, 0.57, 0.48], BLUE = [0.12, 0.38, 0.5];
  function scaleColour(s, th, rnd) {
    const a = Math.abs(th), mix = (c0, c1, k) => c0.map((v, i) => v + (c1[i] - v) * k);
    let c = GROUND.slice();
    if (s > 18 && s < SVL + 40) {
      /* Bands as chevrons pointing back along the midline, wavy across the flank. */
      const ph = ((s - 3.2 * Math.min(a, 1.6) + 1.1 * Math.sin(a * 6) - 20) / 8.5) % 1;
      const k = s > SVL ? 1 - (s - SVL) / 40 : 1;
      /* The male's bands are faint (VHS, MDC); a female's would be bold. */
      if (ph < 0.26) c = mix(c, DARK, 0.42 * k);
      else if (ph < 0.36) c = mix(c, PALE, 0.3 * k);
    } else if (s >= SVL + 40) {
      const ph = ((s - SVL - 40) / 7) % 1;
      if (ph < 0.3) c = mix(c, DARK, 0.45);
    }
    /* Lower flank of the trunk: blue patch, black along its upper edge. */
    if (s > 24 && s < SVL - 6) {
      if (a > 1.95) c = mix(c, BLUE, 0.85);
      else if (a > 1.75) c = mix(c, DARK, 0.8);
    }
    const v = 0.88 + 0.24 * rnd();
    return lin(c.map((x) => x * v));
  }

  /* Cells for the shader (belly, head shields, limbs): the distance to the nearest cell border. */
  const GLSL_CELL = [
    'vec2 lzH(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }',
    'float lzCell(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;',
    '  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y));',
    '    float d = length(g + 0.15 + 0.7 * lzH(i + g) - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }',
    '  return d2 - d1; }',
  ].join('\n');
  /* Colours here are written as on screen (sRGB); the renderer works in linear. */
  const lin = (c) => c.map((v) => Math.pow(v, 2.2));
  const f3 = (c) => `vec3(${lin(c).map((v) => v.toFixed(4)).join(', ')})`;

  O.subjects.lizard = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, seed = rnd();
    const group = new TH.Group(), root = new TH.Group();
    group.add(root);
    root.scale.setScalar(MM);
    const part = (geo, mat) => { const m = new TH.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
    const V = () => new TH.Vector3();

    /* ---- skin: the loft, with the belly, throat and head shields drawn in the shader ---- */
    const skinMat = O.material('chitin', { color: 0xffffff, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.45, hooks: {
      pars: GLSL_CELL,
      color: [
        `float s = vUv0.x * ${TL.toFixed(1)}, th = (vUv0.y * 2.0 - 1.0) * 3.14159, a = abs(th);`,
        /* Small smooth belly scales, larger shields on top of the head, granules between the keeled scales. */
        'float head = 1.0 - smoothstep(14.0, 18.0, s);',
        'vec2 q = vec2(s, th * 7.0); float cs = mix(0.85, 2.4, head * (1.0 - smoothstep(1.1, 1.5, a)));',
        'float cell = lzCell(q / cs); orgThick = cell;',
        `vec3 c = mix(${f3(DARK)} * 0.8, ${f3([0.72, 0.7, 0.64])}, smoothstep(1.9, 2.4, a));`,
        `c = mix(c, ${f3(GROUND)} * 0.95, head * (1.0 - smoothstep(1.4, 1.8, a)));`,
        /* The male's blue belly patches, edged black toward the midline, and the paired blue throat patches. */
        'float trunk = smoothstep(24.0, 28.0, s) * (1.0 - smoothstep(58.0, 62.0, s));',
        `c = mix(c, ${f3(BLUE)}, trunk * smoothstep(1.9, 2.0, a) * (1.0 - smoothstep(2.55, 2.65, a)));`,
        'c = mix(c, vec3(0.002), trunk * smoothstep(2.55, 2.65, a) * (1.0 - smoothstep(2.85, 2.95, a)));',
        'float throat = smoothstep(7.0, 9.0, s) * (1.0 - smoothstep(16.0, 18.0, s));',
        `c = mix(c, ${f3(BLUE)}, throat * smoothstep(2.3, 2.4, a) * (1.0 - smoothstep(2.85, 2.95, a)));`,
        'c = mix(c, vec3(0.002), throat * smoothstep(2.15, 2.3, a) * (1.0 - smoothstep(2.3, 2.4, a)));',
        /* Mouth line and nostrils. */
        'c *= 1.0 - 0.8 * (1.0 - smoothstep(0.0, 0.07, abs(a - 1.62))) * (1.0 - smoothstep(12.0, 14.0, s));',
        'c *= 1.0 - 0.85 * (1.0 - smoothstep(0.35, 0.55, length(vec2((s - 2.4) * 2.2, (a - 0.75) * 4.0))));',
        'diffuseColor.rgb = c * (0.82 + 0.3 * smoothstep(0.02, 0.3, cell));',
      ].join('\n'),
      normal: 'normal = orgBump(normal, smoothstep(0.0, 0.28, orgThick) * 0.00004, 1.0);',
    } }, ctx);
    function loft(s0, s1, ns, nth, shrink, pivot) {
      const pos = [], uvs = [], idx = [], P = V();
      for (let i = 0; i <= ns; i++) {
        const s = s0 + (s1 - s0) * i / ns;
        for (let j = 0; j <= nth; j++) {
          section(s, -Math.PI + 2 * Math.PI * j / nth, shrink(s), P).sub(pivot);
          pos.push(P.x, P.y, P.z); uvs.push(s / TL, j / nth);
        }
      }
      for (let i = 0; i < ns; i++) {
        for (let j = 0; j < nth; j++) {
          const a = i * (nth + 1) + j, b = a + nth + 1;
          idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
      const g = new TH.BufferGeometry();
      g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    /* ---- keeled scales: one pointed, keeled plate, instanced in overlapping rows along the body ---- */
    const scaleGeo = O.units.blade({ length: 1, segs: 5, cols: 4,
      width: (u) => 0.95 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)), 0.7) * (1 - 0.5 * u * u),
      bend: (u) => 0.28 * u, cup: (v, u) => 0.1 * (1 - Math.abs(v)) * (0.4 + 0.6 * u) });
    /* The blade's front face looks down -Z; turn its triangles so the keeled face (+Z, the skin's normal) is the front. */
    { const ix = scaleGeo.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
      scaleGeo.computeVertexNormals(); }
    const scaleMat = O.material('chitin', { color: 0xffffff, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35,
      instanced: true, hooks: { color: 'diffuseColor.rgb *= mix(0.7, 1.0, smoothstep(0.0, 0.4, vUv0.x));' } }, ctx);
    function scales(s0, s1, thMax, size, pivot, rr) {
      const items = [], P = V(), A = V(), B = V(), Tn = V(), N = V(), X = V(), M = new TH.Matrix4();
      let s = s0, row = 0;
      while (s < s1) {
        const len = size(s, 0)[0], K = 90, arc = [0], ths = [];
        for (let k = 0; k <= K; k++) {
          ths.push(-thMax + 2 * thMax * k / K);
          if (k) arc.push(arc[k - 1] + section(s, ths[k], 1, A).distanceTo(section(s, ths[k - 1], 1, B)));
        }
        let at = (row % 2) * 0.5 * size(s, thMax)[1], k = 0;
        while (at < arc[K]) {
          while (k < K - 1 && arc[k + 1] < at) k++;
          const th = ths[k] + (ths[k + 1] - ths[k]) * (at - arc[k]) / (arc[k + 1] - arc[k] || 1);
          const [l, w] = size(s, th), j = 1 + (rr() - 0.5) * 0.14;
          section(s, th, 1, P);
          Tn.subVectors(section(s + 0.3, th, 1, A), section(s - 0.3, th, 1, B)).normalize();
          N.crossVectors(section(s, th + 0.01, 1, A).sub(section(s, th - 0.01, 1, B)), Tn).normalize();
          Tn.addScaledVector(N, -Tn.dot(N)).normalize();
          X.crossVectors(Tn, N);
          const q = new TH.Quaternion().setFromRotationMatrix(M.makeBasis(X, Tn, N));
          P.addScaledVector(Tn, -0.45 * l).addScaledVector(N, 0.1).sub(pivot);
          items.push({ p: P.toArray(), q, s: [w * j, l * j, l * 0.9], c: scaleColour(s, th, rr), seed: rr() });
          at += w * 0.8;
        }
        s += len * 0.55; row++;
      }
      return O.instanced(scaleGeo, scaleMat, items);
    }

    /* ---- the three parts: the trunk turns up at the hips for a push-up, the head turns at the neck ---- */
    const hipAt = section(SVL + 1, 0, 1, V()).setX(0).setY(HB(SVL)), neckAt = section(19, 0, 1, V()).setX(0).setY(HB(19) + 1);
    const trunk = new TH.Group(), head = new TH.Group(), tail = new TH.Group();
    trunk.position.copy(hipAt); tail.position.copy(hipAt);
    head.position.copy(neckAt).sub(hipAt);
    root.add(trunk, tail); trunk.add(head);
    const one = () => 1;
    /* Where parts overlap the inner one is a little smaller, so the skins don't fight. */
    trunk.add(part(loft(16, SVL + 3, 90, 48, (s) => (s < 21 ? 0.95 : s > SVL ? 0.96 : 1), hipAt), skinMat));
    head.add(part(loft(0, 21, 40, 48, one, neckAt), skinMat));
    tail.add(part(loft(SVL - 1, TL, 120, 24, (s) => (s < SVL + 2 ? 0.94 : 1), hipAt), skinMat));
    const rowStep = (SVL - 21) / DORSALS;
    const rS = O.rng(Math.floor(seed * 1e6) + 3);
    trunk.add(scales(21, SVL + 1, 2.3, (s, th) => [rowStep / 0.55, 1.6 - 0.24 * Math.abs(th)], hipAt, rS));
    tail.add(scales(SVL + 1, TL - 4, 2.7, (s) => {
      const l = Math.min(rowStep / 0.55, 0.45 + 0.32 * W(s));
      return [l, l * 0.8];
    }, hipAt, rS));

    /* Eyes: dark and glossy, under a brow. */
    const eyeMat = O.material('wet', { color: 0x24170e, roughness: 0.2 }, ctx);
    [-1, 1].forEach((sx) => {
      const p = section(10.5, sx * 1.08, 1, V()).sub(neckAt);
      const e = part(new TH.SphereGeometry(1.55, 18, 14), eyeMat);
      e.position.copy(p).addScaledVector(new TH.Vector3(sx, 0.2, 0).normalize(), -0.75);
      head.add(e);
    });

    /* ---- limbs: two segments each, placed between joints every frame (the forefeet stay planted in a push-up) ---- */
    /* The limbs carry the body's colour and granular scales, mottled with the dark of its bands; under the body
     * they sit in shade, so a little light through them keeps them from going to the cool fill's grey. */
    const limbMat = O.material('chitin', { color: 0xffffff, roughness: 0.78, clearcoat: 0, specularIntensity: 0.4,
      trans: { color: 0xd8b888, scale: 1.0, power: 2.0, ambient: 0.5 }, hooks: { pars: GLSL_CELL,
      color: `float cell = lzCell(vec2(vUv0.x * 9.0, vUv0.y * 8.0)); orgThick = 0.6 + cell;
        float mot = lzCell(vec2(vUv0.x * 2.2 + vSeed * 7.0, vUv0.y * 2.0));
        vec3 c = mix(${f3(DARK)}, ${f3([0.54, 0.38, 0.22])}, 0.45 + 0.55 * smoothstep(0.05, 0.2, mot));
        diffuseColor.rgb = c * (0.95 + 0.3 * smoothstep(0.02, 0.3, cell));`,
      normal: 'normal = orgBump(normal, smoothstep(0.0, 0.28, orgThick) * 0.00003, 1.0);' } }, ctx);
    const segGeo = (r0, r1) => O.units.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], (u) => r0 + (r1 - r0) * u, { segs: 8, sides: 10 });
    const UP = new TH.Vector3(0, 1, 0);
    function seg(mesh, a, b) {
      const d = V().subVectors(b, a), L = d.length();
      mesh.position.copy(a);
      mesh.quaternion.setFromUnitVectors(UP, d.divideScalar(L || 1));
      mesh.scale.set(1, L, 1);
    }
    /* A foot: toes fanned out flat from the wrist, each with a small claw; the fourth toe of the hind foot longest. */
    function foot(lens, spread, r) {
      const geos = [];
      lens.forEach((L, i) => {
        const a = (i / (lens.length - 1) - 0.5) * spread, dx = Math.sin(a), dz = Math.cos(a);
        geos.push(O.units.tube([[0, 0.6, 0], [dx * L * 0.5, 0.75, dz * L * 0.5], [dx * L, 0.25, dz * L]],
          (u) => r * (1 - 0.6 * u), { segs: 8, sides: 6 }));
      });
      return O.merge(geos.map((g) => (g.attributes.normal ? g : (g.computeVertexNormals(), g))));
    }
    const limbs = [];
    /* [s of the shoulder or hip, side, upper and lower length, radii, foot spot (mm, root frame), toes]. */
    [[25, 9, 9, 2.1, 1.5, [17, 5], [3.2, 4.4, 5.4, 5.2, 3.6], 1.5],
      [SVL - 4, 11, 11, 3.2, 2.0, [21, -7], [3.6, 5.4, 7.6, 10.4, 6.4], 1.7]].forEach(([s, a, b, r0, r1, fp, toes, spread], fi) => {
      [-1, 1].forEach((sx) => {
        const up = part(segGeo(r0, r1 * 1.05), limbMat), low = part(segGeo(r1 * 1.05, r1 * 0.8), limbMat);
        /* No sphere at the elbow, knee or wrist: the segments meet at the bend, and a ball there shaded apart from the
         * tubes and read as a toy's joint. */
        const ft = part(foot(toes, spread, r1 * 0.55), limbMat);
        root.add(up, low, ft);
        /* The upper segment starts buried in the flank, low on the side, so no end shows at the shoulder or hip. */
        const shoulder = section(s, sx * 1.7, 1, V()).setX(sx * (W(s) - r0 * 1.6)).setY(HB(s) - 0.4);
        const F = new TH.Vector3(sx * fp[0], 0, SVL - s + fp[1]);
        /* Forefeet point forward and out, hind feet back and out. */
        ft.position.copy(F); ft.rotation.y = fi ? sx * 2.2 : sx * 0.7;
        limbs.push({ up, low, ft, a, b, sx, shoulder, F, front: !fi });
      });
    });
    const S = V(), E = V(), D = V(), Pl = V();
    function solve(L, S0) {
      S.copy(S0);
      D.subVectors(L.F, S); const d = Math.min(D.length(), L.a + L.b - 0.05); D.normalize();
      const x = (L.a * L.a - L.b * L.b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, L.a * L.a - x * x));
      /* Elbows and knees out to the side and low beside the flanks, upper arm and thigh near level (a sprawl). */
      Pl.set(L.sx, 0.12, L.front ? -0.3 : 0.3).addScaledVector(D, -Pl.dot(D)).normalize();
      E.copy(S).addScaledVector(D, x).addScaledVector(Pl, y);
      const Fd = V().copy(S).addScaledVector(D, d);
      seg(L.up, S, E); seg(L.low, E, Fd); L.ft.position.copy(Fd);
    }

    /* ---- placing it: on the backdrop's spot (the porch rail), or at its own spot ---- */
    const spot = o.perch && ctx.backdrop && ctx.backdrop.spot && ctx.backdrop.spot(o.perch.on, o.perch.x);
    if (spot) {
      const dir = new TH.Vector3().fromArray(spot.dir).multiplyScalar(o.reverse ? -1 : 1);
      dir.applyAxisAngle(UP, o.yaw || 0);
      group.userData.place = { p: new TH.Vector3().fromArray(spot.p), q: new TH.Quaternion().setFromRotationMatrix(
        new TH.Matrix4().makeBasis(V().crossVectors(UP, dir), UP, dir)) };
    } else root.rotation.y = o.heading || 0;

    /* ---- motion: a pure function of time that loops, so print and re-entry show the same pose ---- */
    const ss = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    let plan = null;
    function build() {
      const rr = O.rng(Math.floor(seed * 1e6) + 29), bouts = [], looks = [];
      let t = rr.range(2, 4);
      for (let i = 0; i < 3; i++) {
        const n = Math.round(rr.range(BOUT.bobs[0], BOUT.bobs[1]));
        bouts.push({ t0: t, n, dur: n * BOUT.bob });
        t += n * BOUT.bob + rr.range(BOUT.every[0], BOUT.every[1]);
      }
      const loop = t;
      /* The head turns in quick steps and holds still between them. */
      for (let u = 0; u < loop; u += rr.range(1.6, 4.2)) looks.push({ t0: u, yaw: rr.range(-0.32, 0.32), pitch: rr.range(-0.06, 0.1) });
      looks.push({ t0: loop, yaw: looks[0].yaw, pitch: looks[0].pitch });
      return { bouts, looks, loop };
    }
    const self = { group, update, setDetail: () => {},
      focus: { center: () => trunk.localToWorld(new TH.Vector3(0, 3, SVL - 40 - hipAt.z)), radius: 0.06 } };
    function update(st) {
      const t = st.t || 0;
      if (group.userData.place && !group.userData.placed) {
        group.userData.placed = true;
        root.position.copy(group.userData.place.p).sub(group.position);
        root.quaternion.copy(group.userData.place.q);
      }
      if (!plan) plan = build();
      const tt = ((t % plan.loop) + plan.loop) % plan.loop;
      /* Push-ups: the front of the body rises on straightened forelegs and drops, a few times in a row. */
      let lift = 0;
      plan.bouts.forEach((b) => {
        if (tt < b.t0 || tt > b.t0 + b.dur) return;
        const k = (tt - b.t0) / BOUT.bob;
        lift = Math.pow(Math.sin(Math.PI * (k % 1)), 0.8);
      });
      trunk.rotation.x = -0.13 * lift;
      trunk.position.y = hipAt.y + 1.0 * lift;
      /* Breathing: the flanks widen and narrow. The rate is not sourced. */
      /* In a display the body is pressed in from the sides, which shows the blue flanks (VHS). */
      let show = 0;
      plan.bouts.forEach((b) => { show = Math.max(show, ss(b.t0 - 0.4, b.t0, tt) * (1 - ss(b.t0 + b.dur, b.t0 + b.dur + 0.5, tt))); });
      trunk.scale.x = (1 - 0.14 * show) * (1 + 0.025 * Math.sin(t * Math.PI * 2 * 0.45 + seed * 6));
      trunk.scale.y = 1 + 0.18 * show;
      let i = 0; while (i < plan.looks.length - 2 && plan.looks[i + 1].t0 <= tt) i++;
      const a = plan.looks[i], b = plan.looks[i + 1], k = ss(0, 0.16, tt - (b.t0 - 0.16));
      head.rotation.set(a.pitch + (b.pitch - a.pitch) * k - 0.12 * lift, a.yaw + (b.yaw - a.yaw) * k, 0);
      trunk.updateMatrix(); head.updateMatrix();
      limbs.forEach((L) => solve(L, L.front ? L.shoulder.clone().applyMatrix4(trunk.matrix) : L.shoulder));
    }
    return self;
  };
})();
