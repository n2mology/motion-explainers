/* organic/cat.js: a domestic cat, a brown mackerel tabby shorthair, resting in a loaf (load after module.js and
 * look.js).
 *
 *   { type: 'cat', id, perch: { on: 'nook', x: -0.3 }, yaw: 0, seed }
 *
 * perch asks the backdrop for a spot (garden.js offers the deck at the top of the porch step); without one the cat
 * lies at its subject's `at`, facing +Z turned by `heading`. Built in millimetres; the sizes are inferred, not sourced.
 * Keys are those of the showcase's SOURCES.md. Trunk, head and tail are lofts with their uv in millimetres; the fur is
 * shells (copies of each loft pushed out along its normals, the shell's level packed into the uv) over a solid skin
 * that casts the shadow. Whiskers are strands.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;
  const MM = 0.001;

  /* ---- sizes, mm: inferred from the look of a shorthair in a loaf (no source gives them) ---- */
  const TL = 300;
  /* Fur length on the trunk, head and tail (inferred), and the shells per detail level. */
  const FUR = { trunk: 7, head: 3.6, tail: 6 }, SHELLS = { lo: 8, hi: 22 };
  /* Breathing at rest: 16-40 a minute (MERCK-RR-C); 24 here. A slow blink: the lids close over a fraction of a
   * second and stay shut for more than half a second (HUMPHREY20-C). The other timings are inferred. */
  const BREATH = 24 / 60;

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
  /* A rounded end: 0 at the tip, 1 from e millimetres in. */
  const cap = (d, e) => { const k = 1 - Math.min(1, Math.max(0, d) / e); return Math.sqrt(1 - k * k); };
  const spow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);

  /* ---- the trunk: s from the rump (0) to the chest (TL); a loaf, flat on the boards and rounded at both ends ---- */
  const TW = curve([[0, 74], [70, 84], [160, 86], [240, 80], [TL, 70]]);
  const TH_ = curve([[0, 132], [70, 148], [160, 150], [220, 138], [TL, 96]]);
  const trunkZ = (s) => s - 165;
  function trunkAt(s, th, out) {
    const k = cap(s, 70) * cap(TL - s, 55), w = TW(s) * k, hh = 0.5 * TH_(s) * Math.pow(k, 0.8);
    const sx = Math.sin(th), cy = Math.cos(th);
    /* Rounder over the back, squarer at the boards. */
    const x = w * spow(sx, cy > 0 ? 0.8 : 0.45);
    const y = hh + hh * (cy > 0 ? spow(cy, 0.85) : -Math.pow(-cy, 0.35));
    return out.set(x, Math.max(0, y), trunkZ(s));
  }

  /* ---- the head: s from the back of the skull (0) to the nose (HL), along +Z; th 0 on top, +-PI under the chin ---- */
  const HL = 88;
  /* Narrower than the shoulders, with a stop below the brow so the muzzle stands out from the face. */
  const HW = curve([[0, 34], [20, 44], [38, 48], [50, 43], [58, 32], [64, 25], [72, 23], [80, 20], [85, 15], [HL, 9]]);
  const HT = curve([[0, 30], [18, 37], [36, 37], [48, 31], [56, 22], [64, 17], [74, 15], [82, 13.5], [HL, 10]]);
  const HB = curve([[0, 28], [20, 37], [40, 39], [52, 32], [62, 26], [70, 24], [78, 22], [84, 17], [HL, 11]]);
  const headZ = (s) => s - 40;
  function headAt(s, th, out) {
    const k = cap(s, 24) * cap(HL - s, 9), sx = Math.sin(th), cy = Math.cos(th);
    /* The whisker pads swell low on each side of the muzzle. */
    const pad = 1 + 0.2 * Math.exp(-Math.pow((s - 74) / 8, 2) - Math.pow((Math.abs(th) - 1.95) / 0.5, 2));
    return out.set(0.92 * HW(s) * k * spow(sx, 0.85) * pad, (cy > 0 ? HT(s) : HB(s)) * k * spow(cy, 0.9) * pad, headZ(s));
  }
  /* The eyes (one each side, mirrored): a cat's eye is about 21 mm long (MIRSHAHI14-C, Persians), here flattened
   * front to back so it fills its opening without standing out of the face; set 4.5 mm in, looking forward and out. */
  const EYE = (() => {
    const d = [0.25, 0.05, 1], l = Math.hypot(...d), c = [0, 0, 0];
    headAt(60, 0.5, { set: (x, y, z) => { c[0] = x; c[1] = y; c[2] = z; } });
    return { r: 10.4, flat: 0.55, a: Math.atan2(d[0], d[2]), dir: d.map((v) => v / l), c: c.map((v, i) => v - 4.5 * d[i] / l) };
  })();
  /* The head's markings (CFA-TABBY-C, WCF-C): the "M" on the forehead, lines from the outer eye corners back over
   * the cheeks, lines down the back of the head; cream on the muzzle and chin; the nose leather bare. */
  const PAT_HEAD = [
    'float mark = 0.0, cream = 0.0, bare = 0.0; {',
    '  vec3 P = vOrgP; float n = orgNoise(P.xz * 0.09) - 0.5, ax = abs(P.x);',
    '  float fx = ax + 0.22 * (30.0 - P.z) + 2.0 * n;',
    '  float m1 = min(abs(fx - 7.0), min(abs(fx - 15.0), abs(ax - 1.5 * sin(P.z * 0.2))));',
    '  mark = (1.0 - smoothstep(1.2, 2.2, m1)) * smoothstep(12.0, 20.0, P.y) * (1.0 - smoothstep(28.0, 36.0, P.z));',
    '  float bk = 1.0 - smoothstep(1.6, 2.6, abs(fract((ax + 3.0 * n) / 10.0) - 0.5) * 10.0);',
    '  mark = max(mark, bk * smoothstep(15.0, 25.0, P.y) * (1.0 - smoothstep(-12.0, 2.0, P.z)));',
    '  float c1 = abs(P.y - 12.0 - 0.18 * (P.z - 20.0) + 2.0 * n), c2 = abs(P.y + 3.0 - 0.32 * (P.z - 22.0) + 2.0 * n);',
    '  float cheek = smoothstep(18.0, 23.0, ax) * (1.0 - smoothstep(20.0, 26.0, P.z)) * smoothstep(-16.0, -6.0, P.z);',
    '  mark = max(mark, cheek * (1.0 - smoothstep(1.8, 2.8, min(c1, c2))));',
    '  cream = max(smoothstep(-2.0, -8.0, P.y) * smoothstep(18.0, 28.0, P.z), smoothstep(-14.0, -22.0, P.y));',
    '  float pale = 1.0 - smoothstep(4.0, 10.0, length(vec2(ax - 16.0, P.y - 4.0) * vec2(0.7, 1.3)));',
    '  cream = max(cream, 0.6 * pale * smoothstep(14.0, 18.0, P.z));',
    /* The nose leather: small, at the top of the muzzle's front, wide above and narrowing down; below it the
     * philtrum runs to the mouth's line. */
    '  float nw = 1.0 + 0.42 * (P.y - 1.5);',
    '  bare = smoothstep(43.0, 44.0, P.z) * smoothstep(1.0, 2.0, P.y) * (1.0 - smoothstep(9.0, 10.0, P.y));',
    '  bare *= 1.0 - smoothstep(nw - 0.4, nw + 0.4, ax);',
    '  float lip = (1.0 - smoothstep(0.5, 0.9, ax)) * smoothstep(41.0, 43.0, P.z) * step(P.y, 1.5) * step(-4.0, P.y);',
    '  float mouth = abs(P.y + 4.0 + 0.02 * ax * ax);',
    '  lip = max(lip, (1.0 - smoothstep(0.5, 1.0, mouth)) * step(ax, 7.0) * smoothstep(36.0, 40.0, P.z));',
    '  mark = max(mark * (1.0 - cream), lip);',
    /* The eye openings: the fur and skin are cut away inside the eyeball, flattened as the eyes are (see EYE). */
    `  vec3 q = vec3(ax, P.y, P.z) - vec3(${EYE.c.map((v) => v.toFixed(2)).join(', ')});`,
    `  float ca = ${Math.cos(EYE.a).toFixed(4)}, sa = ${Math.sin(EYE.a).toFixed(4)};`,
    `  q = vec3(q.x * ca - q.z * sa, q.y, (q.x * sa + q.z * ca) / ${EYE.flat});`,
    /* An almond opening: a half-almond above, rounder below (CFA-AS-C). */
    `  vec2 al = vec2(q.x / 9.6, q.y / (q.y > 0.0 ? 7.4 : 6.2) + 0.18 * q.x * q.x / 92.0);`,
    `  hole = step(length(q), ${(EYE.r * 0.97).toFixed(2)}) * step(length(al), 1.0);`,
    '}',
  ].join('\n');

  /* Colours, as on screen (sRGB); the renderer works in linear. */
  const lin = (c) => c.map((v) => Math.pow(v, 2.2));
  const f3 = (c) => `vec3(${lin(c).map((v) => v.toFixed(4)).join(', ')})`;
  /* Brown tabby: a coppery brown ground of banded (agouti) hairs, dense black markings, cream under the chin and on
   * the chest (CFA-AS-C, CFA-TABBY-C). */
  const ROOT = [0.24, 0.18, 0.13], BAND = [0.62, 0.44, 0.26], TIP = [0.14, 0.1, 0.07], MARK = [0.07, 0.055, 0.045],
    CREAM = [0.8, 0.68, 0.52], NOSE = [0.46, 0.19, 0.15];

  const GLSL = [
    'vec2 ctH(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }',
    /* One hair's colour at height h (0 root, 1 tip): agouti bands in the ground, dark through in a marking, pale in cream. */
    'vec3 ctHair(float h, float mark, float cream, float r) {',
    `  vec3 g = mix(${f3(ROOT)}, ${f3(BAND)}, smoothstep(0.25, 0.45, h));`,
    `  g = mix(g, ${f3(TIP)}, smoothstep(0.75, 0.92, h) * (0.4 + 0.4 * r));`,
    `  vec3 c = mix(g, ${f3(MARK)} * (0.8 + 0.4 * h), mark);`,
    `  c = mix(c, ${f3(CREAM)} * (0.75 + 0.25 * h), cream);`,
    '  return c * (0.92 + 0.16 * r);',
    '}',
  ].join('\n');

  /* The trunk's pattern, in its own coordinates (mm): narrow pencilings from the spine down the flanks, a dark line
   * along the spine with a narrow saddle of lines beside it, cream on the front of the chest with dark necklaces
   * across it (CFA-TABBY-C, CFA-KIDS-C, WCF-C). */
  const PAT_TRUNK = [
    'float mark, cream, bare = 0.0; {',
    '  vec3 P = vOrgP; float n = orgNoise(P.zy * 0.035) - 0.5, n2 = orgNoise(P.zy * 0.12 + 7.0) - 0.5;',
    '  float ph = fract((P.z + 9.0 * sin(P.y * 0.045) + 24.0 * n + 5.0 * n2) / 20.0);',
    '  mark = 1.0 - smoothstep(0.3, 0.4, ph);',
    '  float top = smoothstep(120.0, 160.0, P.y);',
    '  mark = max(mark, top * (1.0 - smoothstep(7.0, 11.0, abs(P.x) + 3.0 * n2)));',
    '  mark = max(mark, top * (1.0 - smoothstep(2.5, 4.5, abs(abs(P.x) - 20.0 + 4.0 * n))) * smoothstep(-130.0, -60.0, P.z));',
    '  mark *= smoothstep(4.0, 30.0, P.y) * 0.95;',
    /* The front of the chest (the end of the loaf): no pencilings; cream under the chin, two narrow necklaces that hang round the neck. */
    '  float fr = smoothstep(100.0, 124.0, P.z) * (1.0 - smoothstep(45.0, 70.0, abs(P.x)));',
    '  float yn = P.y - 0.008 * P.x * P.x + 3.0 * n;',
    '  float band = 1.0 - smoothstep(1.6, 2.8, min(abs(yn - 98.0), abs(yn - 82.0)));',
    '  mark = mix(mark, 0.9 * band, fr);',
    '  cream = fr * smoothstep(20.0, 45.0, P.y) * (1.0 - mark);',
    '}',
  ].join('\n');
  /* The tail: ringed, with a dark tip (the tip is not sourced). u is the length along the tail. */
  const patTail = (len) => [
    'float mark, cream = 0.0, bare = 0.0; {',
    '  float n = orgNoise(vec2(u * 0.08, vOrgP.y * 0.05)) - 0.5;',
    '  mark = 1.0 - smoothstep(0.32, 0.46, fract((u + 6.0 * n) / 30.0));',
    `  mark = max(mark * smoothstep(20.0, 45.0, u), smoothstep(${(len - 40).toFixed(1)}, ${(len - 25).toFixed(1)}, u));`,
    '}',
  ].join('\n');

  /* The fur hook: a level packed in uv.y (1000 mm per shell). On level k of K the fragment is at height h = k / K;
   * per cell a hair with its own spot, length and thickness, combed toward -u by `slant` mm over its length. */
  function furHook(pat, K, cell, slant) {
    return [
      'float lv = floor(vUv0.y / 1000.0), u = vUv0.x, v = vUv0.y - lv * 1000.0;',
      `float h = lv / ${K.toFixed(1)};`,
      `vec2 g = vec2(u + h * ${slant.toFixed(2)}, v) / ${cell.toFixed(3)}, id = floor(g), f = fract(g);`,
      'vec2 rr = ctH(id + vSeed * 17.0); float len = 0.55 + 0.45 * rr.y;',
      'float d = length(f - 0.2 - 0.6 * rr);',
      /* With few shells (the low tier) the hairs are thicker and shaded more evenly, or the coat reads as grit. */
      `if (lv > 0.5 && (h > len || d > ${K < 12 ? '0.6' : '0.48'} * (1.0 - 0.85 * h / len))) discard;`,
      'float hole = 0.0;',
      pat,
      'if (hole > 0.5 || (bare > 0.5 && lv > 0.5)) discard;',
      `diffuseColor.rgb = ctHair(lv > 0.5 ? h / len : 0.0, mark, cream, rr.x) * ${K < 12 ? '(0.75 + 0.25 * h)' : '(0.55 + 0.45 * h)'};`,
      /* Bare skin: the nose leather, brick red (CFA-AS-C). */
      `diffuseColor.rgb = mix(diffuseColor.rgb, ${f3(NOSE)} * (0.85 + 0.2 * orgNoise(vOrgP.xy * 2.0)), bare);`,
      'orgThick = 0.3 + 0.7 * h;',
    ].join('\n');
  }

  O.subjects.cat = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, seed = rnd();
    const group = new TH.Group(), root = new TH.Group();
    group.add(root);
    root.scale.setScalar(MM);
    const V = () => new TH.Vector3();
    const tier = (ctx.look && ctx.look.tier) || 'mid';

    /* A loft: at(i / ns, j / nth, out) gives the skin's points, rows round the body; uv in mm (u along, v round). Rows
     * run toward +Z with th turning from +X over the top to -X (seen from the front), so the faces look outward. */
    function loft(ns, nth, at, u0 = 0) {
      const pos = [], uvs = [], idx = [], P = V(), Q = V();
      let u = u0;
      for (let i = 0; i <= ns; i++) {
        if (i) u += at(i / ns, 0.5, P).distanceTo(at((i - 1) / ns, 0.5, Q));
        let v = 0;
        for (let j = 0; j <= nth; j++) {
          if (j) v += at(i / ns, j / nth, P).distanceTo(at(i / ns, (j - 1) / nth, Q));
          at(i / ns, j / nth, P);
          pos.push(P.x, P.y, P.z); uvs.push(u, v);
        }
      }
      for (let i = 0; i < ns; i++) {
        for (let j = 0; j < nth; j++) {
          const a = i * (nth + 1) + j, b = a + nth + 1;
          idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      const g = new TH.BufferGeometry();
      g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      /* The seam's two columns get the same normal, so the shells don't split there. */
      const N = g.attributes.normal;
      for (let i = 0; i <= ns; i++) {
        const a = i * (nth + 1), b = a + nth;
        const n = V().set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
        N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z);
      }
      return g;
    }
    /* K shells over a skin: level k pushed out k / K of the fur's length (len(p) mm), the level in uv.y. */
    function shells(skin, K, len) {
      const p = skin.attributes.position, n = skin.attributes.normal, uv = skin.attributes.uv, ix = skin.index.array;
      const P = [], N = [], UV = [], I = [], cnt = p.count, L = [];
      for (let i = 0; i < cnt; i++) L.push(len(p.getX(i), p.getY(i), p.getZ(i)));
      for (let k = 1; k <= K; k++) {
        const e = k / K;
        for (let i = 0; i < cnt; i++) {
          P.push(p.getX(i) + n.getX(i) * L[i] * e, p.getY(i) + n.getY(i) * L[i] * e, p.getZ(i) + n.getZ(i) * L[i] * e);
          N.push(n.getX(i), n.getY(i), n.getZ(i));
          UV.push(uv.getX(i), uv.getY(i) + k * 1000);
        }
        for (let i = 0; i < ix.length; i++) I.push(ix[i] + (k - 1) * cnt);
      }
      const g = new TH.BufferGeometry();
      g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new TH.Float32BufferAttribute(UV, 2));
      g.setIndex(I);
      return g;
    }
    /* A furred part: its skin (casts the shadow, root colour) and two shell meshes, low and close-up detail. */
    const furred = [];
    function fur(parent, skin, o2) {
      const mat = (K) => O.material('velvet', { color: 0xffffff, roughness: 0.82, sheen: 0.5, sheenRoughness: 0.55,
        sheenColor: 0x9a7650, trans: { color: 0xe8a868, scale: 0.9, power: 2, distort: 0.4, ambient: 0.45 },
        seed: o2.seed, hooks: { pars: GLSL, color: furHook(o2.pat, K, o2.cell, o2.slant) } }, ctx);
      const sk = new TH.Mesh(skin, mat(SHELLS.hi));
      sk.castShadow = sk.receiveShadow = true;
      parent.add(sk);
      const out = { lo: null, hi: null };
      ['lo', 'hi'].forEach((d) => {
        const m = new TH.Mesh(shells(skin, SHELLS[d], o2.len), mat(SHELLS[d]));
        m.castShadow = false; m.receiveShadow = true;
        parent.add(m); out[d] = m;
      });
      out.hi.visible = false;
      furred.push(out);
      return out;
    }

    /* ---- the parts: the trunk breathes, the head turns on it, the tail lies round the side ---- */
    const trunk = new TH.Group(), head = new TH.Group(), tail = new TH.Group();
    root.add(trunk); trunk.add(head); root.add(tail);
    fur(trunk, loft(110, 96, (a, b, P) => trunkAt(a * TL, -Math.PI + 2 * Math.PI * b, P)),
      { pat: PAT_TRUNK, cell: 0.55, slant: 8, seed: seed, len: () => FUR.trunk });

    /* The tail lies on the boards round the near side, its tip toward the paws (a loaf tucks the tail; PETMD-C). The
     * last fifth is its own part, so the tip can curl and flick. */
    const tailPath = new TH.CatmullRomCurve3([[20, 30, -150], [70, 22, -150], [104, 17, -100], [112, 15, -20], [104, 14, 60],
      [82, 13, 118]].map((p) => new TH.Vector3().fromArray(p)));
    const tailLen = tailPath.getLength(), TR = curve([[0, 17], [0.15, 15], [0.8, 11], [0.97, 7], [1, 0.5]]);
    const tf = tailPath.computeFrenetFrames(80, false), tipAt = 0.8, tipPivot = tailPath.getPointAt(tipAt);
    const tip = new TH.Group();
    tip.position.copy(tipPivot); tail.add(tip);
    const tailPt = (a, b, P, shrink, piv) => {
      const i = Math.round(a * 80), c = tailPath.getPointAt(a), th = 2 * Math.PI * b + Math.PI / 2, r = TR(a) * shrink;
      P.copy(c).addScaledVector(tf.normals[i], Math.cos(th) * r).addScaledVector(tf.binormals[i], Math.sin(th) * r);
      P.y = Math.max(0.5, P.y);
      return piv ? P.sub(piv) : P;
    };
    const tailFur = { pat: patTail(tailLen), cell: 0.55, slant: -4, seed: seed + 0.3, len: () => FUR.tail };
    fur(tail, loft(64, 24, (a, b, P) => tailPt(a * (tipAt + 0.01), b, P, 1)), tailFur);
    fur(tip, loft(24, 24, (a, b, P) => tailPt(tipAt - 0.01 + a * (1 - tipAt + 0.01), b, P, a < 0.1 ? 0.97 : 1, tipPivot),
      tailLen * (tipAt - 0.01)), tailFur);

    /* Two front paws peek out under the chest; the rest of the legs are tucked under (a loaf). */
    [-1, 1].forEach((sx) => {
      fur(trunk, loft(24, 32, (a, b, P) => {
        const z = -26 + 52 * a, k = cap(z + 26, 18) * cap(26 - z, 12), th = -Math.PI + 2 * Math.PI * b;
        return P.set(sx * 30 + 18 * k * spow(Math.sin(th), 0.8), Math.max(0.5, 10 + 10 * k * spow(Math.cos(th), 0.8)), 112 + z);
      }), { pat: 'float mark = 0.0, cream = 0.3, bare = 0.0;', cell: 0.45, slant: 3, seed: seed + sx, len: () => 2.6 });
    });

    /* ---- the head: on the front of the trunk, its weight on the chest ---- */
    head.position.set(0, 160, 128);
    fur(head, loft(80, 72, (a, b, P) => headAt(a * HL, -Math.PI + 2 * Math.PI * b, P)),
      { pat: PAT_HEAD, cell: 0.4, slant: 3, seed: seed + 0.6, len: (x, y, z) => FUR.head * (z > 30 ? 0.6 : 1) });

    /* Eyes: gold (CFA-AS-C) with a slit pupil in the sun; a cat's eye is about 21 mm long (MIRSHAHI14-C, Persians).
     * Lids are caps just over the eyeball, rimmed dark, that turn to narrow and close the eye. */
    const ER = EYE.r;
    const eyeMat = O.material('wet', { color: 0xffffff, roughness: 0.15, hooks: { color: [
      `vec3 P = vOrgP / ${ER.toFixed(1)}; float r = length(P.xy), ang = atan(P.y, P.x);`,
      'float st = orgNoise(vec2(ang * 9.0, r * 6.0));',
      `vec3 c = mix(${f3([0.82, 0.6, 0.16])}, ${f3([0.6, 0.58, 0.22])}, smoothstep(0.55, 0.15, r) * 0.7) * (0.75 + 0.4 * st);`,
      'c *= 1.0 - 0.6 * smoothstep(0.72, 0.86, r);',
      'float slit = abs(P.x) - 0.11 * sqrt(max(0.0, 1.0 - P.y * P.y / 0.5));',
      'c *= smoothstep(0.0, 0.03, slit);',
      'diffuseColor.rgb = P.z > 0.0 ? c : vec3(0.02);',
    ].join('\n') } }, ctx);
    const lidMat = O.material('velvet', { color: 0xffffff, roughness: 0.85, sheen: 0.4, sheenColor: 0x9a7650, hooks: { color:
      `vec3 fur = ${f3([0.5, 0.36, 0.22])} * (0.8 + 0.3 * orgNoise(vOrgP.xz * 1.5));
        diffuseColor.rgb = mix(vec3(0.004), fur, smoothstep(0.8, 2.0, abs(vOrgP.y)));` } }, ctx);
    const lidGeo = new TH.SphereGeometry(ER + 0.7, 32, 12, 0, 2 * Math.PI, 0, Math.PI / 2);
    const eyes = [-1, 1].map((sx) => {
      const g = new TH.Group(), dir = V().fromArray(EYE.dir).multiply(V().set(sx, 1, 1));
      g.position.fromArray(EYE.c).multiply(V().set(sx, 1, 1));
      g.quaternion.setFromUnitVectors(V().set(0, 0, 1), dir);
      g.scale.set(1, 1, EYE.flat);
      const ball = new TH.Mesh(new TH.SphereGeometry(ER, 32, 24), eyeMat);
      const up = new TH.Mesh(lidGeo, lidMat), lo = new TH.Mesh(lidGeo, lidMat);
      lo.rotation.z = Math.PI;
      const lw = new TH.Group(); lw.add(lo);
      g.add(ball, up, lw);
      head.add(g);
      return { up, lo: lw };
    });

    /* Ears: thin, cupped, rounded at the tip (CFA-AS-C); pinkish inside with pale tufts at the base, edged in the
     * coat's brown, darker behind; a little light comes through them. Each can turn on its own (ADW-C). */
    const earGeo = (() => {
      const pos = [], idx = [], uvs = [], NU = 16, NV = 14;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, w = 21 * Math.pow(1 - u, 0.8) * (1 - 0.15 * u) + 2 * Math.sin(Math.PI * u);
        for (let j = 0; j <= NV; j++) {
          const v = -1 + 2 * j / NV;
          pos.push(v * w, 40 * u, -8 * (1 - v * v) * Math.sqrt(1 - u) - 5 * u * u);
          uvs.push(u, v);
        }
      }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j, b = a + NV + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      const g = new TH.BufferGeometry();
      g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    })();
    const earMat = O.material('velvet', { color: 0xffffff, roughness: 0.8, sheen: 0.5, sheenColor: 0x9a7650, side: 2,
      trans: { color: 0xd89878, scale: 0.45, power: 2, distort: 0.5, ambient: 0.2 }, hooks: { color: [
        'float n = orgNoise(vUv0 * vec2(30.0, 12.0)), rim = smoothstep(0.75, 0.95, abs(vUv0.y));',
        'float base = 1.0 - smoothstep(0.0, 0.25, vUv0.x);',
        `vec3 inner = mix(${f3([0.5, 0.35, 0.31])}, ${f3(CREAM)} * (0.7 + 0.3 * n), base * 0.8 * smoothstep(0.3, 0.7, n));`,
        `inner = mix(inner, ${f3(BAND)} * (0.7 + 0.3 * n), rim);`,
        `vec3 outer = mix(${f3([0.3, 0.21, 0.13])}, ${f3(MARK)}, smoothstep(0.5, 0.85, vUv0.x)) * (0.8 + 0.35 * n);`,
        'diffuseColor.rgb = gl_FrontFacing ? inner : outer;',
        'orgThick = 0.6 + 0.4 * vUv0.x;',
      ].join('\n') } }, ctx);
    const ears = [-1, 1].map((sx) => {
      const pv = new TH.Group(), e = new TH.Mesh(earGeo, earMat);
      e.castShadow = true;
      pv.position.set(sx * 21, 29, headZ(22));
      pv.rotation.set(-0.15, sx * 0.3, -sx * 0.32, 'YXZ');
      const sw = new TH.Group(); sw.add(e); pv.add(sw);
      head.add(pv);
      return sw;
    });

    /* Whiskers: about a dozen a side in four rows (weakly sourced, LIVESCI-C), and a few over each eye (ADW-C); their
     * lengths are inferred. White strands that curve out, forward and down. */
    {
      const rw = O.rng(Math.floor(seed * 1e6) + 41), geos = [], P0 = V();
      const strand = (p, d, L, r0, droop) => {
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const u = k / 6;
          pts.push([p.x + d.x * L * u, p.y + d.y * L * u - droop * L * u * u, p.z + d.z * L * u]);
        }
        geos.push(O.units.tube(pts, (u) => r0 * (1 - 0.85 * u), { segs: 12, sides: 4 }));
      };
      [-1, 1].forEach((sx) => {
        for (let row = 0; row < 4; row++) {
          for (let k = 0; k < 3; k++) {
            headAt(72 + k * 4 + rw.range(-1, 1), sx * (1.65 + row * 0.16), P0);
            const d = V().set(sx, -0.1 - row * 0.12 + rw.range(-0.05, 0.05), 0.45 - k * 0.2 + rw.range(-0.1, 0.1)).normalize();
            strand(P0.clone(), d, rw.range(52, 70) - row * 4, 0.32, 0.12);
          }
        }
        for (let k = 0; k < 3; k++) {
          /* Over the eye, pointing out and forward so they clear the ears. */
          headAt(50 + k * 2.5, sx * (0.42 + k * 0.08), P0);
          strand(P0.clone(), V().set(sx * 0.8, 0.4, 0.55).normalize(), rw.range(18, 26), 0.22, -0.05);
        }
      });
      const wm = new TH.Mesh(O.merge(geos), O.material('stem', { color: 0xf4f0e6, roughness: 0.35,
        trans: { color: 0xffffff, scale: 1, power: 2, ambient: 0.3 } }, ctx));
      head.add(wm);
    }

    /* ---- placing it: on the backdrop's spot (the deck by the porch step), or at its own spot ---- */
    const UP = new TH.Vector3(0, 1, 0);
    const spot = o.perch && ctx.backdrop && ctx.backdrop.spot && ctx.backdrop.spot(o.perch.on, o.perch.x);
    if (spot) {
      const dir = new TH.Vector3().fromArray(spot.dir).applyAxisAngle(UP, o.yaw || 0);
      group.userData.place = { p: new TH.Vector3().fromArray(spot.p), q: new TH.Quaternion().setFromRotationMatrix(
        new TH.Matrix4().makeBasis(V().crossVectors(UP, dir), UP, dir)) };
    } else root.rotation.y = o.heading || 0;

    /* ---- motion: a pure function of time that loops, so print and re-entry show the same pose ---- */
    const self = { group, update, setDetail,
      focus: { center: () => trunk.localToWorld(new TH.Vector3(0, 150, 50)), radius: 0.2 } };
    function setDetail(f) {
      const hi = f > 0.5 && tier !== 'low';
      furred.forEach((p) => { p.hi.visible = hi; p.lo.visible = !hi; });
    }
    /* The plan of one loop: slow blinks every 8-15 s, the ears turning toward sounds now and then (with a quick flick
     * at times), the tail tip curling, and one slow look out to the garden. Timings other than the blink are inferred. */
    const ss = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    let plan = null;
    function build() {
      const rr = O.rng(Math.floor(seed * 1e6) + 29), blinks = [], ear = [[], []], flicks = [];
      let t = rr.range(1.5, 3);
      while (t < 38) { blinks.push({ t0: t, hold: rr.range(0.6, 1.0) }); t += rr.range(8, 15); }
      const loop = Math.max(t, 40);
      ear.forEach((list, i) => {
        for (let u = rr.range(0, 3); u < loop - 2; u += rr.range(2.5, 7)) {
          list.push({ t0: u, yaw: rr() < 0.4 ? rr.range(-0.9, -0.4) * (i ? 1 : -1) : rr.range(-0.15, 0.2) });
        }
        list.push({ t0: loop, yaw: list[0].yaw });
      });
      for (let u = rr.range(4, 9); u < loop - 1; u += rr.range(6, 14)) flicks.push({ t0: u, ear: rr() < 0.5 ? 0 : 1 });
      const look = { t0: rr.range(12, loop - 14), hold: rr.range(4, 7) };
      return { blinks, ear, flicks, look, loop };
    }
    const at = (list, tt) => {
      let i = 0; while (i < list.length - 2 && list[i + 1].t0 <= tt) i++;
      const a = list[i], b = list[i + 1];
      return a.yaw + (b.yaw - a.yaw) * ss(0, 0.35, tt - (b.t0 - 0.35));
    };
    function update(st) {
      const t = st.t || 0;
      if (group.userData.place && !group.userData.placed) {
        group.userData.placed = true;
        root.position.copy(group.userData.place.p).sub(group.position);
        root.quaternion.copy(group.userData.place.q);
      }
      if (!plan) plan = build();
      const tt = ((t % plan.loop) + plan.loop) % plan.loop;
      /* Breathing: the flanks and back rise and fall. */
      const br = Math.sin(t * Math.PI * 2 * BREATH + seed * 6);
      trunk.scale.set(1 + 0.012 * br, 1 + 0.01 * br, 1);
      /* Eyes open (large and wide, CFA-AS-C); a slow blink narrows them shut and holds. */
      let shut = 0;
      plan.blinks.forEach((b) => {
        shut = Math.max(shut, ss(b.t0, b.t0 + 0.3, tt) * (1 - ss(b.t0 + 0.3 + b.hold, b.t0 + 0.7 + b.hold, tt)));
      });
      eyes.forEach((e) => { e.up.rotation.x = -0.78 + 1.16 * shut; e.lo.rotation.x = 0.6 - 0.2 * shut; });
      /* Ears turn on their own, now and then a quick flick. */
      ears.forEach((e, i) => {
        let fl = 0;
        plan.flicks.forEach((f) => {
          if (f.ear === i) fl = Math.max(fl, Math.sin(Math.PI * Math.min(1, Math.max(0, (tt - f.t0) / 0.18))));
        });
        e.rotation.set(-0.25 * fl, at(plan.ear[i], tt), 0);
      });
      /* The tail tip curls slowly and lifts. */
      tip.rotation.set(0, 0.25 * Math.sin(tt * 2 * Math.PI / plan.loop * 3), 0.12 + 0.1 * Math.sin(tt * 2 * Math.PI / plan.loop * 5));
      /* The head settles, and once a loop turns slowly to look out at the garden (-x here) and back. */
      const lo = plan.look, lk = ss(lo.t0, lo.t0 + 1.8, tt) * (1 - ss(lo.t0 + 1.8 + lo.hold, lo.t0 + 3.8 + lo.hold, tt));
      head.rotation.set(0.04 + 0.015 * Math.sin(tt * 2 * Math.PI / plan.loop * 2), -0.55 * lk, 0.04 * lk, 'YXZ');
    }
    return self;
  };
})();
