/* organic/coneflower.js: purple coneflower, Echinacea purpurea (load after module.js and look.js).
 *
 *   { type: 'coneflower', id, at: [x, y, z], height: 0.65, rays: 14, rayLength: 0.045, rayWidth: 0.012, droop: 0.8,
 *     cone: [0.010, 0.011] (receptacle radius, height), chaff: 0.009, florets: 300, bloom: 0.45, leaves: 3, seed }
 *
 * Anatomy follows Flora of North America vol. 21 (via SEINet), Illinois Wildflowers and NC State Extension, checked
 * 2026-12-11: rays 30-80 x 7-19 mm, pink to purple, spreading to recurved; a conic disc whose stiff, sharp chaff
 * (9-15 mm, red-orange tips) is longer than the disc corollas (4.5-5.7 mm, five lobes, greenish to pink/purple);
 * pollen yellow; phyllaries linear-lanceolate, green, hairy, recurved; stem brownish green, hairs to 2 mm; leaves
 * lanceolate, serrate, scabrous. The ring of open florets moving inward is sourced for the genus (E. angustifolia).
 * Ray tips and ray veins are left plain because no source on the list describes them.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  O.subjects.coneflower = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, H = o.height ?? 0.65, seed = rnd();
    const [Rr, Rh] = o.cone || [0.012, 0.016], chaffL = o.chaff ?? 0.009, bloom = o.bloom ?? 0.45;
    const group = new TH.Group(), head = new TH.Group();
    group.add(head);

    /* ---- stem: a tube with a slight lean, bent by the wind from the ground up ---- */
    const lean = [rnd.range(-0.03, 0.03), rnd.range(-0.03, 0.03)];
    const stemPts = [0, 0.25, 0.5, 0.75, 1].map((u) => [lean[0] * u * u * H + 0.004 * Math.sin(u * 5), u * H, lean[1] * u * u * H]);
    const stemGeo = O.units.tube(stemPts, (u) => 0.0031 - 0.0011 * u, { segs: 40, sides: 10 });
    const stemMat = O.material('stem', {
      color: 0x6f7a3c, seed, wind: { height: H, flex: 1 },
      hooks: { color: [
        /* Brownish green with faint purple streaks along the stem (FNA; Illinois Wildflowers). */
        'float st = orgNoise(vec2(vUv0.y * 9.0, vUv0.x * 60.0));',
        'diffuseColor.rgb *= mix(vec3(1.0), vec3(1.05, 0.72, 0.95), smoothstep(0.55, 0.9, st) * 0.6);',
        'diffuseColor.rgb *= 0.9 + 0.2 * orgNoise(vec2(vUv0.x * 300.0, vUv0.y * 5.0));',
      ].join('\n') },
    }, ctx);
    const stem = new TH.Mesh(stemGeo, stemMat);
    stem.castShadow = stem.receiveShadow = true;
    O.windDepth(stem, stemMat);
    group.add(stem);
    const tip = new TH.Vector3().fromArray(stemPts[4]);
    const tipDir = new TH.Vector3().fromArray(stemPts[4]).sub(new TH.Vector3().fromArray(stemPts[3])).normalize();
    const headRest = new TH.Quaternion().setFromUnitVectors(new TH.Vector3(0, 1, 0), tipDir);

    /* Stem hairs, near the head only (the part a close-up sees): up to 2 mm, pale, angled upward. */
    const hairPts = O.scatter(stemGeo, 700, rnd, (pt) => (pt.uv[0] > 0.86 ? 1 : 0));
    const stemHairs = O.strands(hairPts, {
      length: 0.0016, width: 0.00009, lean: 0.55, comb: () => [0, 1, 0], root: 0x9a9a7a, tip: 0xf2f0e4, seed: 11,
      material: { roughness: 0.5 },
    }, ctx);
    group.add(stemHairs);

    /* ---- leaves: lanceolate, serrate, rough; they follow the stem and flutter on their own ---- */
    const leafMat = O.material('waxy', {
      color: 0x3f5a22, roughness: 0.72, clearcoat: 0, seed, wind: { height: 0.12, flex: 0.5 },
      hooks: {
        color: 'diffuseColor.rgb *= mix(0.82, 1.1, orgNoise(vUv0 * vec2(30.0, 8.0))) * mix(1.12, 0.95, abs(vUv0.y - 0.5) * 2.0);',
        normal: [
          /* Scabrous: a fine rough bump, a midrib and side veins pressed in. */
          'float vy = abs(vUv0.y - 0.5) * 2.0; float rib = smoothstep(0.08, 0.0, vy);',
          'float side = smoothstep(0.85, 1.0, abs(sin((vUv0.x * 9.0 - vy * 1.6) * 3.1416)));',
          'float hgt = orgNoise(vUv0 * vec2(400.0, 120.0)) * 0.3 - rib * 0.8 - side * 0.35 * (1.0 - vy);',
          'normal = orgBump(normal, hgt * 0.0006, 1.0);',
        ].join('\n'),
      },
    }, ctx);
    const leaves = [];
    const addLeaf = (h, az, len, wid, droop, basal) => {
      const geo = O.units.blade({
        length: len, segs: 18, cols: 8,
        width: (u) => wid / len * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)), basal ? 0.9 : 1.3)
          * (1 + 0.05 * Math.sin(u * (basal ? 34 : 26)) * (basal ? 1 : 0.4)),
        bend: (u) => droop * u, cup: (v) => 0.05 * v * v, twist: (u) => 0.15 * u,
      });
      const m = new TH.Mesh(geo, leafMat);
      m.castShadow = m.receiveShadow = true;
      O.windDepth(m, leafMat);
      const q = new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0, 1, 0), az)
        .multiply(new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1, 0, 0), basal ? 1.15 : 0.75));
      m.quaternion.copy(q);
      group.add(m);
      leaves.push({ m, h, rest: new TH.Vector3(lean[0] * h * h * H, h * H, lean[1] * h * h * H) });
    };
    const nl = o.leaves ?? 3;
    for (let i = 0; i < nl; i++) {
      const h = 0.28 + i * 0.17 + rnd.range(-0.03, 0.03), s = 1 - i * 0.22;
      addLeaf(h, i * 2.4 + rnd.range(-0.4, 0.4), 0.12 * s, 0.026 * s, 0.9, false);
    }
    for (let i = 0; i < 5; i++) addLeaf(0.004, i * 1.26 + rnd.range(-0.3, 0.3), rnd.range(0.16, 0.22), 0.05, 1.6, true);

    /* ---- the head: receptacle, chaff, florets, pollen, rays, phyllaries ---- */
    const coneH = (r) => Rh * Math.pow(Math.max(0, 1 - r * r), 0.85);
    const recGeo = O.units.lathe([[0.0001, -0.004], [Rr * 0.6, -0.003], [Rr, 0.0005], ...[0.85, 0.65, 0.45, 0.25, 0.08, 0]
      .map((r) => [r * Rr, coneH(r)])], { sides: 28 });
    /* Brown under the florets; green on the underside, where the phyllaries grow from it. */
    const rec = new TH.Mesh(recGeo, O.material('matte', { color: 0xffffff, hooks: { color:
      'diffuseColor.rgb *= mix(vec3(0.2, 0.27, 0.12), vec3(0.23, 0.165, 0.1), smoothstep(-0.0005, 0.001, vOrgP.y));' } }, ctx));
    rec.castShadow = rec.receiveShadow = true;
    head.add(rec);

    const N = o.florets ?? 300, pts = O.phyllotaxis(N, { radius: Rr, height: coneH, turn: seed * 6.28 });
    /* Chaff: a stiff, sharp, channelled bract; brownish at the base, red-orange at the tip. */
    const chaffGeo = O.units.blade({ length: 1, segs: 6, cols: 2, width: (u) => 0.13 * Math.pow(1 - u, 0.9),
      bend: (u) => 0.18 * u, cup: (v) => -0.03 * v * v });
    const chaffMat = O.material('chitin', {
      color: 0xffffff, roughness: 0.42, clearcoat: 0.35, side: 2, instanced: true,
      hooks: {
        color: [
          'float u = vUv0.x;',
          'vec3 baseC = vec3(0.24, 0.11, 0.04); vec3 midC = vec3(0.70, 0.27, 0.03); vec3 tipC = vec3(0.86, 0.24, 0.02);',
          'vec3 c = mix(baseC, midC, smoothstep(0.25, 0.6, u)); c = mix(c, tipC, smoothstep(0.7, 0.95, u));',
          'diffuseColor.rgb *= c * (0.85 + 0.3 * vSeed);',
        ].join('\n'),
        rough: 'roughnessFactor = mix(0.55, 0.32, vOrgUv.x);',
      },
    }, ctx);
    const chaff = O.instanced(chaffGeo, chaffMat, pts.map((p) => {
      /* 9-15 mm (FNA), a little shorter toward the cone's tip. */
      const l = chaffL * rnd.range(1.0, 1.6) * (0.85 + 0.15 * p.r);
      return { p: p.p, n: p.n, spin: p.a + Math.PI / 2 + rnd.range(-0.3, 0.3), tilt: -0.25 * p.r + rnd.range(-0.1, 0.1),
        s: l, c: [1, 1, 1], seed: rnd() };
    }));
    head.add(chaff);

    /* Florets: five-lobed tubes. The ring now opening shows pollen; inside it are buds, outside it older florets. */
    const lobes = (v, a) => 1 + 0.35 * Math.max(0, v - 0.7) / 0.3 * Math.pow(Math.abs(Math.cos(a * 2.5)), 3);
    const floretGeo = O.units.lathe([[0.00025, 0], [0.0006, 0.0006], [0.00055, 0.0032], [0.0009, 0.0045], [0.0011, 0.0050],
      [0.0004, 0.0051]], { sides: 15, bulge: lobes });
    const floretMat = O.material('velvet', { color: 0xffffff, roughness: 0.72, specularIntensity: 0.35, sheen: 0.5,
      sheenColor: 0x8a4a3a, sheenRoughness: 0.5, instanced: true,
      hooks: { color: 'diffuseColor.rgb *= mix(vec3(0.75, 0.85, 0.55), vec3(1.0), smoothstep(0.35, 0.85, vOrgUv.y));' } }, ctx);
    const ringIn = 1 - bloom, ringOut = Math.min(1, ringIn + 0.2), floretItems = [], pollenItems = [];
    const UP = new TH.Vector3();
    pts.forEach((p) => {
      const open = p.r >= ringIn && p.r < ringOut, old = p.r >= ringOut, k = open ? 1 : old ? 0.95 : 0.4 + 0.25 * (p.r / ringIn);
      /* Corollas greenish to pink/purple (FNA): buds green-bronze, open florets purple, spent ones brown. */
      const j = rnd.range(0.9, 1.1);
      const col = open ? [0.42 * j, 0.15, 0.22 * j] : old ? [0.34 * j, 0.14, 0.07] : [0.36 * j, 0.30, 0.09];
      const nn = UP.fromArray(p.n), q = O.orient(p.n, rnd() * 6.28);
      floretItems.push({ p: p.p, q, s: k, c: col, seed: rnd() });
      if (open && rnd() < 0.7) {
        /* Pollen on some of the open florets, each load its own size and colour within yellow. */
        const top = new TH.Vector3().fromArray(p.p).addScaledVector(nn, 0.0049 * k), w = rnd.range(0.5, 0.85);
        pollenItems.push({ p: top.toArray(), q, s: [w, rnd.range(0.5, 1.0), w * rnd.range(0.8, 1.2)],
          c: [1, rnd.range(0.85, 1), rnd.range(0.7, 1)], seed: rnd() });
      }
    });
    rnd.shuffle(floretItems);
    const florets = O.instanced(floretGeo, floretMat, floretItems);
    head.add(florets);
    /* Pollen, yellow (FNA), as a granular cap on the anther tube of each open floret. */
    const pollenGeo = O.units.lathe([[0.0002, -0.0004], [0.00055, 0.0], [0.0005, 0.0007], [0.0001, 0.0011]], { sides: 10,
      bulge: (v, a) => 1 + 0.25 * Math.sin(a * 3 + v * 7) * Math.sin(a * 5 - v * 4) });
    const pollenMat = O.material('velvet', { color: 0xe6b422, roughness: 0.85, instanced: true,
      hooks: { normal: 'normal = orgBump(normal, orgNoise(vOrgP.xy * 9000.0 + vSeed * 50.0) * 0.00004, 1.0);' } }, ctx);
    const pollen = O.instanced(pollenGeo, pollenMat, pollenItems);
    head.add(pollen);

    /* Rays: each its own shape (length, width, droop, twist), merged into one mesh with a seed per ray. */
    const nr = o.rays ?? 14, rayGeos = [], raySeeds = [], M4 = new TH.Matrix4();
    for (let i = 0; i < nr; i++) {
      const L = (o.rayLength ?? 0.045) * rnd.range(0.88, 1.1), Wd = (o.rayWidth ?? 0.012) * rnd.range(0.85, 1.1) / L;
      const droop = (o.droop ?? 0.8) * rnd.range(0.75, 1.25), tw = rnd.range(-0.25, 0.25);
      const g = O.units.blade({
        length: L, segs: 22, cols: 8,
        width: (u) => Wd * Math.pow(Math.min(1, u / 0.3), 0.55) * (1 - 0.12 * u) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 14))),
        bend: (u) => droop * Math.pow(u, 1.2) * 1.4, cup: (v, u) => 0.06 * v * v * (1 - u) - 0.01 * Math.sin(v * 3.1) * u,
        twist: (u) => tw * u, tip: (v) => 1 - 0.05 * Math.pow(Math.abs(v), 3),
      });
      const a = (i / nr) * Math.PI * 2 + rnd.range(-0.12, 0.12) + seed, Rv = new TH.Vector3(Math.cos(a), 0, Math.sin(a));
      const Tg = new TH.Vector3(-Math.sin(a), 0, Math.cos(a));
      M4.makeBasis(Tg.clone().negate(), Rv, new TH.Vector3(0, -1, 0));
      const lift = new TH.Matrix4().makeRotationX(-rnd.range(0.15, 0.4));
      const pos = new TH.Matrix4().makeTranslation(Rv.x * Rr * 0.95, 0.0002 + rnd.range(-0.0005, 0.0005), Rv.z * Rr * 0.95);
      g.applyMatrix4(new TH.Matrix4().multiplyMatrices(pos, M4).multiply(lift));
      rayGeos.push(g);
      raySeeds.push(rnd());
    }
    const rayMat = O.material('petal', {
      color: 0xa8478e, instanced: true, sheenColor: 0xe8b4dc, sheen: 0.7, sheenRoughness: 0.35, roughness: 0.74,
      specularIntensity: 0.3, trans: { color: 0xe8459a, scale: 1.2, power: 2.5, ambient: 0.05 },
      hooks: {
        color: [
          'float u = vUv0.x; float v = abs(vUv0.y - 0.5) * 2.0;',
          /* Deeper at the base, a little paler toward the tip, soft mottling; each ray a slightly different hue. */
          'vec3 tint = mix(vec3(0.72, 0.62, 0.78), vec3(1.0), smoothstep(0.0, 0.3, u)) * mix(1.0, 1.08, smoothstep(0.5, 1.0, u));',
          'tint *= 0.92 + 0.16 * orgNoise(vUv0 * vec2(14.0, 5.0) + vSeed * 20.0);',
          'tint *= vec3(1.0 + 0.08 * (vSeed - 0.5), 1.0, 1.0 - 0.06 * (vSeed - 0.5));',
          'diffuseColor.rgb *= tint;',
          /* Thick at the base and along the middle, thinning toward the edges and the tip: more light passes there. */
          'orgThick = mix(0.2, 1.8, max(smoothstep(0.5, 1.0, v), smoothstep(0.15, 1.0, u)));',
        ].join('\n'),
        /* A fine, even velvet (no veins: unsourced). */
        rough: 'roughnessFactor = clamp(roughnessFactor + 0.12 * (orgNoise(vUv0 * vec2(260.0, 90.0)) - 0.5), 0.0, 1.0);',
      },
    }, ctx);
    const rays = new TH.Mesh(O.merge(rayGeos, raySeeds), rayMat);
    rays.castShadow = rays.receiveShadow = true;
    head.add(rays);

    /* Phyllaries: 15-50 green, hairy, recurved bracts in 2-4 series (FNA, IW). Three series, outer to inner, reach in
     * toward the stem and overlap, so from below the head reads as bracts, not the receptacle. The inner ones hang
     * steeper. Length 8-17 mm; width about 3-4 mm (sourced 1-8). */
    const phyGeo = O.units.blade({ length: 1, segs: 8, cols: 3,
      width: (u) => 0.28 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)), 0.8),
      bend: (u) => 1.6 * u, cup: (v) => 0.05 * v * v });
    /* The receptacle's underside height at a fraction f of its radius (its lathe profile above). */
    const under = (f) => (f < 0.6 ? -0.004 + (f / 0.6) * 0.001 : -0.003 + ((f - 0.6) / 0.4) * 0.0035) - 0.0003;
    const phyItems = [], SERIES = [[0.85, 14, 0.6], [0.6, 12, 0.75], [0.35, 10, 0.88]];
    SERIES.forEach(([f, n, down], row) => {
      for (let i = 0; i < n; i++) {
        const a = (i + row * 0.5) / n * 6.2832 + seed + rnd.range(-0.12, 0.12), Rv = [Math.cos(a), 0, Math.sin(a)];
        const side = new TH.Vector3(Math.sin(a), 0, -Math.cos(a)), out = Math.sqrt(1 - down * down);
        const q = new TH.Quaternion().setFromRotationMatrix(new TH.Matrix4().makeBasis(side,
          new TH.Vector3(Rv[0] * out, -down, Rv[2] * out).normalize(), new TH.Vector3(0, -1, 0).cross(side).normalize()));
        const sz = 0.012 * rnd.range(0.75, 1.2) * (1 - row * 0.12), k = rnd.range(0.7, 1.25);
        phyItems.push({ p: [Rv[0] * Rr * f, under(f), Rv[2] * Rr * f], q, s: sz,
          c: [k * (0.85 + rnd() * 0.25), k * (0.95 + rnd() * 0.2), k * 0.75], seed: rnd() });
      }
    });
    const phyl = O.instanced(phyGeo, O.material('waxy', { color: 0x4d6a2a, roughness: 0.7, instanced: true }, ctx), phyItems);
    head.add(phyl);

    head.position.copy(tip);
    head.quaternion.copy(headRest);

    /* ---- per frame: the head and leaves ride the stem's bend (the CPU twin of the shader bend) ---- */
    const world = new TH.Vector3(), tilt = new TH.Quaternion(), axis = new TH.Vector3();
    function update(st) {
      group.getWorldPosition(world);
      const w = ctx.windWeight.value, b = st.wind.bend(world.x, world.z, H, w, 1, seed);
      head.position.set(tip.x + b.x, tip.y + b.y, tip.z + b.z);
      const ang = Math.atan(Math.hypot(b.tx, b.tz));
      if (ang > 1e-5) tilt.setFromAxisAngle(axis.set(b.tz, 0, -b.tx).normalize(), ang); else tilt.identity();
      head.quaternion.copy(tilt).multiply(headRest);
      leaves.forEach((lf) => {
        const f = lf.h * lf.h;
        lf.m.position.set(lf.rest.x + b.x * f, lf.rest.y + b.y * f, lf.rest.z + b.z * f);
      });
    }

    function setDetail(f, spec) {
      O.showFraction(florets, 0.35 + 0.65 * f);
      O.showFraction(pollen, 0.35 + 0.65 * f);
      O.showFraction(stemHairs, f * (spec.hair ?? 1));
    }

    /* A rider (a bee) stands on the chaff tips, which rise above the florets: position and normal on the head for
     * ring r (0..1) and angle a. */
    function surface(r, a) {
      const h = coneH(r), e = 0.01, dh = (coneH(Math.min(1, r + e)) - coneH(Math.max(0, r - e))) / (2 * e) / Rr;
      const nl = Math.hypot(dh, 1), n = [-Math.cos(a) * dh / nl, 1 / nl, -Math.sin(a) * dh / nl];
      const lift = chaffL * 1.1;
      return { p: [Math.cos(a) * r * Rr + n[0] * lift, h + n[1] * lift, Math.sin(a) * r * Rr + n[2] * lift], n, ring: [ringIn, ringOut] };
    }
    function mount(rider) { head.add(rider.group); rider.host = { surface, head }; }

    update({ wind: ctx.wind });
    setDetail(0, {});
    return {
      group, head, update, setDetail, mount, surface,
      focus: { center: () => head.getWorldPosition(new TH.Vector3()), radius: 0.06 },
    };
  };
})();
