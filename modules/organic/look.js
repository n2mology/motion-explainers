/* organic/look.js: light, finish and quality for ORGANIC (load after module.js).
 *
 *   ORGANIC.look(renderer, scene, camera, { quality, light }) -> { tier, tierSpec, uniforms, build(), setSize(w, h),
 *     render(focusDistance) }
 *
 * light: { sun: { az, el, color, intensity }  the key light, low and behind the subject so tissue glows;
 *          fill, sky, horizon, ground (colours), exposure, tone: 'agx' | 'neutral', aperture (depth of field
 *          strength), bloom: { strength, threshold }, ao: { radius, strength }, grain, vignette }
 * Everything is made in code: the sky and the soft light around it are a small scene turned into an environment map,
 * so no HDR image is downloaded and there is no licence question.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  /* ---------------- quality: forced by ?q=, else a short measurement ---------------- */
  function measure(R) {
    const TH = T(), gl = R.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return { tier: 'low', ms: null, gpu: name };
    /* A full-stage shader with a fixed amount of work, drawn a few times and waited for with a pixel read. */
    const rt = new TH.WebGLRenderTarget(1600, 900);
    const mat = new TH.ShaderMaterial({
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'void main() { vec2 p = gl_FragCoord.xy * 0.001; float s = 0.0;'
        + ' for (int i = 0; i < 160; i++) { p = vec2(sin(p.y * 1.7 + s), cos(p.x * 1.3 - s)); s += p.x * p.y; }'
        + ' gl_FragColor = vec4(s, p, 1.0); }',
    });
    const quad = new TH.Mesh(new TH.PlaneGeometry(2, 2), mat), sc = new TH.Scene(), cam = new TH.Camera(), px = new Uint8Array(4);
    sc.add(quad);
    R.setRenderTarget(rt);
    R.render(sc, cam);
    R.readRenderTargetPixels(rt, 0, 0, 1, 1, px);
    const t0 = performance.now();
    for (let i = 0; i < 4; i++) R.render(sc, cam);
    R.readRenderTargetPixels(rt, 0, 0, 1, 1, px);
    const ms = (performance.now() - t0) / 4;
    R.setRenderTarget(null);
    rt.dispose(); mat.dispose(); quad.geometry.dispose();
    return { tier: ms < 5 ? 'high' : ms < 16 ? 'mid' : 'low', ms, gpu: name };
  }

  /* ---------------- the environment: a sky, a sun glow, and the garden's soft colours, baked to a PMREM ---------------- */
  function environment(R, L, sunDir) {
    const TH = T(), sc = new TH.Scene();
    const sky = new TH.Mesh(new TH.SphereGeometry(10, 48, 24), new TH.ShaderMaterial({
      side: TH.BackSide,
      uniforms: {
        uSky: { value: new TH.Color(L.sky ?? 0x4f86cc) }, uHorizon: { value: new TH.Color(L.horizon ?? 0xb4c4c8) },
        uGround: { value: new TH.Color(L.ground ?? 0x4a5a2e) }, uSun: { value: sunDir.clone() },
        uSunColor: { value: new TH.Color(L.sun && L.sun.color || 0xfff0d8) },
      },
      vertexShader: 'varying vec3 vD; void main() { vD = normalize(position);'
        + ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform vec3 uSky; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSun; uniform vec3 uSunColor; varying vec3 vD;',
        'void main() {',
        '  float y = vD.y; vec3 c = y > 0.0 ? mix(uHorizon, uSky, pow(clamp(y, 0.0, 1.0), 0.55))',
        '    : mix(uHorizon * 0.6, uGround, clamp(-y * 3.0, 0.0, 1.0));',
        /* Foliage: a darker green band around the horizon, broken up, like shrubs and trees round a yard. */
        /* Tree line: rounded crowns of uneven height (sums of bumps along the horizon), two depths, the far one bluer. */
        '  float a = atan(vD.z, vD.x);',
        '  float crown = 0.0; for (int i = 0; i < 7; i++) { float f = 5.0 + float(i) * float(i) * 6.1;',
        '    crown += pow(0.5 + 0.5 * sin(a * f + float(i) * 2.1), 1.5) * (0.09 / (1.0 + float(i) * 1.4)); }',
        '  float far = smoothstep(0.012, -0.004, y - 0.06 - crown * 0.6) * step(-0.05, y);',
        '  float near = smoothstep(0.01, -0.004, y - 0.09 - crown * 1.2 - 0.03 * sin(a * 2.0 + 0.7)) * step(-0.05, y);',
        '  float leaf = 0.75 + 0.5 * fract(sin(dot(floor(vec2(a * 90.0, y * 90.0)), vec2(12.9, 78.2))) * 43758.5);',
        '  c = mix(c, mix(uHorizon, vec3(0.16, 0.22, 0.14), 0.75), far);',
        '  c = mix(c, vec3(0.06, 0.10, 0.035) * leaf * (1.0 + 2.0 * max(y - 0.05, 0.0)), near);',
        '  float s = max(dot(vD, uSun), 0.0);',
        '  c += uSunColor * (pow(s, 600.0) * 40.0 + pow(s, 24.0) * 0.25) * (1.0 - near * 0.85);',
        '  gl_FragColor = vec4(c, 1.0);',
        '}',
      ].join('\n'),
    }));
    sc.add(sky);
    const pm = new TH.PMREMGenerator(R), rt = pm.fromScene(sc, 0.0);
    pm.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
    return rt.texture;
  }

  /* ---------------- post: scene -> AO -> depth of field -> bloom -> tone map, grain, vignette ---------------- */
  const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const AO_FS = [
    '#include <packing>',
    'uniform sampler2D tDepth; uniform mat4 uProjInv; uniform vec2 uTexel; uniform float uRadius; uniform float uScale;',
    'uniform float uNear; uniform float uFar; varying vec2 vUv;',
    'vec3 viewPos(vec2 uv) { float d = textureLod(tDepth, uv, 0.0).x;',
    '  vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }',
    'void main() {',
    '  float d = texture2D(tDepth, vUv).x; if (d >= 1.0) { gl_FragColor = vec4(1.0); return; }',
    '  vec3 P = viewPos(vUv); vec3 N = normalize(cross(viewPos(vUv + vec2(uTexel.x, 0.0)) - P, viewPos(vUv + vec2(0.0, uTexel.y)) - P));',
    '  float rpx = uRadius * uScale / max(-P.z, 1e-4); float occ = 0.0;',
    '  float rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;',
    '  for (int i = 0; i < 12; i++) {',
    '    float f = (float(i) + 0.5) / 12.0; float a = rot + float(i) * 2.39996;',
    '    vec2 o = vec2(cos(a), sin(a)) * rpx * f * uTexel;',
    '    vec3 v = viewPos(vUv + o) - P; float vv = dot(v, v);',
    '    occ += max(dot(N, v) - 0.01 * -P.z, 0.0) / (vv + 0.02 * uRadius * uRadius) * smoothstep(4.0 * uRadius * uRadius, 0.0, vv);',
    '  }',
    '  gl_FragColor = vec4(vec3(clamp(1.0 - occ * uRadius * 0.35, 0.0, 1.0)), 1.0);',
    '}',
  ].join('\n');
  /* Depth of field in one pass (spiral gather with a growing radius, after Dennis Gustafsson's 2018 write-up). */
  const DOF_FS = [
    '#include <packing>',
    'uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uTexel; uniform float uFocus; uniform float uScale;',
    'uniform float uNear; uniform float uFar; uniform float uMax; uniform float uStep; uniform float uDepth; varying vec2 vUv;',
    'float depthAt(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).x, uNear, uFar); }',
    /* Sharp across focus +- uDepth (the inspected subject's radius), blurring beyond it. */
    'float blur(float z) { float f = clamp(z, max(uFocus - uDepth, 1e-4), uFocus + uDepth);',
    '  return clamp(abs(1.0 / f - 1.0 / z) * uScale, 0.0, 1.0) * uMax; }',
    'void main() {',
    '  float cz = depthAt(vUv); float cs = blur(cz); vec3 col = texture2D(tColor, vUv).rgb; float tot = 1.0; float r = uStep;',
    '  for (float a = 0.0; a < 2000.0; a += 2.39996323) {',
    '    if (r >= uMax) break;',
    '    vec2 tc = vUv + vec2(cos(a), sin(a)) * uTexel * r;',
    '    vec3 sc = textureLod(tColor, tc, 0.0).rgb; float sz = depthAt(tc); float ss = blur(sz);',
    '    if (sz > cz) ss = clamp(ss, 0.0, cs * 2.0);',
    '    float m = smoothstep(r - 0.5, r + 0.5, ss);',
    '    col += mix(col / tot, sc, m); tot += 1.0; r += uStep / r;',
    '  }',
    '  gl_FragColor = vec4(col / tot, cs / uMax);',
    '}',
  ].join('\n');
  const BRIGHT_FS = [
    'uniform sampler2D tColor; uniform float uThreshold; varying vec2 vUv;',
    'void main() { vec3 c = texture2D(tColor, vUv).rgb; float l = max(c.r, max(c.g, c.b));',
    '  float k = clamp(l - uThreshold, 0.0, 2.0); k = k * k / (4.0 * 1.0 + 1e-4) ; float w = max(k, l - uThreshold) / max(l, 1e-4);',
    '  gl_FragColor = vec4(c * w, 1.0); }',
  ].join('\n');
  const DOWN_FS = [
    'uniform sampler2D tColor; uniform vec2 uTexel; varying vec2 vUv;',
    'void main() { vec3 c = texture2D(tColor, vUv).rgb * 4.0;',
    '  c += texture2D(tColor, vUv + uTexel * vec2(-1, -1)).rgb + texture2D(tColor, vUv + uTexel * vec2(1, -1)).rgb;',
    '  c += texture2D(tColor, vUv + uTexel * vec2(-1, 1)).rgb + texture2D(tColor, vUv + uTexel * vec2(1, 1)).rgb;',
    '  gl_FragColor = vec4(c / 8.0, 1.0); }',
  ].join('\n');
  const UP_FS = [
    'uniform sampler2D tColor; uniform sampler2D tPrev; uniform vec2 uTexel; varying vec2 vUv;',
    'void main() { vec3 c = vec3(0.0);',
    '  c += texture2D(tColor, vUv + uTexel * vec2(-2, 0)).rgb + texture2D(tColor, vUv + uTexel * vec2(2, 0)).rgb;',
    '  c += texture2D(tColor, vUv + uTexel * vec2(0, -2)).rgb + texture2D(tColor, vUv + uTexel * vec2(0, 2)).rgb;',
    '  c += (texture2D(tColor, vUv + uTexel * vec2(-1, -1)).rgb + texture2D(tColor, vUv + uTexel * vec2(1, -1)).rgb) * 2.0;',
    '  c += (texture2D(tColor, vUv + uTexel * vec2(-1, 1)).rgb + texture2D(tColor, vUv + uTexel * vec2(1, 1)).rgb) * 2.0;',
    '  gl_FragColor = vec4(c / 12.0 + texture2D(tPrev, vUv).rgb, 1.0); }',
  ].join('\n');
  /* The blur amount is read from the full-size depth, not from the half-size depth-of-field texture. A hair thinner than
   * that texture's pixels was otherwise replaced by the blurred background wherever the half-size sample missed it, which
   * drew every hair as a row of dots and dashes. The colour is multisampled but the depth is not, so a pixel beside a thin
   * out-of-focus hair holds some of the hair's sharp colour while its depth is the surface behind. Each pixel therefore
   * takes the blur of any nearer neighbour within two pixels; farther neighbours don't count, so a sharp hair in front of
   * a blurred background stays sharp. */
  const FINAL_FS = [
    '#include <packing>',
    'uniform sampler2D tDepth; uniform float uFocusF; uniform float uDepthF;',
    'uniform float uScaleF; uniform float uNearF; uniform float uFarF; uniform vec2 uTexelF;',
    'float zAt(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNearF, uFarF); }',
    'float blurAt(float z) { float f = clamp(z, max(uFocusF - uDepthF, 1e-4), uFocusF + uDepthF);',
    '  return clamp(abs(1.0 / f - 1.0 / z) * uScaleF, 0.0, 1.0); }',
    'uniform sampler2D tColor; uniform sampler2D tDof; uniform sampler2D tAo; uniform sampler2D tBloom;',
    'uniform float uDof; uniform float uAo; uniform float uBloom; uniform float uGrain; uniform float uVignette; uniform float uTime;',
    'uniform vec2 uTexel; varying vec2 vUv;',
    'void main() {',
    '  vec3 c = texture2D(tColor, vUv).rgb;',
    '  if (uAo > 0.0) { float ao = 0.0;',
    '    ao += texture2D(tAo, vUv + uTexel * vec2(-1.5, -1.5)).r + texture2D(tAo, vUv + uTexel * vec2(1.5, -1.5)).r;',
    '    ao += texture2D(tAo, vUv + uTexel * vec2(-1.5, 1.5)).r + texture2D(tAo, vUv + uTexel * vec2(1.5, 1.5)).r;',
    '    c *= mix(1.0, ao * 0.25, uAo); }',
    '  if (uDof > 0.0) { vec4 d = texture2D(tDof, vUv);',
    '    float z = zAt(vUv); float blurHere = blurAt(z);',
    '    for (int i = 0; i < 16; i++) { float a = float(i) * 0.7853982; float r = i < 8 ? 1.0 : 2.0;',
    '      float zn = zAt(vUv + vec2(cos(a), sin(a)) * uTexelF * r);',
    '      if (zn < z) blurHere = max(blurHere, blurAt(zn)); }',
    '    c = mix(c, d.rgb, smoothstep(0.02, 0.12, blurHere)); }',
    '  if (uBloom > 0.0) c += texture2D(tBloom, vUv).rgb * uBloom;',
    '  vec2 q = vUv - 0.5; c *= 1.0 - uVignette * dot(q, q) * 1.6;',
    '  gl_FragColor = vec4(c, 1.0);',
    '  #include <tonemapping_fragment>',
    '  #include <colorspace_fragment>',
    '  float g = fract(sin(dot(vUv * 1000.0 + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;',
    '  gl_FragColor.rgb += g * uGrain;',
    '}',
  ].join('\n');

  O.look = function (R, scene, cam, o = {}) {
    const TH = T(), L = Object.assign({}, o.light || {});
    const forced = O.forcedTier() || (o.quality && o.quality !== 'auto' && O.TIERS[o.quality] ? o.quality : null);
    const bench = forced ? { tier: forced, ms: null } : measure(R);
    const tier = bench.tier, spec = O.TIERS[tier];
    R.toneMapping = L.tone === 'neutral' ? TH.NeutralToneMapping : TH.AgXToneMapping;
    R.toneMappingExposure = L.exposure ?? 1;
    R.shadowMap.enabled = true;
    R.shadowMap.type = TH.PCFSoftShadowMap;

    /* The sun: low and behind the subject, warm. It is also the light that passes through petals, wings and hairs. */
    const sunO = Object.assign({ az: 2.6, el: 0.42, color: 0xffe6c4, intensity: 3.2 }, L.sun || {});
    const sunDir = new TH.Vector3(Math.cos(sunO.el) * Math.sin(sunO.az), Math.sin(sunO.el), Math.cos(sunO.el) * Math.cos(sunO.az));
    const sun = new TH.DirectionalLight(sunO.color, sunO.intensity);
    sun.position.copy(sunDir).multiplyScalar(4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(spec.shadow, spec.shadow);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.0006;
    sun.shadow.radius = 3;
    scene.add(sun, sun.target);
    /* A soft, cool fill from the camera side so the shadow side keeps its colour. */
    const fill = new TH.DirectionalLight(L.fill ?? 0xcfe0ff, L.fillIntensity ?? 0.35);
    scene.add(fill, fill.target);

    const uniforms = { uBackDirV: { value: new TH.Vector3() }, uBackColor: { value: new TH.Color() } };
    const env = environment(R, L, sunDir);
    scene.environment = env;
    scene.background = env;
    scene.backgroundBlurriness = L.backgroundBlur ?? 0.06;
    scene.environmentIntensity = L.envIntensity ?? 0.9;

    /* ---- post targets (mid and high tiers) ---- */
    const post = tier !== 'low';
    const quadCam = new TH.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new TH.Mesh(new TH.PlaneGeometry(2, 2)), qs = new TH.Scene();
    qs.add(quad);
    const pass = (fs, u) => new TH.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u,
      depthTest: false, depthWrite: false });
    const half = { type: TH.HalfFloatType, magFilter: TH.LinearFilter, minFilter: TH.LinearFilter };
    let rtScene = null, rtAo = null, rtDof = null, rtBright = null, mips = [], ups = [];
    const M = {
      ao: pass(AO_FS, { tDepth: { value: null }, uProjInv: { value: new TH.Matrix4() }, uTexel: { value: new TH.Vector2() },
        uRadius: { value: (L.ao && L.ao.radius) || 0.006 }, uScale: { value: 1 }, uNear: { value: 0 }, uFar: { value: 1 } }),
      dof: pass(DOF_FS, { tColor: { value: null }, tDepth: { value: null }, uTexel: { value: new TH.Vector2() }, uFocus: { value: 1 },
        uScale: { value: 1 }, uNear: { value: 0 }, uFar: { value: 1 }, uMax: { value: 12 }, uDepth: { value: 0 },
        uStep: { value: tier === 'high' ? 0.5 : 0.8 } }),
      bright: pass(BRIGHT_FS, { tColor: { value: null }, uThreshold: { value: (L.bloom && L.bloom.threshold) ?? 1.4 } }),
      down: pass(DOWN_FS, { tColor: { value: null }, uTexel: { value: new TH.Vector2() } }),
      up: pass(UP_FS, { tColor: { value: null }, tPrev: { value: null }, uTexel: { value: new TH.Vector2() } }),
      final: pass(FINAL_FS, { tColor: { value: null }, tDof: { value: null }, tAo: { value: null }, tBloom: { value: null },
        uDof: { value: 0 }, uAo: { value: 0 }, uBloom: { value: 0 }, uGrain: { value: L.grain ?? 0.012 },
        uVignette: { value: L.vignette ?? 0.35 }, uTime: { value: 0 }, uTexel: { value: new TH.Vector2() },
        tDepth: { value: null }, uFocusF: { value: 1 }, uDepthF: { value: 0 }, uScaleF: { value: 0 },
        uNearF: { value: 0 }, uFarF: { value: 1 }, uTexelF: { value: new TH.Vector2() } }),
    };
    M.final.toneMapped = true;
    const black = new TH.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    const white = new TH.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    black.needsUpdate = true;
    white.needsUpdate = true;
    let size = [0, 0];
    function setSize(w, h) {
      size = [w, h];
      if (!post) return;
      [rtScene, rtAo, rtDof, rtBright].concat(mips, ups).forEach((t) => t && t.dispose());
      rtScene = new TH.WebGLRenderTarget(w, h, Object.assign({ samples: spec.samples }, half));
      rtScene.depthTexture = new TH.DepthTexture(w, h, TH.FloatType);
      const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
      rtAo = new TH.WebGLRenderTarget(hw, hh, half);
      rtDof = new TH.WebGLRenderTarget(hw, hh, half);
      rtBright = new TH.WebGLRenderTarget(hw, hh, half);
      mips = []; ups = [];
      for (let i = 0; i < spec.bloom; i++) {
        const mw = Math.max(1, hw >> (i + 1)), mh = Math.max(1, hh >> (i + 1));
        mips.push(new TH.WebGLRenderTarget(mw, mh, half));
        ups.push(new TH.WebGLRenderTarget(mw, mh, half));
      }
    }
    function run(mat, target) {
      quad.material = mat;
      R.setRenderTarget(target);
      R.render(qs, quadCam);
    }

    /* Shadows follow what the camera looks at, so a close-up gets sharp shadows and the wide view still has them. */
    const V = new TH.Vector3(), target = new TH.Vector3();
    function aim(focus) {
      cam.updateMatrixWorld();
      cam.getWorldDirection(V);
      target.copy(cam.position).addScaledVector(V, focus);
      /* Tight for a close-up (sharp shadows); wide enough at the wide view that no edge of the box shows on the lawn. */
      const r = Math.max(0.06, focus * (0.75 + 1.75 * O.smooth(0.3, 1.0, focus)));
      sun.target.position.copy(target);
      sun.position.copy(target).addScaledVector(sunDir, r * 4);
      const sc = sun.shadow.camera;
      sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = r * 0.5; sc.far = r * 8;
      sc.updateProjectionMatrix();
      fill.position.copy(cam.position).add(V.set(0, 0.3, 0));
      fill.target.position.copy(target);
      /* The translucency light, in view space, for every organic material. */
      uniforms.uBackDirV.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);
      uniforms.uBackColor.value.set(sunO.color).multiplyScalar(sunO.intensity * (L.backScale ?? 0.55));
    }

    const t0 = performance.now();
    function render(focus = 1, depth = 0) {
      aim(focus);
      if (!post) { R.setRenderTarget(null); R.render(scene, cam); return; }
      const [w, h] = size;
      R.setRenderTarget(rtScene);
      R.render(scene, cam);
      const dep = rtScene.depthTexture;
      /* AO at half size. */
      if (spec.ao) {
        M.ao.uniforms.tDepth.value = dep;
        M.ao.uniforms.uProjInv.value.copy(cam.projectionMatrixInverse);
        M.ao.uniforms.uTexel.value.set(1 / w, 1 / h);
        M.ao.uniforms.uScale.value = h / (2 * Math.tan(TH.MathUtils.degToRad(cam.fov) / 2));
        M.ao.uniforms.uNear.value = cam.near; M.ao.uniforms.uFar.value = cam.far;
        run(M.ao, rtAo);
      }
      /* Depth of field at half size: aperture scales with how close the camera is, like a macro lens. */
      const ap = L.aperture ?? 0.6;
      if (spec.dof && ap > 0) {
        Object.assign(M.dof.uniforms.tColor, { value: rtScene.texture });
        M.dof.uniforms.tDepth.value = dep;
        M.dof.uniforms.uTexel.value.set(2 / w, 2 / h);
        M.dof.uniforms.uFocus.value = focus;
        M.dof.uniforms.uDepth.value = depth;
        M.dof.uniforms.uScale.value = ap * 0.3;
        M.dof.uniforms.uMax.value = Math.min(14, 10 * h / 900);
        M.dof.uniforms.uNear.value = cam.near; M.dof.uniforms.uFar.value = cam.far;
        run(M.dof, rtDof);
      }
      /* Bloom: bright parts, down a chain of halvings and back up. */
      const bl = L.bloom || {};
      if (spec.bloom && (bl.strength ?? 0.06) > 0) {
        M.bright.uniforms.tColor.value = rtScene.texture;
        run(M.bright, rtBright);
        let src = rtBright;
        mips.forEach((m) => {
          M.down.uniforms.tColor.value = src.texture;
          M.down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
          run(M.down, m);
          src = m;
        });
        let prev = null;
        for (let i = mips.length - 1; i >= 0; i--) {
          const s = prev || mips[i];
          M.up.uniforms.tColor.value = (prev ? prev.texture : mips[i].texture);
          M.up.uniforms.tPrev.value = i < mips.length - 1 ? mips[i].texture : black;
          M.up.uniforms.uTexel.value.set(1 / s.width, 1 / s.height);
          run(M.up, ups[i]);
          prev = ups[i];
        }
      }
      const F = M.final.uniforms;
      F.tColor.value = rtScene.texture;
      F.tDof.value = rtDof.texture; F.uDof.value = spec.dof && ap > 0 ? 1 : 0;
      F.tAo.value = spec.ao ? rtAo.texture : white; F.uAo.value = spec.ao ? ((L.ao && L.ao.strength) ?? 0.8) : 0;
      F.tBloom.value = ups.length ? ups[0].texture : black; F.uBloom.value = spec.bloom ? (bl.strength ?? 0.06) : 0;
      F.uTexel.value.set(2 / w, 2 / h);
      F.tDepth.value = dep; F.uFocusF.value = focus; F.uDepthF.value = depth; F.uScaleF.value = ap * 0.3;
      F.uNearF.value = cam.near; F.uFarF.value = cam.far; F.uTexelF.value.set(1 / w, 1 / h);
      F.uTime.value = DECK.PRINT ? 0 : (performance.now() - t0) * 0.001 % 100;
      run(M.final, null);
    }

    return {
      tier, tierSpec: spec, bench, uniforms, sun, fill, env,
      build() { /* Everything in the scene casts and takes shadows unless a part said otherwise. */ },
      setSize, render,
    };
  };
})();
