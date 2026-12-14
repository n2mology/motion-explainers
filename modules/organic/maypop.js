/* organic/maypop.js: maypop (purple passionflower), Passiflora incarnata (load after module.js and look.js).
 *
 *   { type: 'maypop', id, at: [x, y, z], height: 0.42, face: 0 (the way the vine leans and the flower faces, as a view's
 *     az), filaments: 100 (per outer corona series), leaves: 5, seed }
 *
 * Anatomy follows Missouri Plants, the Passiflora Society's species account and NC State Extension, checked
 * 2026-12-14: one flower about 6-7 cm across on a stout stalk (4-10 cm); five sepals 25-30 x 6-8 mm, green outside,
 * whitish lavender inside, with a spur near the tip; five petals 22-25 x 5-6 mm, white or pale lavender, between
 * them; a corona of two outer series of thread-like filaments, 15-30 mm, crisped at the tip, pink, lavender or
 * purple with white to whitish yellow crossbands toward the base; three series of 2 mm filaments, radiate or
 * suberect; an innermost series, membranous at the base, filaments about 4 mm;
 * a membranous, incurved, fringed operculum about 2 mm; a low nectar ring; a cup-like limen round the stalk at the
 * centre; that stalk (androgynophore) carrying five stamens with pendent anthers attached near their middle, a
 * velvety ovoid ovary and three spreading styles with capitate stigmas; 2-4 leaflike bracts 4-6 mm (4-7 in one source), glandular-toothed
 * toward the apex with a pair of glands near the base; leaves deeply 3-lobed, finely serrate, dark green above and
 * paler below, on petioles with two glands near the blade. From a Texas county flora (Gibson): anthers 10.5-12 x
 * 3.5 mm, pale light yellow, pollen light yellow; filaments light green; styles yellowish green.
 * Inferred (not read in a source): the flower faces up and out; about 100 filaments per outer series; the order of
 * the bands (deep purple base, two whitish bands, lavender toward the tip); the androgynophore about 10 mm tall;
 * the short series coloured white to whitish yellow with purple tips (a source gives that for the innermost series);
 * the anthers held across the flower (tangential). Styles are drawn bent down, as they are a few
 * hours after the flower opens (Indiana University's time-lapse; Krosnick et al. 2017).
 * A visiting bee stands on the corona through surface(r, a), its height sampled from the filaments.
 * Unsourced, kept plain: the colour of the androgynophore (plain pale green), the innermost series, operculum and
 * limen (plain pale), the stem (plain green); the leaf's side veins. Tendrils are not in this research pass and are left out.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  O.subjects.maypop = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, H = o.height ?? 0.42, seed = rnd(), face = o.face ?? 0;
    const group = new TH.Group(), head = new TH.Group();
    group.add(head);
    const V = (x, y, z) => new TH.Vector3(x, y, z);
    const UP = V(0, 1, 0), out = V(Math.sin(face), 0, Math.cos(face));

    /* ---- the vine: a short length of stem rising and leaning toward `face`, its top end the stout flower stalk ---- */
    const leanK = 0.75;
    const stemAt = (u) => [out.x * 0.25 * leanK * u * u * H + 0.006 * Math.sin(u * 6 + seed * 6), u * H,
      out.z * 0.25 * leanK * u * u * H + 0.004 * Math.cos(u * 5 + seed * 6)];
    const stemPts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(stemAt);
    const stemGeo = O.units.tube(stemPts, (u) => 0.0022 - 0.0007 * u, { segs: 40, sides: 10 });
    const stemMat = O.material('stem', {
      color: 0x55732f, seed, wind: { height: H, flex: 1 },
      hooks: { color: 'diffuseColor.rgb *= 0.9 + 0.2 * orgNoise(vec2(vUv0.x * 260.0, vUv0.y * 5.0));' },
    }, ctx);
    const stem = new TH.Mesh(stemGeo, stemMat);
    stem.castShadow = stem.receiveShadow = true;
    O.windDepth(stem, stemMat);
    group.add(stem);
    const tip = V(...stemPts[5]);
    /* The flower faces up and out (inferred): the stalk's own direction, turned a little further toward `face`. */
    const tipDir = V(...stemPts[5]).sub(V(...stemAt(0.95))).normalize().addScaledVector(out, 0.45).normalize();
    const headRest = new TH.Quaternion().setFromUnitVectors(UP, tipDir);

    /* A part laid out along the flower's radius at angle a: blade +X across, +Y outward, +Z down (as the coneflower's
     * rays), so a blade's front face is its upper side and its bend droops it. */
    const radial = (a, r, y, lift) => {
      const Rv = V(Math.cos(a), 0, Math.sin(a)), Tg = V(-Math.sin(a), 0, Math.cos(a));
      const M = new TH.Matrix4().makeBasis(Tg.clone().negate(), Rv, V(0, -1, 0));
      return new TH.Matrix4().makeTranslation(Rv.x * r, y, Rv.z * r).multiply(M).multiply(new TH.Matrix4().makeRotationX(-lift));
    };
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    /* ---- hypanthium: the shallow cup the flower's parts grow from; green outside (as the sepals' backs) ---- */
    const Y0 = 0.0044;
    const cup = new TH.Mesh(O.units.lathe([[0.0014, 0], [0.0032, 0.0009], [0.0052, 0.0024], [0.0066, 0.0038], [0.0068, Y0],
      [0.005, Y0 + 0.0001], [0.0001, Y0 - 0.0002]], { sides: 36 }), O.material('waxy', { color: 0xffffff, roughness: 0.6, hooks: {
      color: 'diffuseColor.rgb *= mix(vec3(0.33, 0.47, 0.22), vec3(0.78, 0.76, 0.66), smoothstep(0.0038, 0.0044, vOrgP.y));' } }, ctx));
    cup.castShadow = cup.receiveShadow = true;
    head.add(cup);

    /* ---- bracts: three, spatulate, 4-7 mm, toothed toward the apex, a pair of glands near the base; they cup the
     * hypanthium from below ---- */
    const bractGeos = [], bractSeeds = [], glandItems = [];
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * 6.2832 + seed * 3 + rnd.range(-0.2, 0.2), L = 0.0058 * rnd.range(0.85, 1.15);
      const g = O.units.blade({ length: L, segs: 12, cols: 6,
        width: (u) => 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.83)), 0.55) * (0.55 + 0.45 * u)
          * (1 + 0.06 * Math.sin(u * 46) * smooth(0.5, 0.9, u)),
        bend: (u) => 0.5 * u, cup: (v) => -0.12 * v * v });
      const M = radial(a, 0.0015, -0.003, 0.75);
      g.applyMatrix4(M);
      bractGeos.push(g);
      bractSeeds.push(rnd());
      [-1, 1].forEach((s) => glandItems.push({ p: V(s * 0.00075, 0.0012, -0.0002).applyMatrix4(M).toArray(), s: 0.00045,
        c: [0.75, 0.8, 0.55], seed: rnd() }));
    }
    const leafy = O.material('waxy', { color: 0x4f6c2c, roughness: 0.68, instanced: true }, ctx);
    const bracts = new TH.Mesh(O.merge(bractGeos, bractSeeds), leafy);
    bracts.castShadow = true;
    head.add(bracts);
    const bead = () => O.units.lathe([[0.0001, -0.5], [0.4, -0.35], [0.5, 0], [0.4, 0.35], [0.0001, 0.5]], { sides: 10 });
    const glands = O.instanced(bead(), O.material('waxy', { color: 0xffffff, roughness: 0.5 }, ctx), glandItems);
    head.add(glands);

    /* ---- sepals and petals: ten similar rays, sepals below with a spur near the tip, petals between and above ---- */
    const sepalGeos = [], spurGeos = [], petalGeos = [], sepalSeeds = [], petalSeeds = [];
    const ray = (L, W, droop) => O.units.blade({ length: L, segs: 24, cols: 8,
      width: (u) => W / L * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94)), 0.45) * (1 - 0.18 * u),
      bend: (u) => droop * Math.pow(u, 1.3), cup: (v, u) => -0.025 * v * v * (1 - 0.6 * u),
      twist: () => 0, tip: (v) => 1 - 0.04 * v * v });
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * 6.2832 + seed * 6 + rnd.range(-0.05, 0.05);
      const L = rnd.range(0.025, 0.029), g = ray(L, rnd.range(0.0062, 0.0074), rnd.range(0.3, 0.5));
      /* The spur: on the back of the midrib toward the tip, to 5 mm (MP). Built where the blade's midline is. */
      const pa = g.attributes.position, mid = (s) => V().fromBufferAttribute(pa, s * 9 + 4);
      const p0 = mid(20), dir = mid(21).sub(mid(19)).normalize(), back = V(0, -0.25, 0.97).normalize();
      const sp = [p0, p0.clone().addScaledVector(dir, 0.0012).addScaledVector(back, 0.0009),
        p0.clone().addScaledVector(dir, 0.0028).addScaledVector(back, 0.0022)].map((v) => v.toArray());
      const sg = O.units.tube(sp, (u) => 0.00045 * (1 - 0.85 * u), { segs: 8, sides: 6 });
      const M = radial(a, 0.0062, Y0 - 0.0004, rnd.range(0.02, 0.1));
      g.applyMatrix4(M);
      sg.applyMatrix4(M);
      sepalGeos.push(g); spurGeos.push(sg); sepalSeeds.push(rnd());
      const b = a + 6.2832 / 10 + rnd.range(-0.05, 0.05);
      const pg = ray(rnd.range(0.022, 0.025), rnd.range(0.005, 0.006), rnd.range(0.25, 0.4));
      pg.applyMatrix4(radial(b, 0.0058, Y0 - 0.0001, rnd.range(0.05, 0.12)));
      petalGeos.push(pg); petalSeeds.push(rnd());
    }
    const sepalMat = O.material('petal', {
      color: 0xffffff, instanced: true, roughness: 0.62, sheen: 0.4, sheenColor: 0xe8e0f0,
      trans: { color: 0xd6c6ea, scale: 1.0, power: 2.5, ambient: 0.05 },
      hooks: { color: [
        'float u = vUv0.x; float v = abs(vUv0.y - 0.5) * 2.0;',
        /* Whitish lavender inside (the upper, front face), green outside (MP). */
        'vec3 c = gl_FrontFacing ? vec3(0.86, 0.80, 0.91) : vec3(0.34, 0.48, 0.22);',
        'c *= 0.93 + 0.14 * orgNoise(vUv0 * vec2(12.0, 4.0) + vSeed * 20.0);',
        'diffuseColor.rgb *= c;',
        'orgThick = mix(0.5, 1.5, max(smoothstep(0.5, 1.0, v), smoothstep(0.2, 1.0, u)));',
      ].join('\n') },
    }, ctx);
    const sepals = new TH.Mesh(O.merge(sepalGeos, sepalSeeds), sepalMat);
    const spurs = new TH.Mesh(O.merge(spurGeos, sepalSeeds), leafy);
    const petalMat = O.material('petal', {
      color: 0xffffff, instanced: true, roughness: 0.6, sheen: 0.5, sheenColor: 0xf0e6fa,
      trans: { color: 0xc8a6f0, scale: 1.2, power: 2.5, ambient: 0.06 },
      hooks: { color: [
        'float u = vUv0.x; float v = abs(vUv0.y - 0.5) * 2.0;',
        /* White or pale lavender (MP); each petal a little different. */
        'vec3 c = mix(vec3(0.80, 0.70, 0.90), vec3(0.88, 0.82, 0.93), vSeed);',
        'c *= 0.94 + 0.12 * orgNoise(vUv0 * vec2(14.0, 5.0) + vSeed * 30.0);',
        'diffuseColor.rgb *= c;',
        'orgThick = mix(0.4, 1.7, max(smoothstep(0.4, 1.0, v), smoothstep(0.15, 1.0, u)));',
      ].join('\n') },
    }, ctx);
    const petals = new TH.Mesh(O.merge(petalGeos, petalSeeds), petalMat);
    [sepals, spurs, petals].forEach((m) => { m.castShadow = m.receiveShadow = true; head.add(m); });

    /* ---- corona, outer two series: thread-like, 15-30 mm, crisped toward the tip (the realism test). Each filament
     * is its own path: it rises from the throat, spreads near flat over the petals and crimps in a tight wave for its
     * outer part, so no two are alike. ---- */
    const NF = o.filaments ?? 100, filGeos = [], filSeeds = [];
    const filament = (r0, a, L, rise) => {
      const Rv = V(Math.cos(a), 0, Math.sin(a)), Tg = V(-Math.sin(a), 0, Math.cos(a)), n = 60, pts = [];
      /* The crimp: its own wavelength (about 2.5-4 mm), an amplitude that swells and fades, a wobbling phase and a
       * plane that turns along the filament, so the wave reads as crinkled rather than as a spring. */
      const ph = rnd() * 6.28, fr = rnd.range(40, 65), amp = rnd.range(0.0004, 0.0009), sway = rnd.range(-0.07, 0.07);
      const p2 = rnd() * 6.28, p3 = rnd() * 6.28, th0 = rnd() * 6.28, thK = rnd.range(-2.5, 2.5), start = rnd.range(0.3, 0.45);
      const bow = rnd.range(-1, 1) * 0.0008, droop = rnd.range(0.04, 0.15);
      let x = 0, y = 0;
      for (let i = 0; i <= n; i++) {
        const s = i / n;
        if (i) {
          const e = rise * (1 - smooth(0, 0.3, s)) - droop * smooth(0.45, 1, s);
          x += Math.cos(e) * L / n; y += Math.sin(e) * L / n;
        }
        const w = amp * smooth(start, start + 0.3, s) * (0.65 + 0.35 * Math.sin(s * 9 + p2));
        const c = Math.sin(ph + s * fr + 0.9 * Math.sin(s * 14 + p3)), th = th0 + thK * s;
        const side = sway * x + bow * Math.sin(Math.PI * s) + w * c * Math.cos(th);
        pts.push([Rv.x * (r0 + x) + Tg.x * side, Y0 + 0.0002 + y + w * c * Math.sin(th) * 0.8, Rv.z * (r0 + x) + Tg.z * side]);
      }
      return O.units.tube(pts, (u) => 0.00018 * (1 - 0.45 * u), { segs: 90, sides: 5 });
    };
    [[0.0054, 1.0, 0.45], [0.0049, 0.9, 0.75]].forEach(([r0, k, rise], row) => {
      for (let i = 0; i < NF; i++) {
        const a = (i + row * 0.5) / NF * 6.2832 + seed + rnd.range(-0.015, 0.015);
        filGeos.push(filament(r0, a, rnd.range(0.022, 0.028) * k, rise + rnd.range(-0.1, 0.1)));
        filSeeds.push(rnd());
      }
    });
    const filMat = O.material('petal', {
      color: 0xffffff, instanced: true, roughness: 0.5, sheen: 0.35, sheenColor: 0xd8b8f0,
      trans: { color: 0xb070e0, scale: 1.0, power: 2.2, ambient: 0.06 },
      hooks: { color: [
        'float u = vUv0.x; float j = vSeed;',
        /* Pink or lavender to purple, with white to whitish yellow crossbands toward the base (MP). The order here,
         * deep at the base, two pale bands, lavender toward the tip, is inferred. */
        'vec3 c = mix(vec3(0.30, 0.06, 0.38), vec3(0.68, 0.46, 0.84), smoothstep(0.32, 0.95, u));',
        'float b1 = 1.0 - smoothstep(0.0, 0.02, abs(u - 0.13 - 0.04 * (j - 0.5)) - 0.03);',
        'float b2 = 1.0 - smoothstep(0.0, 0.02, abs(u - 0.30 - 0.05 * (j - 0.5)) - 0.04);',
        'c = mix(c, vec3(0.95, 0.93, 0.83), max(b1, b2) * 0.95);',
        'diffuseColor.rgb *= c * (0.9 + 0.2 * j);',
        'orgThick = 1.5;',
      ].join('\n') },
    }, ctx);
    const corona = new TH.Mesh(O.merge(filGeos, filSeeds), filMat);
    corona.castShadow = corona.receiveShadow = true;
    /* A visiting bee stands on the corona: the height of its top, sampled from the filaments in 0.5 mm rings. */
    const SR = 0.016, bins = Array.from({ length: 33 }, () => [0, 0]);
    filGeos.forEach((g) => {
      const pa = g.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const b = Math.round(Math.hypot(pa.getX(i), pa.getZ(i)) / 0.0005);
        if (b < bins.length) { bins[b][0] += pa.getY(i); bins[b][1]++; }
      }
    });
    const topAt = bins.map(([s, n]) => (n ? s / n + 0.0004 : Y0 + 0.0009));
    head.add(corona);

    /* ---- corona, inner series: three of 2 mm capillary filaments, white to whitish yellow with purple tips, radiate
     * or suberect; the innermost series of about 4 mm on a membranous base (its colour unsourced: plain) ---- */
    const strandGeo = O.units.strand({ root: 0xf3edd6, tip: 0xf3edd6, curl: 0.15, segs: 4 });
    const shortItems = [], innerItems = [];
    const ringOf = (list, n, r, L, elev) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.2832 + rnd() * 0.1, e = elev + rnd.range(-0.15, 0.15);
        list.push({ p: [Math.cos(a) * r, Y0 + 0.0001, Math.sin(a) * r],
          n: [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], spin: rnd() * 6.28,
          s: [0.00016, L * rnd.range(0.85, 1.15), 0.00016], c: [1, 1, rnd.range(0.88, 1)], seed: rnd() });
      }
    };
    ringOf(shortItems, 90, 0.0044, 0.002, 0.35);
    ringOf(shortItems, 80, 0.004, 0.002, 0.75);
    ringOf(shortItems, 70, 0.0036, 0.002, 1.15);
    ringOf(innerItems, 60, 0.0031, 0.004, 1.3);
    rnd.shuffle(shortItems); rnd.shuffle(innerItems);
    const shortSeries = O.instanced(strandGeo, O.material('hair', { instanced: true, roughness: 0.5, hooks: { color:
      'diffuseColor.rgb *= mix(vec3(1.0), vec3(0.40, 0.10, 0.48), smoothstep(0.55, 0.8, vUv0.x));' } }, ctx), shortItems);
    const innerSeries = O.instanced(strandGeo, O.material('hair', { instanced: true, roughness: 0.5 }, ctx), innerItems);
    head.add(shortSeries, innerSeries);

    /* Membranous base of the innermost series, the operculum (membranous, about 2 mm, incurved, fringed: a ring of
     * strips joined at the base, curling in), the low nectar ring and the limen cupping the androgynophore. */
    const pale = O.material('petal', { color: 0xe9e4d2, roughness: 0.6, trans: { color: 0xf0e8d0, scale: 0.6 } }, ctx);
    const collar = new TH.Mesh(O.units.lathe([[0.0032, Y0 - 0.0002], [0.0031, Y0 + 0.0007], [0.00305, Y0 + 0.0009]],
      { sides: 40 }), pale);
    const operGeos = [];
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * 6.2832, Rv = V(Math.cos(a), 0, Math.sin(a)), Tg = V(-Math.sin(a), 0, Math.cos(a));
      const g = O.units.blade({ length: 0.002 * rnd.range(0.9, 1.1), segs: 6, cols: 2,
        width: (u) => 0.24 * (1 - 0.8 * u), bend: (u) => 1.5 * u * u });
      g.applyMatrix4(new TH.Matrix4().makeTranslation(Rv.x * 0.0025, Y0 - 0.0001, Rv.z * 0.0025)
        .multiply(new TH.Matrix4().makeBasis(Tg, UP, Rv.clone().negate())));
      operGeos.push(g);
    }
    const operculum = new TH.Mesh(O.merge(operGeos), pale);
    const nectarRing = new TH.Mesh(O.units.lathe([[0.0017, Y0 - 0.0002], [0.0019, Y0 + 0.0002], [0.0021, Y0 + 0.0002],
      [0.0023, Y0 - 0.0002]], { sides: 32 }), pale);
    const limen = new TH.Mesh(O.units.lathe([[0.0009, Y0 - 0.0002], [0.0014, Y0 + 0.0003], [0.00135, Y0 + 0.001],
      [0.00105, Y0 + 0.0011]], { sides: 28 }), pale);
    [collar, operculum, nectarRing, limen].forEach((m) => { m.receiveShadow = true; head.add(m); });

    /* ---- androgynophore, stamens, ovary, styles ---- */
    const YA = Y0 + 0.01;
    const columnMat = O.material('waxy', { color: 0xb9c38e, roughness: 0.55 }, ctx);
    const column = new TH.Mesh(O.units.tube([[0, Y0 - 0.0002, 0], [0, (Y0 + YA) / 2, 0], [0, YA, 0]],
      (u) => 0.00085 + 0.00025 * u * u, { segs: 12, sides: 12 }), columnMat);
    column.castShadow = column.receiveShadow = true;
    head.add(column);

    /* Five stamens from the base of the ovary; anthers pendent, attached toward the middle (MP). */
    const stamenGeos = [], antherItems = [];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * 6.2832 + seed * 2 + rnd.range(-0.08, 0.08), R = [Math.cos(a), Math.sin(a)];
      const end = [R[0] * 0.0078, YA - 0.0028, R[1] * 0.0078];
      stamenGeos.push(O.units.tube([[R[0] * 0.0008, YA - 0.0004, R[1] * 0.0008], [R[0] * 0.0034, YA - 0.0007, R[1] * 0.0034],
        [R[0] * 0.0068, YA - 0.0019, R[1] * 0.0068], end], 0.00034, { segs: 16, sides: 6 }));
      const tw = a + rnd.range(-0.25, 0.25), Rv = V(Math.cos(tw), 0, Math.sin(tw)), Tg = V(-Math.sin(tw), 0, Math.cos(tw));
      antherItems.push({ p: [end[0], end[1] - 0.0008, end[2]], q: new TH.Quaternion().setFromRotationMatrix(
        new TH.Matrix4().makeBasis(Rv, Tg, V(0, -1, 0))), s: [0.0035, 0.0112 * rnd.range(0.94, 1.06), 0.0018], seed: rnd() });
    }
    /* Filaments light green (GB). */
    const stamens = new TH.Mesh(O.merge(stamenGeos), O.material('waxy', { color: 0xb7d39a, roughness: 0.55 }, ctx));
    stamens.castShadow = true;
    head.add(stamens);
    const antherGeo = O.units.lathe([[0.0001, -0.5], [0.3, -0.45], [0.47, -0.3], [0.5, 0], [0.47, 0.3], [0.3, 0.45], [0.0001, 0.5]],
      { sides: 14 });
    /* A slight curve along its length, ends lifted. */
    antherGeo.attributes.position.array.forEach((_, i, A) => { if (i % 3 === 2) A[i] -= 1.6 * A[i - 1] * A[i - 1]; });
    antherGeo.computeVertexNormals();
    /* Anthers 10.5-12 x 3.5 mm, pale light yellow; pollen light yellow (GB), so the pollen side (below) has a granular relief.
     * With the sun low behind the flower they sit in its shade under the cool fill, which turned the yellow olive. Like the
     * filaments and the corona they take a little light through the tissue (the waxy preset's), so their colour holds. */
    const anthers = O.instanced(antherGeo, O.material('velvet', { color: 0xf3e58c, sheenColor: 0xf6eeb8, roughness: 0.8,
      trans: { scale: 1.0, power: 2.5, distort: 0.3, ambient: 0.05 }, hooks: { normal:
      'normal = orgBump(normal, orgNoise(vOrgP.xy * 90.0 + vSeed * 40.0) * 0.00005 * step(0.0, vOrgP.z), 1.0);' } }, ctx),
    antherItems);
    head.add(anthers);

    /* Ovary: ovoid, densely velvety-hairy, whitish (PS, MP); size unsourced, about 5 x 4 mm here. */
    const ova = new TH.Group();
    ova.position.y = YA;
    head.add(ova);
    const ovaryGeo = O.units.lathe([[0.0007, 0], [0.0017, 0.0008], [0.0021, 0.0022], [0.0018, 0.0036], [0.001, 0.0046],
      [0.0001, 0.005]], { sides: 24 });
    const ovary = new TH.Mesh(ovaryGeo, O.material('velvet', { color: 0xd9dcc0, roughness: 0.85, sheen: 1,
      sheenColor: 0xf4f2e6 }, ctx));
    ovary.castShadow = ovary.receiveShadow = true;
    ova.add(ovary);
    const ovaryHairs = O.strands(O.scatter(ovaryGeo, 1400, rnd), { length: 0.0004, width: 0.000035, lean: 0.45,
      comb: () => [0, 1, 0], root: 0xd0d2b8, tip: 0xfafaf2, seed: 23 }, ctx);
    ova.add(ovaryHairs);

    /* Three styles, spreading to somewhat pendant, stigmas capitate (MP); drawn bent down to the anthers. */
    const styleGeos = [], stigmaItems = [];
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * 6.2832 + seed * 2 + 0.63 + rnd.range(-0.1, 0.1), R = [Math.cos(a), Math.sin(a)], top = YA + 0.0047;
      const pts = [[R[0] * 0.0004, top, R[1] * 0.0004], [R[0] * 0.0025, top + 0.0013, R[1] * 0.0025],
        [R[0] * 0.0052, top + 0.0006, R[1] * 0.0052], [R[0] * 0.0068, top - 0.0022, R[1] * 0.0068]];
      styleGeos.push(O.units.tube(pts, (u) => 0.00055 - 0.0001 * u, { segs: 20, sides: 8 }));
      stigmaItems.push({ p: [R[0] * 0.0071, top - 0.0031, R[1] * 0.0071], n: [R[0] * 0.5, -0.86, R[1] * 0.5],
        spin: a, s: [0.0019, 0.0014, 0.0016], seed: rnd() });
    }
    /* Styles and stigmas yellowish green (GB); like the anthers, more light through the tissue so the colour holds in shade. */
    const greenPale = O.material('waxy', { color: 0xbcc777, roughness: 0.5, trans: { scale: 1.0, power: 2.5 } }, ctx);
    const styles = new TH.Mesh(O.merge(styleGeos), greenPale);
    styles.castShadow = true;
    head.add(styles, O.instanced(bead(), greenPale, stigmaItems));

    head.position.copy(tip);
    head.quaternion.copy(headRest);

    /* ---- leaves: deeply 3-lobed, finely serrate, dark green above and paler below (MP, PS, NCSU), on petioles with
     * two glands near the blade; each follows the vine's bend and flutters a little ---- */
    const leafMat = O.material('waxy', {
      color: 0xffffff, roughness: 0.62, clearcoat: 0.1,
      hooks: {
        color: [
          'vec3 c = gl_FrontFacing ? vec3(0.17, 0.29, 0.09) : vec3(0.36, 0.48, 0.24);',
          'diffuseColor.rgb *= c * (0.9 + 0.2 * orgNoise(vUv0 * vec2(26.0, 7.0)));',
        ].join('\n'),
        /* A midrib pressed in and a fine bump; side veins are unsourced and left out. */
        normal: [
          'float vy = abs(vUv0.y - 0.5) * 2.0;',
          'normal = orgBump(normal, (orgNoise(vUv0 * vec2(300.0, 90.0)) * 0.25 - smoothstep(0.08, 0.0, vy) * 0.8) * 0.0005, 1.0);',
        ].join('\n'),
      },
    }, ctx);
    const petioleMat = O.material('stem', { color: 0x5b7834 }, ctx);
    const leaves = [], glandGeo = bead();
    const nl = o.leaves ?? 5;
    for (let i = 0; i < nl; i++) {
      const h = 0.16 + i * (0.68 / Math.max(1, nl - 1)) + rnd.range(-0.03, 0.03);
      const az = face + 1.3 + i * 2.4 + rnd.range(-0.3, 0.3), dirH = V(Math.sin(az), 0, Math.cos(az));
      const Ls = rnd.range(0.075, 0.105), Lp = rnd.range(0.03, 0.05), el = rnd.range(0.45, 0.75);
      const g = new TH.Group(), E = dirH.clone().multiplyScalar(Math.cos(el) * Lp).addScaledVector(UP, Math.sin(el) * Lp);
      const pet = new TH.Mesh(O.units.tube([[0, 0, 0], E.clone().multiplyScalar(0.5).addScaledVector(UP, 0.004).toArray(),
        E.toArray()], 0.0011, { segs: 10, sides: 6 }), petioleMat);
      pet.castShadow = true;
      g.add(pet);
      /* Three lobes from one base; the side lobes spread about 38 degrees from the middle one. */
      const lobes = [[0, 1], [-0.66, 0.86], [0.66, 0.86]].map(([ang, k]) => {
        const L = Ls * k * rnd.range(0.95, 1.05), W = 0.33 * rnd.range(0.9, 1.1);
        const lg = O.units.blade({ length: L, segs: 20, cols: 8,
          width: (u) => W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + u * 0.96)), 0.8) * (1 + 0.035 * Math.sin(u * 80)),
          bend: (u) => rnd.range(0.25, 0.4) * u, cup: (v) => 0.06 * v * v, twist: (u) => 0.08 * u });
        lg.applyMatrix4(new TH.Matrix4().makeRotationZ(ang));
        return lg;
      });
      const blade = new TH.Mesh(O.merge(lobes), leafMat);
      blade.castShadow = blade.receiveShadow = true;
      const Tg = V(-dirH.z, 0, dirH.x);
      blade.matrix.makeTranslation(E.x, E.y, E.z).multiply(new TH.Matrix4().makeBasis(Tg.clone().negate(), dirH, V(0, -1, 0)))
        .multiply(new TH.Matrix4().makeRotationX(-rnd.range(0.1, 0.35)));
      blade.matrixAutoUpdate = false;
      g.add(blade);
      [-1, 1].forEach((s) => {
        const b = new TH.Mesh(glandGeo, petioleMat);
        b.position.copy(E).addScaledVector(dirH, -0.0035).addScaledVector(Tg, s * 0.0011).addScaledVector(UP, 0.0008);
        b.scale.setScalar(0.0011);
        g.add(b);
      });
      const rest = V(...stemAt(h));
      g.position.copy(rest);
      group.add(g);
      leaves.push({ g, h, rest, ph: rnd() * 6.28, axis: Tg });
    }

    /* ---- per frame: the head and leaves ride the vine's bend (the CPU twin of the shader bend) ---- */
    const world = V(), tilt = new TH.Quaternion(), axis = V(), q = new TH.Quaternion();
    function update(st) {
      group.getWorldPosition(world);
      const w = ctx.windWeight.value, b = st.wind.bend(world.x, world.z, H, w, 1, seed), t = st.t || 0;
      head.position.set(tip.x + b.x, tip.y + b.y, tip.z + b.z);
      const ang = Math.atan(Math.hypot(b.tx, b.tz));
      if (ang > 1e-5) tilt.setFromAxisAngle(axis.set(b.tz, 0, -b.tx).normalize(), ang); else tilt.identity();
      head.quaternion.copy(tilt).multiply(headRest);
      leaves.forEach((lf) => {
        const f = lf.h * lf.h;
        lf.g.position.set(lf.rest.x + b.x * f, lf.rest.y + b.y * f, lf.rest.z + b.z * f);
        lf.g.quaternion.copy(q.setFromAxisAngle(lf.axis, 0.06 * w * Math.sin(t * 2.3 + lf.ph)));
      });
    }

    function setDetail(f, spec) {
      O.showFraction(shortSeries, 0.4 + 0.6 * f);
      O.showFraction(innerSeries, 0.4 + 0.6 * f);
      O.showFraction(ovaryHairs, f * (spec.hair ?? 1));
    }

    /* A visiting bee (the bumblebee's visit option) stands on the corona: position and normal in the head's frame for
     * r 0 (centre) .. 1 (16 mm out) and angle a. Inside the filaments' throat it stands at the operculum's height. */
    const coronaH = (R) => {
      const x = Math.min(bins.length - 1.001, Math.max(0, R / 0.0005)), i = Math.floor(x), f = x - i;
      const lo = R < 0.0049 ? Y0 + 0.0009 : topAt[i], hi = R < 0.0049 ? Y0 + 0.0009 : topAt[i + 1];
      return lo + (hi - lo) * f;
    };
    function surface(r, a) {
      const R = r * SR, e = 0.0005, d = (coronaH(R + e) - coronaH(Math.max(0, R - e))) / (2 * e);
      const nl = Math.hypot(d, 1), n = [-Math.cos(a) * d / nl, 1 / nl, -Math.sin(a) * d / nl];
      return { p: [Math.cos(a) * R, coronaH(R), Math.sin(a) * R], n };
    }

    update({ wind: ctx.wind, t: 0 });
    setDetail(0, {});
    return {
      group, head, update, setDetail, surface,
      focus: { center: () => { head.updateWorldMatrix(true, false); return head.localToWorld(V(0, 0.006, 0)); }, radius: 0.04 },
    };
  };
})();
