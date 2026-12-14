/* organic/milkweed.js: common milkweed, Asclepias syriaca, in flower (load after module.js and look.js).
 *
 * From the sources in the showcase's SOURCES.md (keys as listed there: MP-M, NYBG, USFS, WF, MNW, NCSU-M, TNY-M, NI): a stout,
 * unbranched green stem (here 0.7 m; "2 to 5 feet", MNW) with opposite, decussate, oblong-elliptic leaves on short
 * stalks (10-20 cm here; sources run 10-30 cm), darker green above and light green, downy below, the midrib pale with a
 * pink to purplish flush; globose umbels, terminal and axillary on the upper stem (three here; 2-5, USFS), 5-7.5 cm
 * across, slightly pendulous, of 30-60 flowers (20-100 in MP-M) on stalks with a purplish tinge. Each flower is about
 * 13 mm across: five corolla lobes 7-10 mm, reflexed back along the stalk, a dusty mid pink-mauve (the sources range from
 * greenish to deep mauve, plant to plant); five hoods 4-5 mm, spreading to ascending, paler (whitish-purple) with
 * cream tips, each with a short horn curving in over the pale pink column, not past the hood tip.
 * Inferred, no source: stem thickness, lobe and hood width, horn length (~2.5 mm, under the hood), the slight droop of
 * each flower. Left out: the hairs on the stem, stalks and leaf undersides (shown as a paler, rougher underside), the
 * small reflexed calyx hidden under the lobes, and the pollinaria (black knobs seen only at macro range, size unsourced).
 *
 * O.subjects.milkweed(ctx, { height, face }) -> { group, head, update, setDetail, mount, perch, focus }
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  O.subjects.milkweed = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, H = o.height ?? 0.7, seed = rnd(), face = o.face ?? 0;
    const group = new TH.Group();
    const V = (x, y, z) => new TH.Vector3(x, y, z);
    const UP = V(0, 1, 0), out = V(Math.sin(face), 0, Math.cos(face));
    /* A right-handed basis with local +Y along y and +Z along z (made perpendicular), so a blade's front face is the
     * side its bend and cup turn toward. */
    const basis = (y, z) => {
      const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize();
      return new TH.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z);
    };
    const quat = (y, z) => new TH.Quaternion().setFromRotationMatrix(basis(y, z));
    const riders = [];

    /* ---- the stem: stout, unbranched, nearly upright ---- */
    const stemAt = (u) => [out.x * 0.05 * u * u + 0.004 * Math.sin(u * 5 + seed * 6), u * H,
      out.z * 0.05 * u * u + 0.003 * Math.cos(u * 4 + seed * 6)];
    const stemPts = [0, 0.2, 0.4, 0.6, 0.8, 1].map(stemAt);
    const stemMat = O.material('stem', {
      color: 0x5b7a37, seed, wind: { height: H, flex: 1 },
      hooks: { color: 'diffuseColor.rgb *= 0.9 + 0.2 * orgNoise(vec2(vUv0.x * 300.0, vUv0.y * 5.0));' },
    }, ctx);
    const stem = new TH.Mesh(O.units.tube(stemPts, (u) => 0.0045 - 0.0017 * u, { segs: 48, sides: 10 }), stemMat);
    stem.castShadow = stem.receiveShadow = true;
    O.windDepth(stem, stemMat);
    group.add(stem);

    /* ---- leaves: opposite pairs, each pair turned a quarter from the last ---- */
    const leafMat = O.material('waxy', {
      /* A dull mid green above (MP-M, USFS). In the wide view the leaves face away from the low sun and took only the cool
       * fill, which read teal: like the kit's other thin parts they let a little warm light through, and less clearcoat. */
      color: 0x4b6428, roughness: 0.62, clearcoat: 0.04, seed,
      trans: { color: 0x9cb85a, scale: 0.8, power: 2.5, ambient: 0.06 }, wind: { height: 0.15, flex: 0.4 },
      hooks: {
        color: [
          'float cvy = abs(vUv0.y - 0.5) * 2.0; float crib = smoothstep(0.07, 0.0, cvy) * smoothstep(1.0, 0.75, vUv0.x);',
          /* Light green below, darker above (MP-M, USFS); the midrib pale with a pink flush (MP-M, MNW). */
          'if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.25, 0.11), 0.75);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.33, 0.30), crib * 0.7);',
          'diffuseColor.rgb *= mix(0.9, 1.06, orgNoise(vUv0 * vec2(24.0, 9.0)));',
        ].join('\n'),
        /* Downy below (MP-M, MNW): a duller underside. */
        rough: 'if (!gl_FrontFacing) roughnessFactor = 0.85;',
        normal: [
          /* The midrib and the side veins pressed in; the side veins turn and join before the margin (MP-M, MNW). */
          'float vy = abs(vUv0.y - 0.5) * 2.0; float rib = smoothstep(0.07, 0.0, vy);',
          'float side = smoothstep(0.88, 1.0, abs(sin((vUv0.x * 11.0 - vy * 1.3) * 3.1416))) * smoothstep(0.85, 0.6, vy);',
          'float loop = smoothstep(0.05, 0.0, abs(vy - 0.82)) * 0.5;',
          'normal = orgBump(normal, (orgNoise(vUv0 * vec2(300.0, 110.0)) * 0.2 - rib - (side + loop) * 0.4) * 0.0005, 1.0);',
        ].join('\n'),
      },
    }, ctx);
    const nodes = 9;
    for (let n = 0; n < nodes; n++) {
      const h = 0.12 + n * 0.085 + rnd.range(-0.01, 0.01), mid = 1 - Math.abs(n - 3.5) / 5;
      const L = (0.09 + 0.07 * mid) * rnd.range(0.92, 1.08), az0 = n * Math.PI / 2 + seed * 3 + rnd.range(-0.15, 0.15);
      const pitch = 1.15 - 0.45 * n / (nodes - 1);
      for (let k = 0; k < 2; k++) {
        const az = az0 + k * Math.PI, Rv = V(Math.cos(az), 0, Math.sin(az));
        const geo = O.units.blade({
          length: L, segs: 16, cols: 8,
          /* A short stalk (to ~1 cm, MP-M), then an oblong-elliptic blade about half as wide as long, rounded at both ends. */
          width: (u) => u < 0.06 ? 0.05 : 0.48 * Math.pow(Math.sin(Math.PI * Math.min(1, (u - 0.06) / 0.94 * 0.97 + 0.015)), 0.55),
          bend: (u) => 0.9 * u * u, cup: (v) => 0.04 * v * v, twist: (u) => 0.1 * u * (k ? 1 : -1),
        });
        const m = new TH.Mesh(geo, leafMat);
        m.castShadow = m.receiveShadow = true;
        O.windDepth(m, leafMat);
        const dir = Rv.clone().multiplyScalar(Math.sin(pitch)).addScaledVector(UP, Math.cos(pitch));
        const down = Rv.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(UP, -Math.sin(pitch));
        const rest = V(...stemAt(h)).addScaledVector(Rv, 0.003);
        m.position.copy(rest);
        group.add(m);
        riders.push({ g: m, h, rest, restQ: quat(dir, down), flutter: V(-Math.sin(az), 0, Math.cos(az)), ph: rnd() * 6.28 });
      }
    }

    /* ---- one flower, built once and instanced: +Y is the way it faces, the origin is the end of its stalk ---- */
    const lobeGeos = [], hoodGeos = [], hornGeos = [];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2, Rv = V(Math.cos(a), 0, Math.sin(a));
      /* Corolla lobes 7-10 mm (MP-M, NYBG), reflexed back along the stalk (NI). */
      const lobe = O.units.blade({ length: 0.0085, segs: 8, cols: 3,
        width: (u) => 0.32 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.04)), 0.7),
        bend: (u) => 0.6 + 1.5 * Math.min(1, u * 2.2), cup: (v) => 0.1 * v * v });
      lobe.applyMatrix4(new TH.Matrix4().makeTranslation(Rv.x * 0.0012, 0.0006, Rv.z * 0.0012).multiply(basis(Rv, UP.clone().negate())));
      lobeGeos.push(lobe);
      /* Hoods 4-5 mm, spreading to ascending (MP-M, NYBG), between the lobes; cupped, rounded at the tip. */
      const b = a + Math.PI / 5, Hv = V(Math.cos(b), 0, Math.sin(b)), t = 0.45;
      const hy = UP.clone().multiplyScalar(Math.cos(t)).addScaledVector(Hv, Math.sin(t));
      const hz = Hv.clone().multiplyScalar(-Math.cos(t)).addScaledVector(UP, Math.sin(t));
      const hood = O.units.blade({ length: 0.0046, segs: 7, cols: 4,
        width: (u) => 0.46 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))) + 0.03,
        bend: (u) => 0.3 * u, cup: (v) => 0.35 * v * v });
      const base = V(Hv.x * 0.0015, 0.0009, Hv.z * 0.0015);
      hood.applyMatrix4(new TH.Matrix4().makeTranslation(base.x, base.y, base.z).multiply(basis(hy, hz)));
      hoodGeos.push(hood);
      /* The horn: from inside the hood, curving in over the column, not past the hood tip (MP-M). */
      const h0 = base.clone().addScaledVector(hy, 0.0012).addScaledVector(hz, 0.0004);
      hornGeos.push(O.units.tube([h0.toArray(), h0.clone().addScaledVector(hy, 0.0015).toArray(),
        [Hv.x * 0.0009, 0.0041, Hv.z * 0.0009]], (u) => 0.00024 * (1 - 0.75 * u), { segs: 6, sides: 5 }));
    }
    const lobeGeo = O.merge(lobeGeos), hoodGeo = O.merge(hoodGeos), hornGeo = O.merge(hornGeos);
    /* The column (gynostegium): very short-stalked, pale pink (MP-M). */
    const columnGeo = O.units.lathe([[0.0002, 0.0004], [0.0011, 0.0008], [0.0013, 0.0024], [0.001, 0.0033],
      [0.0001, 0.0035]], { sides: 10 });

    const lobeMat = O.material('petal', { color: 0xa9788f, roughness: 0.65, instanced: true,
      trans: { color: 0xc897ae, scale: 0.8, power: 2.5, ambient: 0.05 } }, ctx);
    /* Hoods paler, whitish-purple (MP-M, NYBG), the tips cream (MNW); glabrous (MP-M). */
    const hoodMat = O.material('waxy', { color: 0xe4c6db, roughness: 0.45, instanced: true,
      trans: { scale: 1.0, power: 2.5 },
      hooks: { color: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.78, 0.6), smoothstep(0.6, 1.0, vUv0.x) * 0.55);' } }, ctx);
    const columnMat = O.material('waxy', { color: 0xe6bfcc, roughness: 0.5, instanced: true }, ctx);
    /* Peduncles and flower stalks with a purplish tinge (MP-M). */
    const stalkMat = O.material('stem', { color: 0x75694a, roughness: 0.65 }, ctx);

    /* ---- umbels: one terminal, two axillary on the upper stem (MP-M, USFS) ---- */
    const umbels = [];
    const addUmbel = (h, dir0, len, n) => {
      const g = new TH.Group(), rest = V(...stemAt(h));
      /* The peduncle (3-10 cm, NYBG), arching over so the umbel hangs a little (WF). */
      const d0 = dir0.clone().normalize(), bendTo = d0.clone().setY(d0.y - 0.9).normalize();
      const p1 = d0.clone().multiplyScalar(len * 0.55);
      const C = p1.clone().addScaledVector(d0.clone().lerp(bendTo, 0.5).normalize(), len * 0.45);
      const ped = new TH.Mesh(O.units.tube([[0, 0, 0], p1.toArray(), C.toArray()], 0.0011, { segs: 10, sides: 6 }), stalkMat);
      ped.castShadow = true;
      g.add(ped);
      const axis = d0.clone().lerp(bendTo, 0.7).normalize(), toAxis = new TH.Quaternion().setFromUnitVectors(UP, axis);
      const N = Math.round(n / 0.78), pedGeos = [], items = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - 2 * (i + 0.5) / N;
        if (y < -0.56) continue;
        const r = Math.sqrt(1 - y * y), ph = i * 2.39996 + seed * 5;
        const d = V(r * Math.cos(ph), y, r * Math.sin(ph)).applyQuaternion(toAxis);
        /* Pedicels up to 4 cm (MP-M); here about 2.5 cm, for an umbel 6-7 cm across (MNW, NCSU-M). */
        const pl = 0.025 * rnd.range(0.88, 1.08), end = C.clone().addScaledVector(d, pl);
        const midp = C.clone().addScaledVector(d, pl * 0.5).add(V(0, -0.0015, 0));
        pedGeos.push(O.units.tube([C.toArray(), midp.toArray(), end.toArray()], 0.00045, { segs: 4, sides: 4 }));
        /* Each flower droops a little on its stalk (NCSU-M, inferred how far). */
        const fa = d.clone().add(V(0, -0.3, 0)).normalize();
        const side = Math.abs(fa.y) > 0.95 ? V(1, 0, 0) : UP;
        const q = quat(fa, side.clone().cross(fa)).multiply(new TH.Quaternion().setFromAxisAngle(UP, rnd() * 1.26));
        const k = rnd.range(0.9, 1.05);
        items.push({ p: end.toArray(), q, s: rnd.range(0.94, 1.06), c: [k, k * rnd.range(0.96, 1.02), k], seed: rnd() });
      }
      const pedicels = new TH.Mesh(O.merge(pedGeos), stalkMat);
      pedicels.castShadow = true;
      g.add(pedicels);
      const lobes = O.instanced(lobeGeo, lobeMat, items);
      const hoods = O.instanced(hoodGeo.clone(), hoodMat, items.map((it) => Object.assign({}, it, { c: undefined })));
      const horns = O.instanced(hornGeo.clone(), hoodMat, items.map((it) => Object.assign({}, it, { c: undefined })));
      const cols = O.instanced(columnGeo.clone(), columnMat, items.map((it) => Object.assign({}, it, { c: undefined })));
      g.add(lobes, hoods, horns, cols);
      g.position.copy(rest);
      group.add(g);
      const u = { g, h, rest, restQ: new TH.Quaternion(), center: C, horns };
      riders.push(u);
      umbels.push(u);
    };
    /* Every tier keeps the full flower count: the low tier thins the border, not the subject you inspect. */
    const tipDir = V(...stemPts[5]).sub(V(...stemAt(0.95))).normalize();
    addUmbel(1, tipDir.clone().addScaledVector(out, 0.35), 0.045, 54);
    [0.92, 0.84].forEach((h, i) => {
      const az = (nodes - 1 - i) * Math.PI / 2 + seed * 3 + Math.PI / 4;
      addUmbel(h, V(Math.cos(az), 0.9, Math.sin(az)), 0.05, 40 - i * 6);
    });

    /* ---- per frame: leaves and umbels ride the stem's bend (the CPU twin of the shader bend) ---- */
    const world = V(), tilt = new TH.Quaternion(), axis = V(), q = new TH.Quaternion();
    function update(st) {
      group.getWorldPosition(world);
      const w = ctx.windWeight.value, b = st.wind.bend(world.x, world.z, H, w, 1, seed), t = st.t || 0;
      const ang = Math.atan(Math.hypot(b.tx, b.tz));
      if (ang > 1e-5) axis.set(b.tz, 0, -b.tx).normalize();
      riders.forEach((r) => {
        const f = r.h * r.h;
        r.g.position.set(r.rest.x + b.x * f, r.rest.y + b.y * f, r.rest.z + b.z * f);
        if (ang > 1e-5) tilt.setFromAxisAngle(axis, ang * r.h); else tilt.identity();
        r.g.quaternion.copy(tilt).multiply(r.restQ);
        if (r.flutter) r.g.quaternion.multiply(q.setFromAxisAngle(r.flutter, 0.05 * w * Math.sin(t * 2.1 + r.ph)));
      });
    }

    function setDetail(f) {
      /* The horns are a millimetre or two across: drawn only near. */
      umbels.forEach((u) => O.showFraction(u.horns, f > 0.3 ? 1 : 0));
    }

    /* A rider (the swallowtail) stands on the crown of the top umbel: perch(r, a) gives a point on the flower tops and
     * its normal, in the umbel's frame, for r 0 at the top .. 1 about 50 degrees down its side and a the angle round. */
    const crown = umbels[0];
    function perch(r, a) {
      const s = Math.sin(r * 0.9), n = [s * Math.cos(a), Math.cos(r * 0.9), s * Math.sin(a)], R = 0.0262;
      return { p: [crown.center.x + n[0] * R, crown.center.y + n[1] * R, crown.center.z + n[2] * R], n };
    }
    function mount(rider) { crown.g.add(rider.group); rider.host = { perch, head: crown.g }; }

    update({ wind: ctx.wind, t: 0 });
    setDetail(0);
    const head = umbels[0].g;
    return {
      group, head, update, setDetail, mount, perch,
      focus: { center: () => { head.updateWorldMatrix(true, false); return head.localToWorld(umbels[0].center.clone()); }, radius: 0.05 },
    };
  };
})();
