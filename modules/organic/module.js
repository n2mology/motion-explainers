/* organic: photoreal living things built in code with three.js (flowers, insects, fruit, tissue), in a breeze.
 * Load module.js, then look.js, then the subject files a scene uses (garden.js, coneflower.js, bumblebee.js, ...).
 *
 *   ORGANIC.*  the building blocks: rng, noise, units (blade, tube, lathe, strand), placements (phyllotaxis, scatter),
 *              instanced (instancing with variation), material (presets plus translucency, wind and hooks), strands,
 *              wind. look.js adds the light rig, the post stack and the quality tiers. README.md lists the knobs.
 *   MODULES.organic(el, { subjects, backdrop, stops, wind, pace, quality, from })
 *              a scene of subjects in a breeze. Each stop is a build step that inspects one subject: it settles out
 *              of the wind, the camera eases in, the subject swaps to its close-up detail, and drag and wheel turn
 *              and zoom it. Going back reverses it. The state is a function of the timeline, so seeks replay cleanly.
 */
(function () {
  'use strict';
  window.MODULES = window.MODULES || {};
  const O = window.ORGANIC = window.ORGANIC || {};
  O.subjects = O.subjects || {};
  O.backdrops = O.backdrops || {};
  const T = () => window.THREE;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  O.clamp = clamp;
  O.smooth = smooth;

  /* ---------------- randomness: everything is seeded, so a reload shows the same plant ---------------- */
  O.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    const r = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + (hi - lo) * r();
    r.vary = (v, f) => v * (1 + (r() * 2 - 1) * f);
    r.sign = () => (r() < 0.5 ? -1 : 1);
    r.gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
    r.shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
      return arr;
    };
    return r;
  };

  function hash3(x, y, z) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  /* Smooth value noise in [0, 1], and a few octaves of it. */
  O.noise = function (x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const f = (v) => v * v * (3 - 2 * v), u = f(x - xi), v = f(y - yi), w = f(z - zi);
    const L = (a, b, t) => a + (b - a) * t;
    const c = (i, j, k) => hash3(xi + i, yi + j, zi + k);
    return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v),
      L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
  };
  O.fbm = function (x, y, z, oct = 4) {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { s += a * O.noise(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };

  /* ---------------- wind: one field, the same in JavaScript and in GLSL ----------------
   * lean(x, z, t) is the sideways lean (tip offset per unit of height) of something rooted at (x, z): a steady push
   * that breathes, gusts that travel downwind, and a little flutter across the wind. */
  O.wind = function (o = {}) {
    const d = o.dir || [1, 0.35], dl = Math.hypot(d[0], d[1]) || 1;
    const w = {
      dir: [d[0] / dl, d[1] / dl], strength: o.strength ?? 0.07, gust: o.gust ?? 0.8, speed: o.speed ?? 1, t: 0,
      uniforms: { uWind: { value: null }, uWindT: { value: null } },
    };
    w.sync = function (t) {
      w.t = t;
      const V4 = T().Vector4, V2 = T().Vector2;
      if (!w.uniforms.uWind.value) { w.uniforms.uWind.value = new V4(); w.uniforms.uWindT.value = new V2(); }
      w.uniforms.uWind.value.set(w.dir[0], w.dir[1], w.strength, w.gust);
      w.uniforms.uWindT.value.set(t, w.speed);
    };
    w.lean = function (x, z, t = w.t) {
      const dx = w.dir[0], dz = w.dir[1], qx = -dz, qz = dx, s = x * dx + z * dz;
      const ph = t * w.speed - s * 0.9;
      const base = w.strength * (0.6 + 0.25 * Math.sin(ph * 1.3) + 0.15 * Math.sin(ph * 2.9 + 1.7));
      const g = Math.max(Math.sin(ph * 0.31) * Math.sin(ph * 0.17 + 2.1), 0);
      const gust = w.gust * w.strength * 2.2 * g * g;
      const fl = w.strength * 0.35 * Math.sin(t * 3.1 + (x * qx + z * qz) * 7.0 + s * 3.0) * (0.5 + g);
      return [dx * (base + gust) + qx * fl, dz * (base + gust) + qz * fl];
    };
    /* Where the tip of a unit of height L rooted at (x, z) goes, and how far it tilts: the CPU twin of the shader bend. */
    w.bend = function (x, z, L, weight = 1, flex = 1, seed = 0) {
      const l = w.lean(x + seed * 0.37, z + seed * 0.37);
      const k = weight * flex * (0.75 + 0.5 * seed), ox = l[0] * k * L, oz = l[1] * k * L;
      return { x: ox, z: oz, y: -0.5 * (ox * ox + oz * oz) / Math.max(L, 1e-4), tx: 2 * l[0] * k, tz: 2 * l[1] * k };
    };
    w.sync(0);
    return w;
  };
  O.GLSL_WIND = [
    'uniform vec4 uWind; uniform vec2 uWindT;',
    'vec2 orgWindLean(vec2 p) {',
    '  vec2 d = uWind.xy; vec2 q = vec2(-d.y, d.x); float s = dot(p, d); float t = uWindT.x;',
    '  float ph = t * uWindT.y - s * 0.9;',
    '  float base = uWind.z * (0.6 + 0.25 * sin(ph * 1.3) + 0.15 * sin(ph * 2.9 + 1.7));',
    '  float g = max(sin(ph * 0.31) * sin(ph * 0.17 + 2.1), 0.0);',
    '  float gust = uWind.w * uWind.z * 2.2 * g * g;',
    '  float fl = uWind.z * 0.35 * sin(t * 3.1 + dot(p, q) * 7.0 + s * 3.0) * (0.5 + g);',
    '  return d * (base + gust) + q * fl;',
    '}',
  ].join('\n');

  /* Bump from a procedural height h (any float the hook computes): three's derivative trick, on the view-space normal. */
  const GLSL_BUMP = [
    'vec3 orgBump(vec3 n, float h, float k) {',
    '  vec3 sp = -vViewPosition; vec3 dpx = dFdx(sp); vec3 dpy = dFdy(sp);',
    '  float hx = dFdx(h); float hy = dFdy(h);',
    '  vec3 r1 = cross(dpy, n); vec3 r2 = cross(n, dpx); float det = dot(dpx, r1);',
    '  vec3 g = sign(det) * (hx * r1 + hy * r2);',
    '  return normalize(abs(det) * n - k * g);',
    '}',
    'float orgHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float orgNoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(orgHash(i), orgHash(i + vec2(1, 0)), f.x), mix(orgHash(i + vec2(0, 1)), orgHash(i + vec2(1, 1)), f.x), f.y);',
    '}',
  ].join('\n');

  /* ---------------- materials ----------------
   * O.material(preset, opts, ctx) -> a MeshPhysicalMaterial with:
   *   trans: { color, scale, power, distort, ambient }  light through thin tissue (petal, wing, hair) from ctx.look's backlight
   *   wind:  { height, flex }  bends the unit from its root (object origin) along +Y by the shared wind field
   *   hooks: { pars, color, rough, normal } GLSL run in the fragment shader; they see vUv0 (uv), vSeed (0..1 per
   *          instance or mesh), vOrgP (object-space position) and can set orgThick (how much light passes) and
   *          call orgBump(normal, height, strength), orgNoise(vec2).
   *   instanced: true when the mesh is an InstancedMesh made by O.instanced (reads its aSeed attribute); O.instanced
   *          sets it on the material itself, so you only need it for a mesh built another way (O.merge with seeds). */
  const PRESETS = {
    petal: { roughness: 0.55, sheen: 0.6, sheenRoughness: 0.45, side: 2, trans: { scale: 1.4, power: 2.5, distort: 0.25, ambient: 0.12 } },
    velvet: { roughness: 0.8, sheen: 1, sheenRoughness: 0.35 },
    wet: { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 },
    waxy: { roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4, side: 2,
      trans: { scale: 0.6, power: 3, distort: 0.3, ambient: 0.05 } },
    sac: { roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15, transmission: 1, thickness: 0.004, ior: 1.36,
      trans: { scale: 1.2, power: 2, distort: 0.4, ambient: 0.2 } },
    chitin: { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 },
    film: { roughness: 0.12, transmission: 0.92, thickness: 0.00002, ior: 1.4, iridescence: 0.7, iridescenceIOR: 1.33,
      iridescenceThicknessRange: [180, 460], side: 2, transparent: true },
    hair: { roughness: 0.55, sheen: 0.5, sheenRoughness: 0.5, vertexColors: true,
      trans: { scale: 1.8, power: 2, distort: 0.5, ambient: 0.1 } },
    stem: { roughness: 0.6, trans: { scale: 0.5, power: 3, distort: 0.3, ambient: 0.04 } },
    matte: { roughness: 0.9 },
  };
  O.PRESETS = PRESETS;

  O.material = function (preset, opts = {}, ctx = {}) {
    const TH = T(), base = Object.assign({}, PRESETS[preset] || {}, opts);
    const trans = base.trans === false ? null : base.trans && Object.assign({}, base.trans, opts.trans || {});
    const { wind, hooks = {}, instanced } = base;
    ['trans', 'wind', 'hooks', 'instanced', 'side', 'seed'].forEach((k) => delete base[k]);
    const tier = (ctx.look && ctx.look.tier) || 'mid';
    if (tier === 'low') {
      /* No transmission pass on a slow machine: tissue reads through the cheap translucency instead. */
      if (base.transmission && preset === 'film') { base.transmission = 0; base.opacity = 0.32; }
      else if (base.transmission) base.transmission = 0;
      delete base.iridescence;
    }
    const side = (PRESETS[preset] || {}).side ?? opts.side;
    /* three's sheenColor defaults to black, which turns sheen off: tint it with the base colour unless one is given. */
    if (base.sheen && base.sheenColor == null) base.sheenColor = base.color ?? 0xffffff;
    const m = new TH.MeshPhysicalMaterial(base);
    if (side === 2) m.side = TH.DoubleSide;
    const U = {
      uSeed: { value: opts.seed ?? 0 },
      uTrans: { value: new TH.Vector4() },
      uTransColor: { value: new TH.Color(1, 1, 1) },
      uBend: { value: wind ? wind.height : 1 },
      uFlex: { value: wind ? (wind.flex ?? 1) : 0 },
    };
    if (trans) {
      U.uTrans.value.set(trans.ambient ?? 0.1, trans.distort ?? 0.3, trans.power ?? 2.5, trans.scale ?? 1);
      U.uTransColor.value.set(trans.color || base.color || 0xffffff);
    }
    m.userData.organic = U;
    const shared = ctx.look ? ctx.look.uniforms : {};
    const windU = ctx.wind ? ctx.wind.uniforms : {};
    const weight = ctx.windWeight || { value: 1 };
    /* O.instanced marks the material too, so a forgotten instanced: true can't leave every unit one colour. */
    const inst = () => !!(instanced || m.userData.orgInstanced);
    m.customProgramCacheKey = () => [preset, !!trans, !!wind, inst(), hooks.pars, hooks.color, hooks.rough, hooks.normal].join('|');
    m.userData.orgUniforms = Object.assign({}, U, windU, { uWindW: weight });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, shared, windU, { uWindW: weight });
      sh.defines = Object.assign(sh.defines || {}, trans ? { ORG_TRANS: '' } : {}, wind ? { ORG_WIND: '' } : {},
        inst() ? { ORG_ASEED: '' } : {});
      sh.vertexShader = patchVertex(sh.vertexShader);
      sh.fragmentShader = patchFragment(sh.fragmentShader, hooks);
    };
    return m;
  };

  /* The shadow pass draws with its own material: give a wind-bent mesh a depth material that bends the same way. */
  O.windDepth = function (mesh, mat) {
    const TH = T(), d = new TH.MeshDepthMaterial({ depthPacking: TH.RGBADepthPacking });
    d.customProgramCacheKey = () => 'orgdepth|' + mesh.isInstancedMesh;
    d.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, mat.userData.orgUniforms);
      sh.defines = Object.assign(sh.defines || {}, { ORG_WIND: '' }, mesh.isInstancedMesh ? { ORG_ASEED: '' } : {});
      sh.vertexShader = patchVertex(sh.vertexShader);
    };
    mesh.customDepthMaterial = d;
    return d;
  };

  const VERT_PARS = [
    'varying float vSeed; varying vec3 vOrgP; varying vec2 vOrgUv;',
    '#ifdef ORG_ASEED', 'attribute float aSeed;', '#endif',
    'uniform float uSeed; uniform float uBend; uniform float uFlex; uniform float uWindW;',
    '#ifdef ORG_WIND', O.GLSL_WIND, '#endif',
  ].join('\n');
  const VERT_PROJECT = [
    '#ifdef ORG_ASEED', 'float orgSeed = aSeed;', '#else', 'float orgSeed = uSeed;', '#endif',
    'vSeed = orgSeed; vOrgP = position; vOrgUv = uv;',
    'vec4 mvPosition = vec4(transformed, 1.0);',
    '#ifdef USE_INSTANCING', 'mvPosition = instanceMatrix * mvPosition;', '#endif',
    '#ifdef ORG_WIND',
    '{',
    '  mat4 orgM = modelMatrix;',
    '  #ifdef USE_INSTANCING', '  orgM = modelMatrix * instanceMatrix;', '  #endif',
    '  vec3 root = (orgM * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tip = (orgM * vec4(0.0, uBend, 0.0, 1.0)).xyz;',
    '  float L = max(length(tip - root), 1e-5); vec3 ax = (tip - root) / L;',
    '  vec4 wp = modelMatrix * mvPosition;',
    '  float h = clamp(dot(wp.xyz - root, ax) / L, 0.0, 1.0);',
    '  vec2 lean = orgWindLean(root.xz + orgSeed * 0.37) * uWindW * uFlex * (0.75 + 0.5 * orgSeed);',
    '  vec2 off = lean * h * h * L;',
    '  wp.xz += off; wp.y -= 0.5 * dot(off, off) / L;',
    '  mvPosition = viewMatrix * wp;',
    '}',
    '#else', 'mvPosition = modelViewMatrix * mvPosition;', '#endif',
    'gl_Position = projectionMatrix * mvPosition;',
  ].join('\n');
  function patchVertex(src) {
    return src.replace('#include <common>', '#include <common>\n' + VERT_PARS)
      .replace('#include <project_vertex>', VERT_PROJECT);
  }
  function patchFragment(src, hooks) {
    const pars = [
      'varying float vSeed; varying vec3 vOrgP; varying vec2 vOrgUv; uniform vec4 uTrans; uniform vec3 uTransColor;',
      'uniform vec3 uBackDirV; uniform vec3 uBackColor;', GLSL_BUMP, hooks.pars || '',
    ].join('\n');
    const trans = [
      '#ifdef ORG_TRANS',
      '{',
      '  vec3 tL = normalize(uBackDirV + normal * uTrans.y);',
      '  float tD = pow(clamp(dot(geometryViewDir, -tL), 0.0, 1.0), uTrans.z) * uTrans.w;',
      /* back: how far the sun is behind this side of the tissue. The ambient part only passes when it is, so a
       * front-lit petal keeps its shading and a backlit one glows, most where it is thin (orgThick). */
      '  float back = smoothstep(-0.15, 0.7, -dot(normal, uBackDirV));',
      '  reflectedLight.directDiffuse += diffuseColor.rgb * uTransColor * uBackColor * (tD + uTrans.x * back) * orgThick;',
      '}',
      '#endif',
    ].join('\n');
    return src.replace('#include <common>', '#include <common>\n' + pars)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat orgThick = 1.0; vec2 vUv0 = vOrgUv;\n' + (hooks.color || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (hooks.rough || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (hooks.normal || ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + trans);
  }

  /* ---------------- units: one part, modelled in code ----------------
   * blade: a ribbon along +Y that bends toward +Z (petals, leaves, grass, bracts, spines, wings).
   *   { length, width(u), bend(u) (radians, cumulative), cup(v, u) (sideways curl, v in -1..1), tip(v) (where each
   *     column ends, 0..1: notches), twist(u), segs, cols }  -> BufferGeometry with uv (u along, v across). */
  O.units = {};
  O.units.blade = function (o) {
    const TH = T(), segs = o.segs || 12, cols = o.cols || 6, L = o.length || 1;
    const width = o.width || ((u) => 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)));
    const bend = o.bend || (() => 0), cup = o.cup || (() => 0), tip = o.tip || (() => 1), twist = o.twist || (() => 0);
    /* The spine: integrate the bend so the blade keeps its length. */
    const N = 200, spine = [[0, 0]];
    for (let i = 1; i <= N; i++) {
      const u = (i - 0.5) / N, a = bend(u), [y, z] = spine[i - 1];
      spine.push([y + Math.cos(a) * L / N, z + Math.sin(a) * L / N]);
    }
    const at = (u) => {
      const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), r = f - i;
      return [spine[i][0] + (spine[i + 1][0] - spine[i][0]) * r, spine[i][1] + (spine[i + 1][1] - spine[i][1]) * r, bend(u)];
    };
    const pos = [], uvs = [], idx = [];
    for (let s = 0; s <= segs; s++) {
      for (let c = 0; c <= cols; c++) {
        const v = (c / cols) * 2 - 1, u = (s / segs) * tip(v), [y, z, a] = at(u), tw = twist(u);
        const half = width(u) * 0.5 * L, x0 = v * half, cz = cup(v, u) * L;
        /* Across: x, turned by the twist; the cup lifts along the blade normal (perpendicular to the spine). */
        const nx = 0, ny = -Math.sin(a), nz = Math.cos(a);
        const x = x0 * Math.cos(tw), lift = cz + x0 * Math.sin(tw);
        pos.push(x + nx * lift, y + ny * lift, z + nz * lift);
        uvs.push(u, c / cols);
      }
    }
    for (let s = 0; s < segs; s++) {
      for (let c = 0; c < cols; c++) {
        const a = s * (cols + 1) + c, b = a + cols + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  /* tube: a tube along a list of points with a radius that changes along it: radius(u), and an optional squash. */
  O.units.tube = function (points, radius, o = {}) {
    const TH = T(), segs = o.segs || 24, sides = o.sides || 10;
    const curve = points.isCurve ? points : new TH.CatmullRomCurve3(points.map((p) => new TH.Vector3().fromArray(p)));
    const frames = curve.computeFrenetFrames(segs, false), pos = [], uvs = [], idx = [], P = new TH.Vector3();
    for (let s = 0; s <= segs; s++) {
      const u = s / segs, r = typeof radius === 'function' ? radius(u) : radius;
      curve.getPointAt(u, P);
      const Nn = frames.normals[s], B = frames.binormals[s], sq = o.squash ? o.squash(u) : 1;
      for (let j = 0; j <= sides; j++) {
        const th = (j / sides) * Math.PI * 2, cs = Math.cos(th) * r, sn = Math.sin(th) * r * sq;
        pos.push(P.x + Nn.x * cs + B.x * sn, P.y + Nn.y * cs + B.y * sn, P.z + Nn.z * cs + B.z * sn);
        uvs.push(u, j / sides);
      }
    }
    for (let s = 0; s < segs; s++) {
      for (let j = 0; j < sides; j++) {
        const a = s * (sides + 1) + j, b = a + sides + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  /* lathe: a body of revolution from [radius, y] pairs, with an optional bulge(u, angle) to break the symmetry. */
  O.units.lathe = function (profile, o = {}) {
    const TH = T(), g = new TH.LatheGeometry(profile.map(([r, y]) => new TH.Vector2(Math.max(r, 1e-5), y)), o.sides || 24);
    if (o.bulge) {
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = o.bulge(uv.getY(i), a);
        p.setX(i, x * k); p.setZ(i, z * k);
      }
      g.computeVertexNormals();
    }
    return g;
  };

  /* strand: a hair of unit length along +Y, tapered, with a slight curve and root-to-tip colour (vertex colours). */
  O.units.strand = function (o = {}) {
    const TH = T(), segs = o.segs || 4, sides = o.sides || 3, curl = o.curl ?? 0.25, taper = o.taper ?? 0.12;
    const root = new TH.Color(o.root ?? 0x555555), tipc = new TH.Color(o.tip ?? 0xffffff), C = new TH.Color();
    const pos = [], col = [], uvs = [], idx = [];
    for (let s = 0; s <= segs; s++) {
      const u = s / segs, r = 0.5 * (1 - (1 - taper) * u), x = curl * u * u;
      C.copy(root).lerp(tipc, Math.pow(u, 0.6));
      for (let j = 0; j < sides; j++) {
        const th = (j / sides) * Math.PI * 2;
        pos.push(x + Math.cos(th) * r, u, Math.sin(th) * r);
        col.push(C.r, C.g, C.b);
        uvs.push(u, j / sides);
      }
    }
    for (let s = 0; s < segs; s++) {
      for (let j = 0; j < sides; j++) {
        const a = s * sides + j, b = s * sides + (j + 1) % sides;
        idx.push(a, a + sides, b, b, a + sides, b + sides);
      }
    }
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new TH.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new TH.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  /* merge: geometries (each with position, normal, uv, index) into one, with a per-part seed in aSeed, so many
   * different parts (each petal its own shape) draw at once. seeds[i] is part i's seed; use with instanced: true. */
  O.merge = function (geos, seeds) {
    const TH = T(), P = [], N = [], UV = [], S = [], I = [];
    let base = 0;
    geos.forEach((g, k) => {
      const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i));
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        S.push(seeds ? seeds[k] : k / geos.length);
      }
      const ix = g.index;
      for (let i = 0; i < (ix ? ix.count : p.count); i++) I.push(base + (ix ? ix.getX(i) : i));
      base += p.count;
    });
    const g = new TH.BufferGeometry();
    g.setAttribute('position', new TH.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new TH.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new TH.Float32BufferAttribute(UV, 2));
    g.setAttribute('aSeed', new TH.Float32BufferAttribute(S, 1));
    g.setIndex(I);
    return g;
  };

  /* ---------------- placements ---------------- */
  /* orient: +Y to the normal n, turned by spin about it, after leaning by tilt (radians) in the unit's own frame. */
  O.orient = function (n, spin = 0, tilt = 0, out) {
    const TH = T(), q = out || new TH.Quaternion(), N = new TH.Vector3().fromArray(n).normalize();
    q.setFromUnitVectors(new TH.Vector3(0, 1, 0), N);
    if (spin) q.multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 1, 0), spin));
    if (tilt) q.multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1, 0, 0), tilt));
    return q;
  };
  /* phyllotaxis: n points in golden-angle spirals on a disc or dome of radius R; height(r01) and its slope give the
   * surface. Point i has r (0 centre .. 1 rim), angle a, position p and normal n. */
  O.phyllotaxis = function (n, o = {}) {
    const R = o.radius || 1, h = o.height || (() => 0), ga = Math.PI * (3 - Math.sqrt(5)), out = [];
    for (let i = 0; i < n; i++) {
      const r = Math.sqrt((i + 0.5) / n), a = i * ga + (o.turn || 0), x = Math.cos(a), z = Math.sin(a);
      const y = h(r), e = 1e-3, dy = (h(Math.min(1, r + e)) - h(Math.max(0, r - e))) / (2 * e) / R;
      const nl = Math.hypot(dy, 1);
      out.push({ i, r, a, p: [x * r * R, y, z * r * R], n: [-x * dy / nl, 1 / nl, -z * dy / nl] });
    }
    return out;
  };
  /* scatter: n points on a geometry's surface, area-weighted, with normals and uv; keep(p, n, uv) can thin them. */
  O.scatter = function (geo, n, rnd, keep) {
    const TH = T(), pos = geo.attributes.position, uv = geo.attributes.uv, ix = geo.index;
    const tri = ix ? ix.count / 3 : pos.count / 3, idx = (k) => (ix ? ix.getX(k) : k), areas = [];
    const A = new TH.Vector3(), B = new TH.Vector3(), C = new TH.Vector3(), E = new TH.Vector3(), F = new TH.Vector3();
    let total = 0;
    for (let t = 0; t < tri; t++) {
      A.fromBufferAttribute(pos, idx(3 * t)); B.fromBufferAttribute(pos, idx(3 * t + 1)); C.fromBufferAttribute(pos, idx(3 * t + 2));
      total += E.subVectors(B, A).cross(F.subVectors(C, A)).length() * 0.5;
      areas.push(total);
    }
    const out = [];
    let guard = n * 8;
    while (out.length < n && guard-- > 0) {
      const x = rnd() * total;
      let lo = 0, hi = tri - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (areas[mid] < x) lo = mid + 1; else hi = mid; }
      const a = idx(3 * lo), b = idx(3 * lo + 1), c = idx(3 * lo + 2);
      let s = rnd(), t = rnd();
      if (s + t > 1) { s = 1 - s; t = 1 - t; }
      A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); C.fromBufferAttribute(pos, c);
      const p = A.clone().multiplyScalar(1 - s - t).addScaledVector(B, s).addScaledVector(C, t);
      const nn = E.subVectors(B, A).cross(F.subVectors(C, A)).normalize().toArray();
      const u = uv ? [uv.getX(a) * (1 - s - t) + uv.getX(b) * s + uv.getX(c) * t,
        uv.getY(a) * (1 - s - t) + uv.getY(b) * s + uv.getY(c) * t] : [0, 0];
      const pt = { p: p.toArray(), n: nn, uv: u };
      if (!keep || rnd() < keep(pt)) out.push(pt);
    }
    return out;
  };

  /* ---------------- instancing with variation ----------------
   * items: [{ p, n | q, spin, tilt, s (number or [x, y, z]), c (colour), seed (0..1) }]. Each instance gets its own
   * matrix, colour and seed (aSeed, which the material's hooks read as vSeed). mesh.userData.full is the count;
   * O.showFraction(mesh, f) draws the first f of them (items come shuffled, so a fraction thins evenly). */
  O.instanced = function (geo, mat, items) {
    const TH = T(), n = items.length, g = geo.attributes.aSeed ? geo.clone() : geo;
    const m = new TH.InstancedMesh(g, mat, Math.max(1, n)), M = new TH.Matrix4(), q = new TH.Quaternion();
    if (mat.userData) mat.userData.orgInstanced = true;
    const P = new TH.Vector3(), S = new TH.Vector3(), C = new TH.Color(), seeds = new Float32Array(Math.max(1, n));
    items.forEach((it, i) => {
      P.fromArray(it.p);
      if (it.q) q.copy(it.q); else O.orient(it.n || [0, 1, 0], it.spin || 0, it.tilt || 0, q);
      const s = it.s ?? 1;
      if (Array.isArray(s)) S.fromArray(s); else S.setScalar(s);
      M.compose(P, q, S);
      m.setMatrixAt(i, M);
      if (it.c !== undefined) m.setColorAt(i, Array.isArray(it.c) ? C.setRGB(it.c[0], it.c[1], it.c[2]) : C.set(it.c));
      seeds[i] = it.seed ?? ((i * 0.618034) % 1);
    });
    g.setAttribute('aSeed', new TH.InstancedBufferAttribute(seeds, 1));
    m.count = n;
    m.userData.full = n;
    m.frustumCulled = false;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  O.showFraction = function (mesh, f) {
    const n = Math.round((mesh.userData.full || 0) * clamp(f, 0, 1));
    mesh.count = n;
    mesh.visible = n > 0;
  };

  /* strands: hairs on surface points (from O.scatter). o: { length, lengthVar, width, lean (0 upright .. 1 flat),
   * comb(pt) -> [x, y, z] direction they lie toward, color(pt) -> colour, root, tip, curl, seed, material opts } */
  O.strands = function (points, o, ctx) {
    const TH = T(), rnd = O.rng(o.seed || 7), L = o.length || 0.001, W = o.width || L * 0.06;
    const geo = O.units.strand({ root: o.root ?? 0x444444, tip: o.tip ?? 0xffffff, curl: o.curl ?? 0.25, segs: o.segs || 4 });
    const N = new TH.Vector3(), Cb = new TH.Vector3(), items = points.map((pt) => {
      N.fromArray(pt.n);
      if (o.comb) { Cb.fromArray(o.comb(pt)); Cb.addScaledVector(N, -Cb.dot(N)).normalize(); } else Cb.set(0, 0, 0);
      const lean = clamp((o.lean ?? 0.4) + rnd.gauss() * 0.12, 0, 0.95);
      N.multiplyScalar(1 - lean).addScaledVector(Cb, lean).normalize();
      const len = L * (1 + rnd.gauss() * (o.lengthVar ?? 0.18));
      return { p: pt.p, n: N.toArray(), spin: rnd() * 6.283, s: [W, Math.max(len, L * 0.3), W], c: o.color ? o.color(pt) : 0xffffff,
        seed: rnd() };
    });
    rnd.shuffle(items);
    const mat = O.material('hair', Object.assign({ instanced: true }, o.material || {}), ctx);
    const mesh = O.instanced(geo, mat, items);
    mesh.castShadow = o.castShadow ?? false;
    return mesh;
  };

  /* ---------------- quality tiers ----------------
   * low: no transmission, no AO, no depth of field, fewer hairs; mid: the default; high: more of everything.
   * ?q=low|mid|high forces one; otherwise look.js measures a few frames at load. */
  O.TIERS = {
    low: { ratio: 0.75, samples: 0, shadow: 1024, hair: 0.35, ao: false, dof: false, bloom: 3 },
    mid: { ratio: 1, samples: 4, shadow: 2048, hair: 0.7, ao: true, dof: true, bloom: 5 },
    high: { ratio: 1.5, samples: 4, shadow: 4096, hair: 1, ao: true, dof: true, bloom: 6 },
  };
  O.forcedTier = function () {
    const q = new URLSearchParams(location.search).get('q');
    return O.TIERS[q] ? q : null;
  };

  /* ---------------- camera views ----------------
   * A view is { target: [x, y, z], dist, az, el (radians), fov }. Between two views the camera swings along the
   * sphere and its distance changes on a log scale, which reads as an ease in rather than a fly-through. */
  O.lerpView = function (a, b, t) {
    const L = (x, y) => x + (y - x) * t, da = ((b.az - a.az + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return {
      target: a.target.map((v, i) => L(v, b.target[i])),
      dist: Math.exp(L(Math.log(a.dist), Math.log(b.dist))),
      az: a.az + da * t, el: L(a.el, b.el), fov: L(a.fov, b.fov), focus: L(a.focus ?? a.dist, b.focus ?? b.dist),
    };
  };
  O.applyView = function (cam, v) {
    const ce = Math.cos(v.el);
    cam.position.set(v.target[0] + v.dist * ce * Math.sin(v.az), v.target[1] + v.dist * Math.sin(v.el),
      v.target[2] + v.dist * ce * Math.cos(v.az));
    cam.lookAt(v.target[0], v.target[1], v.target[2]);
    if (cam.fov !== v.fov) { cam.fov = v.fov; cam.updateProjectionMatrix(); }
  };

  /* ---------------- the scene module ----------------
   * subjects: [{ type: 'coneflower', id, at: [x, y, z], ...options for that subject }]; a subject with on: <id> rides
   *           on that subject (a bee on a flower) and settles with it; visit: <id> lets it fly to a second subject that
 *           offers surface() (the bee to the maypop).
   * backdrop: { type: 'garden', ... } (optional)
   * views:    { wide: view } the arrival view, and stops: [{ subject: id, view, seconds?, ease? }] one build step each.
   *           A stop with no subject inspects nothing; with links: true the inspect layer draws the visits on it.
   * wind:     ORGANIC.wind options. pace: { seconds, ease } for the ease into an inspected subject.
   * quality:  'auto' | 'low' | 'mid' | 'high' (?q= overrides).
   * printTime: the breeze time (seconds) a print or PDF freezes at, so every export shows the same pose (default 6).
   * inspect:  { about, links } the inspect layer's names and sourced pairings (layer.js). */
  MODULES.organic = function (el, opts = {}) {
    const TH = T(), from = opts.from || 0, stops = opts.stops || [], pace = Object.assign({ seconds: 3.2, ease: 'power2.inOut' },
      opts.pace || {});
    const wrap = document.createElement('div');
    wrap.className = 'organic-wrap';
    el.appendChild(wrap);
    if (!document.getElementById('organic-css')) {
      const st = document.createElement('style');
      st.id = 'organic-css';
      st.textContent = '.organic-wrap { position: absolute; inset: 0; }'
        + ' .organic-wrap canvas, .organic-wrap img { display: block; width: 100%; height: 100%; }'
        + ' .organic-wrap canvas { touch-action: none; }';
      document.head.appendChild(st);
    }
    const R = new TH.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: !!DECK.PRINT,
      powerPreference: 'high-performance' });
    wrap.appendChild(R.domElement);
    const scene = new TH.Scene(), cam = new TH.PerspectiveCamera(30, 16 / 9, 0.004, 60);
    const wind = O.wind(opts.wind || {});
    const look = O.look(R, scene, cam, { quality: opts.quality, light: opts.light || {} });
    const ctx = { look, wind, scene, rng: O.rng(opts.seed || 1) };

    /* Subjects and the backdrop. A subject returns { group, update(state), setDetail(f), focus } (see README). */
    const subs = {}, list = [];
    if (opts.backdrop && O.backdrops[opts.backdrop.type]) {
      const b = O.backdrops[opts.backdrop.type](Object.assign({ windWeight: { value: 1 } }, ctx), opts.backdrop);
      scene.add(b.group);
      /* Subjects may ask the backdrop for a spot (the lizard on the porch rail). */
      ctx.backdrop = b;
      list.push({ id: '_backdrop', s: b, weight: b.windWeight || { value: 1 }, rider: null, opts: {} });
    }
    (opts.subjects || []).forEach((so, i) => {
      const make = O.subjects[so.type];
      if (!make) throw new Error('organic: no subject called ' + so.type + ' (load its file after module.js)');
      const weight = { value: 1 }, s = make(Object.assign({}, ctx, { windWeight: weight, rng: O.rng((opts.seed || 1) * 97 + i) }), so);
      s.group.position.fromArray(so.at || [0, 0, 0]);
      if (so.turn) s.group.rotation.y = so.turn;
      const rec = { id: so.id || so.type + i, s, weight, on: so.on || null, opts: so };
      subs[rec.id] = rec;
      list.push(rec);
    });
    list.forEach((rec) => {
      const host = rec.on && subs[rec.on];
      if (host && host.s.mount) host.s.mount(rec.s, rec.opts);
      else scene.add(rec.s.group);
      /* A rider may also visit a second subject (the bee flies to the maypop): it gets that subject's surface. */
      const away = rec.opts.visit && subs[rec.opts.visit];
      if (away && away.s.surface) rec.s.visit = { surface: away.s.surface, head: away.s.head };
    });
    look.build();

    /* The inspect layer (layer.js): a plain card per stop naming the subject and who visits whom. */
    if (opts.inspect && !O.layer) throw new Error('organic: opts.inspect needs layer.js (load it after module.js)');
    const layer = opts.inspect ? O.layer(wrap, opts.inspect, { stops, from }) : null;

    /* The view for a timeline position v (0 = wide, k = stop k), and how inspected each subject is. */
    const views = [opts.views && opts.views.wide || { target: [0, 0.4, 0], dist: 2.2, az: 0, el: 0.25, fov: 30 }]
      .concat(stops.map((s) => s.view));
    const clock = { v: 0 }, user = { az: 0, el: 0, zoom: 1, vaz: 0 };
    function inspected(rec, v) {
      let w = 0;
      stops.forEach((s, k) => {
        /* A stop inspects its subject, the subject's host and riders, and a visitor and the subject it visits. */
        if (!s.subject) return;
        const sub = subs[s.subject], rider = sub && (sub.on === rec.id || sub.opts.visit === rec.id);
        if (s.subject !== rec.id && s.subject !== rec.on && s.subject !== rec.opts.visit && !rider) return;
        w = Math.max(w, 1 - clamp(Math.abs(v - (k + 1)), 0, 1));
      });
      return w;
    }
    /* A view's target may name a subject: the camera then follows it (a bee walking on a flower). A subject whose
     * focus has follow() picks its own target and may ask for span metres of the scene in frame, eased by out (0-1):
     * the bee's flights, so the camera pulls back instead of whipping after it. */
    const resolve = (vw) => {
      const f = typeof vw.target === 'string' && subs[vw.target] && subs[vw.target].s.focus;
      if (!f) return vw;
      if (!f.follow) return Object.assign({}, vw, { target: f.center().toArray() });
      const g = f.follow(), need = g.span / (2 * Math.tan((vw.fov || 30) * Math.PI / 360));
      return Object.assign({}, vw, { target: g.target, dist: vw.dist * Math.pow(Math.max(1, need / vw.dist), g.out) });
    };
    let atStop = 0;
    function frame() {
      const v = DECK.PRINT ? stops.length : clock.v, k = clamp(Math.floor(v), 0, Math.max(0, views.length - 2));
      list.forEach((rec) => {
        const w = rec.id === '_backdrop' ? 0 : inspected(rec, v);
        rec.weight.value = 1 - smooth(0, 0.7, w);
        if (rec.s.setDetail) rec.s.setDetail(smooth(0.82, 1, w), look.tierSpec);
      });
      list.forEach((rec) => rec.s.update && rec.s.update({ t: wind.t, wind, cam, inspected: inspected(rec, v) }));
      scene.updateMatrixWorld();
      const view = views.length > 1 ? O.lerpView(resolve(views[k]), resolve(views[Math.min(k + 1, views.length - 1)]), v - k)
        : Object.assign({ focus: views[0].dist }, resolve(views[0]));
      /* Turn and zoom from the viewer only count while a subject is inspected, and fade with it. They reset when the
       * nearest stop changes (in either direction), so each stop opens at its own view. */
      if (Math.round(v) !== atStop) { atStop = Math.round(v); user.az = 0; user.el = 0; user.zoom = 1; }
      const inspect = stops.length ? clamp(1 - Math.abs(v - Math.round(v)) * 2, 0, 1) * (Math.round(v) > 0 ? 1 : 0) : 0;
      view.az += user.az * inspect;
      view.el = clamp(view.el + user.el * inspect, -0.3, 1.3);
      view.dist *= Math.pow(user.zoom, inspect);
      view.focus *= Math.pow(user.zoom, inspect);
      O.applyView(cam, view);
      /* Keep the whole inspected subject inside the sharp band, fading with the inspect weight. */
      const st = stops[Math.round(v) - 1], fs = st && subs[st.subject] && subs[st.subject].s.focus;
      look.render(view.focus, fs ? (fs.radius || 0) * inspect : 0);
      if (layer) layer.update(v, project);
      if (still) still.src = R.domElement.toDataURL('image/png');
    }

    /* A subject's place on the 1600 x 900 stage (its focus centre), or null if it has none or is behind the camera. */
    const P = new TH.Vector3();
    const project = (id) => {
      const f = subs[id] && subs[id].s.focus;
      if (!f || !f.center) return null;
      P.copy(f.center()).project(cam);
      return P.z < 1 ? [(P.x + 1) * 800, (1 - P.y) * 450] : null;
    };

    let W = 0, H = 0;
    function layout() {
      const w = wrap.clientWidth || 1600, h = wrap.clientHeight || 900;
      let screen = 1;
      try { screen = (DECK.tools && DECK.tools.scale && DECK.tools.scale()) || 1; } catch (e) { screen = 1; }
      const ratio = clamp(screen * (window.devicePixelRatio || 1), 0.5, 2) * look.tierSpec.ratio;
      if (w === W && h === H && ratio === R.getPixelRatio()) return;
      W = w; H = h;
      R.setPixelRatio(ratio);
      R.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      look.setSize(Math.round(w * ratio), Math.round(h * ratio));
    }

    let still = null;
    if (DECK.PRINT) {
      still = document.createElement('img');
      still.alt = '';
      R.domElement.style.display = 'none';
      wrap.appendChild(still);
      const prev = DECK.onPrint;
      DECK.onPrint = () => { if (prev) prev(); layout(); frame(); };
    }
    layout();
    wind.sync(opts.printTime ?? 6);
    frame();

    /* Drag turns and the wheel zooms an inspected subject; a throw keeps turning and slows down. */
    DECK.drag(R.domElement, {
      inertia: true, friction: 2.5,
      onMove: (dx, dy) => {
        user.az -= dx * 0.006;
        user.el = clamp(user.el + dy * 0.004, -0.6, 0.8);
        if (!running) { layout(); frame(); }
      },
    });
    R.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      user.zoom = clamp(user.zoom * Math.exp(e.deltaY * 0.0012), 0.35, 2.2);
      if (!running) { layout(); frame(); }
    }, { passive: false });

    /* The breeze runs in the ambient loop (the engine starts it on entry and stops it on leave). */
    const tick = { t: 0 };
    let running = false, last = 0;
    const ambient = DECK.PRINT ? null : gsap.timeline({ paused: true, repeat: -1, onStart: () => { running = true; } });
    if (ambient) {
      ambient.to(tick, {
        t: 600, duration: 600, ease: 'none',
        onUpdate: () => {
          running = true;
          const dt = tick.t - last;
          last = tick.t;
          wind.sync(wind.t + (dt > 0 && dt < 0.2 ? dt : 0));
          layout();
          frame();
        },
      });
    }

    const min = [];
    for (let i = 0; i < from; i++) min[i] = '';
    min[from] = 0.8;
    stops.forEach((s, k) => { min[from + k + 1] = s.seconds ?? pace.seconds; });
    return {
      root: R.domElement,
      last: from + stops.length,
      min,
      play(tl, at) {
        const a = at(from);
        tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: Math.min(a.d, 0.8), ease: 'power1.out' }, a.t);
        stops.forEach((s, k) => {
          const b = at(from + k + 1);
          tl.fromTo(clock, { v: k }, { v: k + 1, duration: b.d, ease: s.ease || pace.ease, immediateRender: false,
            onUpdate: () => { if (!running) frame(); } }, b.t);
        });
        tl.call(() => { user.az = 0; user.el = 0; user.zoom = 1; if (!running) frame(); }, null, a.t);
      },
      ambient,
      /* For probes and tests: the parts, the wind, the camera. */
      debug: { scene, cam, wind, look, subjects: subs, clock, frame, renderer: R, layer },
    };
  };
})();
