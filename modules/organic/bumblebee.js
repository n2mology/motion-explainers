/* organic/bumblebee.js: common eastern bumble bee worker, Bombus impatiens (load after module.js and look.js).
 *
 *   { type: 'bumblebee', id, on: '<flower id>', visit, visitFrom, size: 0.014, r: 0.3, speed: 0.5, hair: 1, seed }
 *
 * Ridden on a host subject that offers surface(r, a) (the coneflower does): the bee forages over the disc (r 0 centre
 * .. 1 rim) in a seeded, looping schedule of floret probes, short tripod-gait walks, grooming and hop-flights, starting
 * on ring o.r. With visit: '<id>' (a subject with surface(), the maypop) it also flies there, works it on the side
 * facing o.visitFrom (a view's az) and flies back. Built in millimetres in its own group.
 * Anatomy follows Colla et al. 2011 (USFS bumble bee guide, east), the Minnesota Bee Atlas, BeeSpotter, Animal
 * Diversity Web and the Connecticut bumble bee guide, checked 2026-12-11: worker 8.5-16 mm; thorax and the first
 * abdominal segment (T1) pale yellow; black hairs between the wing bases, often worn bare; T2 on all black; face black
 * with a few yellow hairs; sides of the thorax yellow down to the leg bases; legs mostly black; hair short and even;
 * antennae of 12 segments (female); three ocelli and two compound eyes; the hind tibia smooth and ringed with stiff
 * bristles (the corbicula). The pollen load is drawn yellow, inferred from the flower's yellow pollen. Wing tint and
 * venation are not in those sources, so the wings are a plain clear film.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;
  const MM = 0.001;

  O.subjects.bumblebee = function (ctx, o = {}) {
    const TH = T(), rnd = ctx.rng, seed = rnd(), M = new TH.Matrix4(), Q = new TH.Quaternion(), E = new TH.Euler();
    const group = new TH.Group(), body = new TH.Group();
    group.add(body);
    body.scale.setScalar(MM * (o.size ?? 0.014) / 0.014);
    const place = (g, p, r = [0, 0, 0], s = [1, 1, 1]) => g.applyMatrix4(M.compose(new TH.Vector3(...p),
      Q.setFromEuler(E.set(r[0], r[1], r[2])), new TH.Vector3(...s)));
    const hairK = o.hair ?? 1, piles = [];
    const YEL = [0.93, 0.74, 0.26], BLK = [0.045, 0.04, 0.035];

    /* ---- cuticle: black, a little glossy where the hair parts ---- */
    const cuticle = O.material('chitin', { color: 0x111010, roughness: 0.38,
      hooks: { normal: 'normal = orgBump(normal, orgNoise(vOrgP.xz * 30.0 + vOrgP.y * 17.0) * 0.004, 1.0);' } }, ctx);
    const part = (geo, mat = cuticle) => {
      const m = new TH.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      return m;
    };

    /* ---- head, thorax and abdomen, in mm: +Z forward, +Y up, origin on the surface the feet stand on ---- */
    const TC = [0, 3.2, 1.8], HC = [0, 3.0, 5.0], AB = [0, 3.0, -0.4];
    const thoraxGeo = place(new TH.SphereGeometry(1, 36, 24), TC, [0, 0, 0], [2.3, 2.1, 2.3]);
    const headGeo = place(new TH.SphereGeometry(1, 28, 20), HC, [0.35, 0, 0], [1.6, 1.5, 1.1]);
    /* Abdomen: six tergites, each a slight swell with a step at its hind margin. Profile drawn along +Y, then laid
     * back along -Z and tipped a little down. Bounds of T1..T6 along its length u (0 front .. 1 tip). */
    const TB = [0, 0.16, 0.36, 0.55, 0.72, 0.87, 1], AL = 7.2;
    const rAt = (u) => {
      const env = 2.65 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.93)), 0.7) * (u < 0.08 ? 0.55 + u / 0.08 * 0.45 : 1);
      let k = 0;
      while (k < 5 && u > TB[k + 1]) k++;
      const f = (u - TB[k]) / (TB[k + 1] - TB[k]);
      return Math.max(0.05, env * (0.955 + 0.045 * Math.sin(Math.PI * Math.min(1, f * 1.15))));
    };
    const prof = [];
    for (let i = 0; i <= 64; i++) { const u = i / 64; prof.push([u >= 1 ? 0.0001 : rAt(u), u * AL]); }
    const abdGeo = O.units.lathe(prof, { sides: 36 });
    place(abdGeo, [0, 0, 0], [0, 0, 0], [1, 1, 0.86]);
    place(abdGeo, AB, [-Math.PI / 2 - 0.18, 0, 0]);
    const thorax = part(thoraxGeo), head = new TH.Group(), abdomen = new TH.Group();
    head.add(part(headGeo));
    abdomen.add(part(abdGeo));
    body.add(thorax, head, abdomen);

    /* ---- pile: strands scattered by region; colour by where each hair grows ---- */
    const pile = (geo, n, len, color, keep, parent, comb) => {
      const pts = O.scatter(geo, Math.round(n * hairK), rnd, keep);
      const m = O.strands(pts, { length: len, lengthVar: 0.15, width: 0.032, lean: 0.38, curl: 0.18, root: 0x5a4a30,
        tip: 0xffffff, seed: Math.floor(rnd() * 1e6), color, comb: comb || (() => [0, 0.2, -1]),
        /* A dim warm sheen and low specular, so the black pile stays black (a bright sheen read it grey). */
        material: { roughness: 0.55, sheenColor: 0x4a4030, specularIntensity: 0.35 } }, ctx);
      parent.add(m);
      piles.push(m);
      return m;
    };
    const rel = (p, c) => [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    /* Black between the wing bases (a dorsal disc), often worn bare: there half the hairs are gone. */
    const thoraxBlack = (q) => q[1] > 0.9 && (q[0] / 1.15) ** 2 + ((q[2] + 0.1) / 1.25) ** 2 < 1;
    pile(thoraxGeo, 9000, 0.85, (pt) => {
      const q = rel(pt.p, TC);
      return thoraxBlack(q) || q[1] < -1.3 ? BLK : YEL;
    }, (pt) => (thoraxBlack(rel(pt.p, TC)) ? 0.5 : 1), thorax);
    pile(abdGeo, 11000, 0.62, (pt) => (pt.uv[1] < TB[1] + 0.02 && pt.n[1] > -0.55 ? YEL : BLK), null, abdomen);
    pile(headGeo, 2600, 0.5, () => (rnd() < 0.05 ? YEL : BLK), (pt) => (rel(pt.p, HC)[2] > -0.6 ? 1 : 0.3), head,
      () => [0, 1, 0.3]);

    /* ---- eyes and ocelli: dark, glossy, finely faceted ---- */
    const eyeMat = O.material('chitin', { color: 0x0d0b0a, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12,
      hooks: { normal: [
        'vec2 fp = vec2(vOrgP.y * 30.0 + vOrgP.z * 18.0, vOrgP.z * 30.0 - vOrgP.y * 18.0);',
        'vec2 fc = fract(fp) - 0.5; normal = orgBump(normal, -dot(fc, fc) * 0.02, 1.0);',
      ].join('\n') } }, ctx);
    [-1, 1].forEach((sx) => {
      const eg = place(new TH.SphereGeometry(1, 24, 18), [sx * 1.25, 3.25, 5.05], [0.35, sx * 0.25, 0], [0.55, 1.25, 0.8]);
      head.add(part(eg, eyeMat));
    });
    [[-0.35, 4.35, 4.85], [0.35, 4.35, 4.85], [0, 4.45, 5.25]].forEach((p) => {
      head.add(part(place(new TH.SphereGeometry(0.13, 10, 8), p), eyeMat));
    });

    /* ---- antennae: scape, pedicel and ten flagellomeres (12 segments); elbowed; they twitch ---- */
    const antennae = [-1, 1].map((sx) => {
      const segs = [], g = new TH.Group();
      let p = new TH.Vector3(0, 0, 0), d = new TH.Vector3(sx * 0.25, 0.85, 0.45).normalize();
      const lens = [1.15, 0.28].concat(Array(10).fill(0.3));
      lens.forEach((L, i) => {
        if (i === 1) d.set(sx * 0.35, 0.15, 0.95).normalize();
        if (i > 1) d.add(new TH.Vector3(0, -0.06, 0)).normalize();
        const r = i === 0 ? 0.11 : 0.1;
        const sg = O.units.lathe([[0.0001, 0], [r * 0.8, L * 0.1], [r, L * 0.5], [r * 0.85, L * 0.95], [0.0001, L]], { sides: 8 });
        sg.applyMatrix4(M.compose(p, Q.setFromUnitVectors(new TH.Vector3(0, 1, 0), d), new TH.Vector3(1, 1, 1)));
        segs.push(sg);
        p = p.clone().addScaledVector(d, L * 0.96);
      });
      const am = part(O.merge(segs), O.material('matte', { color: 0x161412, roughness: 0.6 }, ctx));
      g.add(am);
      g.position.set(sx * 0.38, 3.4, 5.95);
      head.add(g);
      return g;
    });

    /* ---- wings: two pairs folded flat over the abdomen; clear film (tint and venation are unsourced) ---- */
    /* A clear membrane: low roughness so the transmission pass doesn't frost it into a grey plate. */
    const wingMat = O.material('film', { color: 0xffffff, roughness: 0.03, transmission: 1, iridescence: 0.5 }, ctx);
    const wing = (L, wmax, peak) => O.units.blade({ length: L, segs: 16, cols: 6,
      width: (u) => wmax / L * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, peak) * 0.98 + 0.02)), 0.6),
      bend: () => 0, cup: (v) => 0.004 * v * v });
    const wings = new TH.Group(), hinges = [];
    [-1, 1].forEach((sx) => {
      const fw = place(wing(9.4, 2.9, 0.75), [0, 0, 0], [-Math.PI / 2, 0, 0]);
      place(fw, [sx * 1.2, 5.9, 1.1], [-0.09, sx * 0.13, sx * 0.05]);
      const hw = place(wing(6.6, 2.0, 0.8), [0, 0, 0], [-Math.PI / 2, 0, 0]);
      place(hw, [sx * 1.0, 5.75, 0.2], [-0.09, sx * 0.2, sx * 0.04]);
      const fm = new TH.Mesh(fw, wingMat), hm = new TH.Mesh(hw, wingMat);
      fm.renderOrder = hm.renderOrder = 2;
      /* Each side turns on a hinge at the wing bases, so the wings can open and beat for a hop. */
      const hinge = new TH.Group();
      hinge.position.set(sx * 1.1, 5.85, 0.9);
      fm.position.set(-sx * 1.1, -5.85, -0.9); hm.position.copy(fm.position);
      hinge.add(fm, hm);
      wings.add(hinge);
      hinges.push({ g: hinge, sx });
    });
    body.add(wings);

    /* ---- legs: coxa, femur, tibia, tarsus; mostly black; the hind tibia flat, smooth, fringed, with a pollen load ---- */
    const legMat = O.material('chitin', { color: 0x141211, roughness: 0.42 }, ctx);
    const pollenMat = O.material('velvet', { color: 0xe0a826, roughness: 0.9,
      hooks: { normal: 'normal = orgBump(normal, orgNoise(vOrgP.xy * 22.0 + vOrgP.z * 13.0) * 0.06, 1.0);' } }, ctx);
    const legs = [];
    const LEGS = [
      { z: 3.0, rest: -0.65, f: 2.2, t: 2.0, s: 2.4 },
      { z: 1.6, rest: 0.05, f: 2.6, t: 2.4, s: 2.8 },
      { z: 0.2, rest: 0.75, f: 3.0, t: 3.4, s: 3.2, hind: true },
    ];
    LEGS.forEach((spec, pair) => [-1, 1].forEach((sx) => {
      const mirror = new TH.Group(), swing = new TH.Group(), cy = 1.5;
      mirror.position.set(sx * 0.9, cy, spec.z);
      mirror.scale.x = sx;
      mirror.add(swing);
      const knee = new TH.Vector3(0.4 + spec.f * 0.85, spec.f * 0.5, 0);
      const ankle = knee.clone().add(new TH.Vector3(spec.t * 0.45, -spec.t * 0.9, 0));
      const drop = -cy - ankle.y, tipX = ankle.x + Math.sqrt(Math.max(0.1, spec.s * spec.s - drop * drop));
      const seg = (a, b, r0, r1, sq) => O.units.tube([a.toArray(), a.clone().lerp(b, 0.5).toArray(), b.toArray()],
        (u) => r0 + (r1 - r0) * u, { segs: 8, sides: 8, squash: sq });
      const geos = [
        seg(new TH.Vector3(0, 0, 0), new TH.Vector3(0.45, -0.05, 0), 0.42, 0.38),
        seg(new TH.Vector3(0.4, 0, 0), knee, 0.4, 0.32),
        seg(knee, ankle, 0.28, spec.hind ? 0.62 : 0.3, spec.hind ? () => 0.4 : null),
        seg(ankle, new TH.Vector3(tipX, -cy, 0), spec.hind ? 0.36 : 0.2, 0.09, spec.hind ? (u) => 0.45 + 0.55 * u : null),
      ];
      const lm = part(O.merge(geos), legMat);
      swing.add(lm);
      /* Short black hairs on femur and tibia. */
      const hairPts = O.scatter(O.merge(geos.slice(1, 3)), Math.round(260 * hairK), rnd);
      const lh = O.strands(hairPts, { length: 0.35, width: 0.025, lean: 0.55, root: 0x111111, tip: 0x2a2622,
        color: () => [1, 1, 1], seed: Math.floor(rnd() * 1e6), comb: () => [1, -0.5, 0] }, ctx);
      swing.add(lh);
      piles.push(lh);
      if (spec.hind) {
        /* Corbicula: stiff bristles along both edges of the tibia, curving over the load. */
        const dir = ankle.clone().sub(knee).normalize(), out = new TH.Vector3(-dir.y, dir.x, 0);
        const fringe = [];
        for (let i = 0; i < 70; i++) {
          const u = 0.15 + 0.8 * (i % 35) / 35, side = i < 35 ? 1 : -1;
          const p = knee.clone().lerp(ankle, u).add(new TH.Vector3(0, 0, side * 0.5 * (0.4 + 0.6 * u)));
          fringe.push({ p: p.toArray(), n: out.clone().multiplyScalar(0.6).add(new TH.Vector3(0, 0, side * 0.8)).normalize().toArray() });
        }
        const fr = O.strands(fringe, { length: 1.1, width: 0.04, lean: 0.2, curl: -0.45, root: 0x221d18, tip: 0x6a5c48,
          color: () => [1, 1, 1], seed: 31 + pair, comb: () => out.toArray() }, ctx);
        swing.add(fr);
        piles.push(fr);
        const lg = place(new TH.SphereGeometry(1, 18, 14), [0, 0, 0], [0, 0, 0], [0.55, 1.0, 0.5]);
        const at = knee.clone().lerp(ankle, 0.58).addScaledVector(out, 0.42);
        lg.applyMatrix4(M.compose(at, Q.setFromUnitVectors(new TH.Vector3(0, 1, 0), dir), new TH.Vector3(1, 1, 1)));
        swing.add(part(lg, pollenMat));
      }
      body.add(mirror);
      legs.push({ swing, rest: spec.rest, pair, sx, tripod: (pair + (sx > 0 ? 1 : 0)) % 2 });
    }));

    /* ---- foraging: a seeded schedule of floret probes, short walks, grooming and hop-flights across the disc ----
     * Timing from studies of Bombus (SOURCES.md): a floret probe takes 0.24-0.85 s; a bee walks about 40 mm/s, some
     * 4 steps a second; it lands in about 0.6 s, hovering 50-120 ms just before touchdown, antennae first and legs out;
     * wings beat 155-205 Hz, so they are drawn as a blur; the abdomen pumps near 5 Hz in bouts. Hops within one head,
     * the turn before a walk, grooming and the antenna tap rate are estimates. The schedule is a pure function of
     * time and loops back to its start, so print and re-entry always show the same pose.
     * With visit: '<id>' (module.js hands over that subject's surface) the bee spends 13-16 s on its head (KL: 2-16 s
     * per head), flies there, works it and flies back. Between heads it flies 0.36-0.44 m/s (OH) after a short lift
     * (estimate), and covers its last 10 cm in about 0.62 s (DV), slowing in two bursts with a hover 8 mm out.
     * On the maypop (carpenter bees stand in for a large bee; nothing measures Bombus there): it lands on the corona,
     * faces the column and works the nectar ring under the hanging anthers, which brush its back, going round the
     * column between probes of a few seconds (KR, BV, SQ); Xylocopa visits last 4-21 s (SQ, PU, MS). Three probes of
     * 1.8-3 s, the shuffle angle, the lift and the crouch are estimates. */
    const R0 = o.r ?? 0.3, SPEED = 0.0405, UP = new TH.Vector3(0, 1, 0), WUP = new TH.Vector3(0, 1, 0);
    const P = new TH.Vector3(), N = new TH.Vector3(), Tg = new TH.Vector3(), X = new TH.Vector3(), B = new TH.Matrix4();
    const P0 = new TH.Vector3(), P1 = new TH.Vector3(), PA = new TH.Vector3(), PB = new TH.Vector3(), PH = new TH.Vector3();
    const N1 = new TH.Vector3(), D = new TH.Vector3(), QB = new TH.Quaternion(), Q0 = new TH.Quaternion();
    const Q1 = new TH.Quaternion(), QT = new TH.Quaternion(), QH = new TH.Quaternion();
    const ss = (e0, e1, x) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
    const turn = (h0, h1, k) => h0 + (((h1 - h0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
    /* A wing position that changes every frame: at 155-205 Hz no frame rate can show the beat, only a blur. */
    const blurBeat = (t, i) => {
      const x = Math.sin((Math.floor(t * 240) + i * 37) * 12.9898) * 43758.5453;
      return (x - Math.floor(x)) * 2 - 1;
    };
    const radius = (H) => { const p = H.surface(1, 0).p; return Math.hypot(p[0], p[2]); };
    /* The bee's pose on a host, in the host head's frame. */
    function hostPose(H, r, a, h, lift, air, outP, outQ) {
      const s = H.surface(r, a);
      outP.fromArray(s.p).addScaledVector(N.fromArray(s.n), lift);
      N.fromArray(s.n).lerp(UP, 0.45 + 0.5 * air).normalize();
      Tg.set(Math.cos(h), 0, Math.sin(h)).addScaledVector(N, -Tg.dot(N)).normalize();
      X.crossVectors(N, Tg).normalize();
      outQ.setFromRotationMatrix(B.makeBasis(X, N, Tg));
      return s;
    }
    let plan = null;
    function build(home, away) {
      const rr = O.rng(Math.floor(seed * 1e6) + 11), Rd = radius(home);
      const segs = [], a00 = seed * 6.28, h00 = a00 + Math.PI / 2;
      let t = 0, r = R0, a = a00, h = h00, walk = 0, lastHop = 0, roll = 1, on = 'home';
      const push = (type, dur, r1, a1, h1, extra) => {
        segs.push(Object.assign({ type, on, t0: t, dur, r0: r, a0: a, h0: h, r1, a1, h1: h1, walk0: walk }, extra));
        t += dur; r = r1; a = a1; h = h1; if (type === 'step') walk += dur;
      };
      const hop = (r1, a1) => {
        const x0 = Math.cos(a) * r, z0 = Math.sin(a) * r, x1 = Math.cos(a1) * r1, z1 = Math.sin(a1) * r1;
        const dir = Math.atan2(z1 - z0, x1 - x0);
        push('hop', rr.range(0.9, 1.4), r1, a1, dir, { hz: rr.range(0.006, 0.011) }); lastHop = t;
      };
      /* A flight to another head: lift, cruise at 0.36-0.44 m/s, the last 10 cm in 0.62 s. Its length is measured on
       * the hosts at rest. */
      const fly = (to, r1, a1, h1) => {
        const H0 = on === 'home' ? home : away, H1 = to === 'home' ? home : away;
        hostPose(H0, r, a, h, 0, 0, P0, QB); H0.head.updateWorldMatrix(true, false); P0.applyMatrix4(H0.head.matrixWorld);
        hostPose(H1, r1, a1, h1, 0, 0, P1, QB); H1.head.updateWorldMatrix(true, false); P1.applyMatrix4(H1.head.matrixWorld);
        const up = 0.3, land = 0.62, cruise = Math.max(0.3, P0.distanceTo(P1) - 0.1) / rr.range(0.36, 0.44);
        segs.push({ type: 'fly', on: on, to, t0: t, dur: up + cruise + land, up, cruise, land, r0: r, a0: a, h0: h,
          r1, a1, h1, walk0: walk, arc: rr.range(0.012, 0.025) });
        t += up + cruise + land; r = r1; a = a1; h = h1; on = to;
      };
      let prev = 'probe';
      const forage = (until) => {
        while (t < until) {
          const u = rr();
          if (t - lastHop > rr.range(12, 20)) {
            hop(rr.range(0.15, 0.75), a + (rr() < 0.5 ? -1 : 1) * rr.range(1.0, 2.6));
          } else if (prev === 'probe' && u < 0.1) {
            push('groom', rr.range(0.8, 2.0), r, a, h);
          } else if (prev === 'probe' && u < 0.82 || prev !== 'probe' && u < 0.15) {
            let h1 = h + rr.range(-1.0, 1.0), d = rr.range(0.003, 0.008) / Rd;
            let x = Math.cos(a) * r + Math.cos(h1) * d, z = Math.sin(a) * r + Math.sin(h1) * d;
            if (Math.hypot(x, z) > 0.78 || Math.hypot(x, z) < 0.12) {
              h1 = Math.atan2(-Math.sin(a), -Math.cos(a)) + rr.range(-0.7, 0.7) + (Math.hypot(x, z) < 0.12 ? Math.PI : 0);
              x = Math.cos(a) * r + Math.cos(h1) * d; z = Math.sin(a) * r + Math.sin(h1) * d;
            }
            push('step', d * Rd / SPEED, Math.hypot(x, z), Math.atan2(z, x), h1);
          } else {
            push('probe', rr.range(0.24, 0.85), r, a, h, { roll: (roll = -roll) * rr.range(0.5, 1) });
          }
          prev = segs[segs.length - 1].type;
        }
      };
      if (!away) {
        forage(40);
        hop(R0, a00 + Math.round((a - a00) / 6.283185) * 6.283185);
        segs[segs.length - 1].h1 = turn(h, h00, 1);
        return { segs, loop: t };
      }
      forage(rr.range(13, 16));
      /* On the maypop: land on the corona facing the column, step in under the anthers, then three probes with a
       * shuffle round the column between them, and back off a step before lifting. */
      /* It works the side of the flower that faces o.visitFrom (a view's az), passing through it in one direction:
       * part of a circuit (KR: "at least one complete circuit" for Xylocopa; how much is unsourced). */
      const Ra = radius(away), rIn = 0.0096 / Ra, inward = (ang) => ang + Math.PI, side = rr() < 0.5 ? 1 : -1;
      const az = o.visitFrom ?? 0, c = new TH.Vector3(Math.sin(az), 0, Math.cos(az))
        .applyQuaternion(away.head.getWorldQuaternion(new TH.Quaternion()).invert());
      const aL = Math.atan2(c.z, c.x) - side * 0.9;
      fly('away', 0.0128 / Ra, aL, inward(aL));
      push('step', (0.0128 - 0.0096) / SPEED, rIn, aL, inward(aL), { crouch: 1 });
      for (let i = 0; i < 3; i++) {
        push('probe', rr.range(1.8, 3.0), r, a, h, { deep: 1, roll: (roll = -roll) * rr.range(0.5, 1) });
        if (i < 2) {
          const da = side * rr.range(0.75, 1.0), a1 = a + da, d = 2 * 0.0096 * Math.sin(Math.abs(da) / 2);
          push('step', d / SPEED, rIn, a1, inward(a1) - side * 0.35);
          push('turn', 0.25, r, a, inward(a));
        }
      }
      push('step', 0.004 / SPEED, 0.0122 / Ra, a, h, { back: 1 });
      fly('home', R0, a00, h00);
      return { segs, loop: t };
    }
    /* The stop camera's target (module.js follow): the bee itself, except around a flight. There the target glides
     * from the take-off spot to the landing spot over a longer window (FPRE s before lift-off to FPOST s after
     * touchdown) while the camera pulls back to hold span metres of the garden, so the bee crosses the frame instead
     * of the frame whipping after it and lurching with each landing burst. A pure function of time, like the bee. */
    const FPRE = 0.8, FPOST = 1.1, QF = new TH.Quaternion();
    const follow = { w: 0, k: 0, out: 0, span: 0, lift: 0, up: new TH.Vector3(0, 1, 0), a: new TH.Vector3(), b: new TH.Vector3() };
    const centre = () => thorax.localToWorld(new TH.Vector3(...TC));
    const self = { group, setDetail, update, focus: {
      center: centre,
      get radius() { return 0.009 + 0.5 * follow.span * follow.out; },
      follow: () => {
        const c = centre();
        if (follow.w > 0) c.lerp(follow.a.clone().lerp(follow.b, follow.k).addScaledVector(follow.up, follow.lift), follow.w);
        return { target: c.toArray(), out: follow.out, span: follow.span };
      },
    } };
    function update(st) {
      const t = st.t || 0, host = self.host;
      if (!host || !host.surface) return;
      if (!plan) self.plan = plan = build(host, self.visit);
      const tt = ((t % plan.loop) + plan.loop) % plan.loop;
      follow.w = 0; follow.out = 0; follow.span = 0; follow.lift = 0;
      for (const f of plan.segs) {
        if (f.type !== 'fly') continue;
        const W = FPRE + f.dur + FPOST, d = (((tt - f.t0 + FPRE) % plan.loop) + plan.loop) % plan.loop;
        if (d >= W) continue;
        const u = d / W, F0 = f.on === 'away' ? self.visit : host, F1 = f.to === 'away' ? self.visit : host;
        hostPose(F0, f.r0, f.a0, f.h0, 0, 0, follow.a, QF); follow.a.applyMatrix4(F0.head.matrixWorld);
        hostPose(F1, f.r1, f.a1, f.h1, 0, 0, follow.b, QF); follow.b.applyMatrix4(F1.head.matrixWorld);
        /* The glide runs from half the lead-in to half the run-out: it barely moves before lift-off (the camera
         * first pulls back on the bee) and has caught up soon after touchdown. */
        const g = Math.min(1, Math.max(0, (d - FPRE / 2) / (W - FPRE / 2 - FPOST / 2)));
        follow.k = g * g * g * (g * (g * 6 - 15) + 10);
        follow.w = ss(0, FPRE / W, u) * (1 - ss(1 - FPOST / W, 1, u));
        follow.out = Math.sin(Math.PI * u) ** 2;
        /* The glide rises with the flight's arc (it cruises some 5 cm up) and the frame holds most of the hop. */
        follow.lift = 0.04 * Math.sin(Math.PI * follow.k);
        follow.span = 0.7 * follow.a.distanceTo(follow.b);
      }
      let i = 0; while (i < plan.segs.length - 1 && plan.segs[i + 1].t0 <= tt) i++;
      const sg = plan.segs[i], k = Math.min(1, (tt - sg.t0) / sg.dur), type = sg.type;
      let r = sg.r0, a = sg.a0, h = sg.h0, lift = 0, air = 0, open = 0, kf = 0, reach = 0;
      const H = sg.on === 'away' ? self.visit : host;
      if (type === 'step') {
        const km = ss(0, 1, k); r = sg.r0 + (sg.r1 - sg.r0) * km; a = turn(sg.a0, sg.a1, km); h = turn(sg.h0, sg.h1, ss(0, 0.4, k));
      } else if (type === 'turn') {
        h = turn(sg.h0, sg.h1, ss(0, 1, k));
      } else if (type === 'hop') {
        /* Wings open on the spot, a flight arc, a short hover just above the landing spot, then touchdown. */
        kf = ss(0.15, 0.82, k); open = ss(0, 0.15, k) * (1 - ss(0.95, 1, k));
        r = sg.r0 + (sg.r1 - sg.r0) * kf; a = sg.a0 + (sg.a1 - sg.a0) * kf;
        const face = turn(sg.h0, Math.atan2(Math.sin(sg.a1) * sg.r1 - Math.sin(sg.a0) * sg.r0,
          Math.cos(sg.a1) * sg.r1 - Math.cos(sg.a0) * sg.r0), ss(0.02, 0.18, k));
        h = turn(face, sg.h1, ss(0.8, 0.95, k));
        lift = sg.hz * Math.sin(Math.PI * kf) + 0.0015 * ss(0.1, 0.2, k) * (1 - ss(0.9, 0.97, k));
        air = ss(0.12, 0.2, k) * (1 - ss(0.92, 0.98, k));
        reach = ss(0.7, 0.9, k);
      }
      if (type === 'fly') {
        /* In world space, parented to the scene: lift off, cruise in a shallow arc, two slowing bursts to a hover
         * 8 mm out (legs reaching), touchdown, wings folding. Both ends are read live, so the flowers may sway. */
        const H0 = sg.on === 'away' ? self.visit : host, H1 = sg.to === 'away' ? self.visit : host;
        hostPose(H0, sg.r0, sg.a0, sg.h0, 0, 0, P0, Q0);
        Q0.premultiply(H0.head.getWorldQuaternion(QH)); P0.applyMatrix4(H0.head.matrixWorld);
        const s1 = hostPose(H1, sg.r1, sg.a1, sg.h1, 0, 0, P1, Q1);
        H1.head.getWorldQuaternion(QH);
        P1.applyMatrix4(H1.head.matrixWorld); Q1.premultiply(QH);
        N1.fromArray(s1.n).applyQuaternion(QH);
        const e = tt - sg.t0, ku = Math.min(1, e / sg.up), kc = Math.min(1, Math.max(0, (e - sg.up) / sg.cruise));
        const kl = Math.max(0, (e - sg.up - sg.cruise) / sg.land);
        PA.copy(P0).addScaledVector(WUP, 0.012);
        D.copy(P0).sub(P1).setY(0).normalize();
        PB.copy(P1).addScaledVector(D, 0.085).addScaledVector(WUP, 0.05);
        PH.copy(P1).addScaledVector(N1, 0.008);
        if (e < sg.up) P.copy(P0).lerp(PA, ss(0.35, 1, ku));
        else if (kl <= 0) P.copy(PA).lerp(PB, ss(0, 1, kc)).addScaledVector(WUP, sg.arc * Math.sin(Math.PI * kc));
        else if (kl < 0.8) P.copy(PB).lerp(PH, 0.6 * ss(0, 0.35, kl) + 0.4 * ss(0.42, 0.72, kl));
        else P.copy(PH).lerp(P1, ss(0.8, 0.92, kl));
        /* Facing: level and along the flight, then turned to the landing heading before the hover. */
        D.copy(PB).sub(PA).setY(0).normalize();
        X.crossVectors(WUP, D).normalize();
        QT.setFromRotationMatrix(B.makeBasis(X, WUP, D));
        if (e < sg.up) QB.slerpQuaternions(Q0, QT, ss(0.4, 1, ku));
        else QB.slerpQuaternions(QT, Q1, ss(0.25, 0.72, kl));
        if (group.parent !== ctx.scene) ctx.scene.add(group);
        group.position.copy(P);
        group.quaternion.copy(QB);
        open = ss(0, 0.5, ku) * (1 - ss(0.92, 1, kl));
        air = ss(0.35, 0.8, ku) * (1 - ss(0.82, 0.9, kl));
        reach = ss(0.55, 0.75, kl);
      } else {
        if (group.parent !== H.head) H.head.add(group);
        hostPose(H, r, a, h, lift, air, P, QB);
        group.position.copy(P);
        group.quaternion.copy(QB);
      }
      const pk = type === 'probe' ? Math.sin(Math.PI * k) : 0;
      /* At the maypop the head stays down for the whole probe, pushing in under the operculum (SQ). */
      const deep = sg.deep ? ss(0, 0.15, k) * (1 - ss(0.85, 1, k)) : 0;
      const groom = type === 'groom' ? ss(0, 0.15, k) * (1 - ss(0.85, 1, k)) : 0;
      const g = (sg.walk0 + (type === 'step' ? k * sg.dur : 0)) * 2 * (sg.back ? -1 : 1), moving = type === 'step' ? 1 : 0;
      legs.forEach((lg) => {
        const ph = ((g + lg.tripod * 0.5) % 1 + 1) % 1, amp = 0.32 * moving, side = lg.sx > 0 ? Math.PI : 0;
        let yaw = ph < 0.5 ? amp * (1 - 4 * ph) : amp * (-1 + 4 * (ph - 0.5));
        let up = ph < 0.5 ? Math.sin(Math.PI * ph * 2) * 0.22 * moving : 0;
        /* Legs keep working at a floret: the front pair reaches and pulls, the others shift their grip. */
        if (lg.pair === 0) { yaw += 0.15 * pk * Math.sin(t * 18.8 + side); up += 0.12 * pk * Math.max(0, Math.sin(t * 18.8 + side)); }
        else { yaw += 0.04 * pk * Math.sin(t * 8.2 + lg.pair + side); }
        if (lg.pair === 2) { up += groom * (0.25 + 0.15 * Math.sin(t * 25 + side)); yaw += groom * 0.2 * Math.sin(t * 25); }
        /* In the air the legs hang, and reach down just before touchdown. */
        up = up * (1 - air) - air * (0.25 + 0.15 * reach);
        lg.swing.rotation.set(0, lg.rest + yaw * (1 - air), up, 'YXZ');
      });
      /* Under the maypop's anthers the bee crouches 1.5 mm, so they brush its back rather than cut through it (the
       * flower's anthers hang about 4 mm above the corona; a worker's thorax stands 5-7 mm). */
      const under = sg.on !== 'away' || type === 'fly' ? 0 : sg.crouch ? ss(0, 1, k) : sg.back ? 1 - ss(0, 1, k) : 1;
      body.position.y = 0.08 * MM * Math.abs(Math.sin(Math.PI * g * 2)) * moving - 0.0015 * under;
      body.rotation.set(0.08 * pk + 0.12 * deep - 0.3 * air, 0, 0.06 * pk * (sg.roll || 0));
      const dip = Math.max(pk, deep);
      head.rotation.x = 0.35 * dip;
      head.position.set(0, -0.35 * dip, 0.2 * dip);
      const bout = Math.max(0, Math.sin(t * 0.628 + seed * 6));
      abdomen.scale.set(1, 1 + 0.03 * Math.sin(t * 31.4) * bout + 0.01 * Math.sin(t * 1.4), 1);
      hinges.forEach((w, j) => {
        const beat = open > 0.6 ? blurBeat(t, j) : 0;
        w.g.rotation.set(0, -w.sx * open * 1.25, w.sx * open * (0.2 + 0.7 * beat), 'YXZ');
      });
      /* Antennae tap the florets at a probe, sweep while walking, spread in flight and reach down to land first. */
      antennae.forEach((an, j) => {
        const tap = 0.18 * pk * Math.max(0, Math.sin(t * 12.6 + j * 2));
        const sweep = 0.1 * Math.sin(t * 9.4 + j) * (moving || 0.3);
        const fly = air * (-0.15 + 0.4 * reach);
        an.rotation.set(0.25 * pk + tap + sweep * (1 - air) + fly, (j ? 1 : -1) * 0.15 * air + 0.06 * Math.sin(t * 2.3 + j), 0);
      });
    }
    function setDetail(fd, spec) {
      const k = (spec && spec.hair) ?? 1;
      piles.forEach((m) => O.showFraction(m, (0.3 + 0.7 * fd) * k));
    }
    update({ t: 0 });
    setDetail(0, {});
    return self;
  };
})();
