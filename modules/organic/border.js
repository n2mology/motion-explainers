/* organic/border.js: a dense planted border for the garden backdrop (load after module.js; garden.js builds it).
 *
 *   backdrop: { type: 'garden', border: { edge: [a, b, c], front, density, trees, clear: [[x, z, r], ...] } }
 *   (border: false keeps the plain mulched bed and the generic shrubs)
 *
 * Planted the way a border is: a low front edge, flowering perennials in drifts, white-headed shrubs at mid height,
 * dark purple shrubs behind them and a dark wall of trees going soft with depth. Masses of one species repeat, so the
 * wide view reads as colour, not specimens. Every species occurs in Tennessee and is named with its sources in the
 * showcase's SOURCES.md; sizes are from those sources, in metres. Each kind of part is one instanced mesh, and the low
 * quality tier draws fewer leaves and petals.
 *
 *   edge:  the lawn's curving edge, x = a + b z + c sin(2 z); the bed is left of it and behind z = front.
 *   clear: circles kept free of anything taller than 20 cm (the subject and its close-up cameras).
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  /* Smooth value noise for drifts: where one species gives way to the next. */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  /* A rotation whose +Y runs along y and whose +Z leans toward z (blades bend toward +Z). */
  const basis = (y, z) => {
    const TH = T(), Y = new TH.Vector3().fromArray(y).normalize(), Z = new TH.Vector3().fromArray(z);
    Z.addScaledVector(Y, -Z.dot(Y));
    if (Z.lengthSq() < 1e-6) Z.set(Math.abs(Y.x) < 0.9 ? 1 : 0, 0, Math.abs(Y.x) < 0.9 ? 0 : 1).addScaledVector(Y, -Y.x);
    Z.normalize();
    const X = new TH.Vector3().crossVectors(Y, Z);
    return new TH.Quaternion().setFromRotationMatrix(new TH.Matrix4().makeBasis(X, Y, Z));
  };

  /* Push a geometry's vertices in and out by a smooth pattern of its own position: lumpy heads, crowns and cones. */
  const lumpy = (geo, amt, f) => {
    const p = geo.attributes.position, v = new (T().Vector3)();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + amt * (Math.sin(f * v.x + 1.3) * Math.sin(f * v.y + 0.7) * Math.sin(f * v.z + 2.1)
        + 0.5 * Math.sin(2.3 * f * v.x + 0.4) * Math.sin(2.3 * f * v.y + 2.6) * Math.sin(2.3 * f * v.z + 1.9));
      p.setXYZ(i, v.x * k, v.y * k, v.z * k);
    }
    geo.computeVertexNormals();
    return geo;
  };

  O.border = function (ctx, o, rnd, free) {
    const TH = T(), group = new TH.Group(), tier = ctx.look ? ctx.look.tier : 'mid';
    const dens = (o.density ?? 1) * (tier === 'low' ? 0.45 : tier === 'mid' ? 0.8 : 1);
    const E = (z) => o.edge[0] + o.edge[1] * z + o.edge[2] * Math.sin(2 * z);
    const P = { leaf: [], narrow: [], strap: [], round: [], stem: [], ray: [], floret: [], disc: [], head: [], core: [], speck: [],
      cedar: [], crown: [], trunk: [] };
    /* Colours are written as sRGB (as picked by eye) and stored linear, as instance colours are. */
    const tint = (c, v = 1) => c.map((x) => Math.pow(Math.min(1, x * rnd.range(0.9, 1.1)), 2.2) * v);
    const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
    const along = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
    const stem = (base, top, w, c) => {
      const d = top.map((x, i) => x - base[i]), L = Math.hypot(d[0], d[1], d[2]);
      return { p: base, q: basis(d, [0, 0, 1]), s: [w, L, w], c: tint(c) };
    };
    const GREEN_STEM = [0.36, 0.5, 0.2];

    /* ---- shrubs: overlapping lobes, each a dark core leafed from the ground up (as garden.js's generic shrubs) ---- */
    const mound = (x, z, r, sy, sp) => {
      const lobes = 3 + Math.floor(rnd() * 2), out = [];
      for (let l = 0; l < lobes; l++) {
        const la = rnd() * 6.28, lr = l === 0 ? 0 : r * rnd.range(0.35, 0.55), rad = r * (l === 0 ? 0.8 : rnd.range(0.55, 0.7));
        const cx = x + Math.cos(la) * lr, cz = z + Math.sin(la) * lr, ly = sy * rnd.range(0.85, 1.05), cy = rad * ly * 0.82;
        P.core.push({ p: [cx, cy, cz], s: [rad * 0.84, rad * 0.84 * ly, rad * 0.84], c: tint(sp.core) });
        const count = Math.round(sp.leaves * dens * (rad / 0.5) * (rad / 0.5));
        for (let i = 0; i < count; i++) {
          const a = rnd() * 6.28, el = Math.acos(rnd.range(-0.6, 1)), rr = rad * Math.pow(rnd(), 0.35) * 1.02 + rad * 0.12;
          const h = Math.max(0.02, cy + Math.cos(el) * rr * ly), d = Math.sin(el) * rr, rim = Math.min(1, rr / rad);
          P.leaf.push({ p: [cx + Math.cos(a) * d, h, cz + Math.sin(a) * d], n: [Math.cos(a), rnd.range(-0.1, 1), Math.sin(a)],
            spin: rnd() * 6.28, s: sp.leaf * rnd.range(0.75, 1.2), c: tint(rnd() < sp.alt[1] ? sp.alt[0] : sp.color, 0.7 + 0.45 * rim),
            seed: rnd() });
        }
        out.push([cx, cy, cz, rad, ly]);
      }
      return out;
    };
    /* Smooth hydrangea 'Annabelle': 0.9-1.5 m mounds of broad green leaves under round white heads up to 25 cm across. */
    /* The core is a coloured shade green, not near-black: seen through the leaves, a darker core reads as a hole. */
    const HYD = { leaves: 1100, leaf: 0.1, color: [0.17, 0.33, 0.09], alt: [[0.24, 0.4, 0.11], 0.3], core: [0.15, 0.27, 0.08] };
    const hydrangea = (x, z, r) => mound(x, z, r, rnd.range(0.95, 1.15), HYD).forEach(([cx, cy, cz, rad, ly]) => {
      const n = Math.round(rad * rad * 42 * Math.min(1, dens + 0.35));
      for (let k = 0; k < n; k++) {
        const a = rnd() * 6.28, el = Math.acos(rnd.range(0.15, 1)), hr = rnd.range(0.08, 0.12);
        const nrm = [Math.cos(a) * Math.sin(el), Math.cos(el) * ly, Math.sin(a) * Math.sin(el)];
        const R = rad + hr * 0.35;
        P.head.push({ p: [cx + nrm[0] * R, cy + Math.cos(el) * R * ly, cz + nrm[2] * R], q: basis(nrm, [1, 0, 0]),
          s: [hr, hr * 0.86, hr], c: tint(mix([0.95, 0.97, 0.84], [0.8, 0.88, 0.62], rnd() * rnd())) });
      }
    });
    /* Purple-leaf ninebark 'Diabolo': 1.2-2.4 m arching mounds of small dark purple leaves (no flowers by midsummer). */
    const NINE = { leaves: 900, leaf: 0.075, color: [0.24, 0.07, 0.17], alt: [[0.3, 0.09, 0.21], 0.25], core: [0.1, 0.04, 0.08] };
    const ninebark = (x, z, r) => mound(x, z, r, rnd.range(1.1, 1.35), NINE);

    /* Black-eyed Susan: branching stems 0.6-1.2 m, heads 2.5-7.5 cm with 10-20 yellow-orange rays round a dark dome. */
    const rudbeckia = (x, z) => {
      const heads = 4 + Math.floor(rnd() * 6), H = rnd.range(0.5, 0.85);
      for (let k = 0; k < heads; k++) {
        const a = rnd() * 6.28, r = rnd.range(0.02, 0.15), base = [x + rnd.range(-0.03, 0.03), 0, z + rnd.range(-0.03, 0.03)];
        const top = [x + Math.cos(a) * r, H * rnd.range(0.78, 1.05), z + Math.sin(a) * r];
        P.stem.push(stem(base, top, 0.006, GREEN_STEM));
        const h = new TH.Vector3(Math.cos(a) * 0.35 + rnd.range(-0.2, 0.2), 1, Math.sin(a) * 0.35 + 0.3).normalize();
        const e1 = new TH.Vector3().crossVectors(h, new TH.Vector3(0, 0, 1)).normalize(), e2 = new TH.Vector3().crossVectors(h, e1);
        P.disc.push({ p: top, q: basis(h.toArray(), [1, 0, 0]), s: [0.011, 0.01, 0.011], c: tint([0.26, 0.12, 0.06]) });
        const rays = 11 + Math.floor(rnd() * 6), len = rnd.range(0.025, 0.035), col = mix([1, 0.74, 0.0], [0.98, 0.58, 0.03], rnd() * 0.6);
        for (let j = 0; j < rays; j++) {
          const b = (j + rnd.range(-0.2, 0.2)) / rays * 6.28, rd = e1.clone().multiplyScalar(Math.cos(b)).addScaledVector(e2, Math.sin(b));
          P.ray.push({ p: [top[0] + rd.x * 0.008, top[1] + rd.y * 0.008, top[2] + rd.z * 0.008],
            q: basis(rd.toArray(), h.clone().negate().toArray()), s: len * rnd.range(0.9, 1.1), c: tint(col) });
        }
      }
      basal(x, z, Math.round(6 + 6 * dens), 0.12, [0.26, 0.4, 0.12]);
      const leaves = Math.round(14 + 18 * dens);
      for (let i = 0; i < leaves; i++) {
        const a = rnd() * 6.28, y = H * 0.75 * Math.pow(rnd(), 1.4), sp = 0.04 + 0.1 * (y / H);
        P.narrow.push({ p: [x + Math.cos(a) * sp * rnd(), y, z + Math.sin(a) * sp * rnd()],
          q: basis([Math.cos(a), rnd.range(0.4, 1), Math.sin(a)], [0, 1, 0]), s: rnd.range(0.08, 0.12), c: tint([0.28, 0.42, 0.12]) });
      }
    };
    /* Leaves spread low round a perennial's base, so no mulch shows between the stems. */
    const basal = (x, z, n, r, c) => {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, d = r * Math.sqrt(rnd());
        P.narrow.push({ p: [x + Math.cos(a) * d, rnd.range(0.01, 0.05), z + Math.sin(a) * d],
          q: basis([Math.cos(a), rnd.range(0.15, 0.5), Math.sin(a)], [0, 1, 0]), s: rnd.range(0.09, 0.13), c: tint(c) });
      }
    };
    /* Great blue lobelia: unbranched stems 0.6-0.9 m, leafy below, a dense raceme of blue flowers above. */
    const lobelia = (x, z) => {
      const stems = 3 + Math.floor(rnd() * 3);
      basal(x, z, Math.round(5 + 5 * dens), 0.1, [0.34, 0.5, 0.17]);
      for (let k = 0; k < stems; k++) {
        const base = [x + rnd.range(-0.05, 0.05), 0, z + rnd.range(-0.05, 0.05)], H = rnd.range(0.55, 0.85);
        const top = [base[0] + rnd.range(-0.06, 0.06), H, base[2] + rnd.range(-0.04, 0.08)];
        P.stem.push(stem(base, top, 0.007, [0.4, 0.54, 0.22]));
        const fl = Math.round(14 + 18 * dens), blue = mix([0.28, 0.36, 0.96], [0.42, 0.34, 0.92], rnd());
        for (let i = 0; i < fl; i++) {
          const t = 0.6 + 0.4 * (i / fl), a = i * 2.4 + rnd.range(-0.3, 0.3), pt = along(base, top, t), bud = t > 0.93;
          P.floret.push({ p: [pt[0] + Math.cos(a) * 0.006, pt[1], pt[2] + Math.sin(a) * 0.006],
            q: basis([Math.cos(a), bud ? 1.2 : 0.45, Math.sin(a)], [0, 1, 0]), s: (bud ? 0.01 : 0.021) * rnd.range(0.85, 1.15),
            c: tint(blue, bud ? 0.6 : 1) });
        }
        for (let i = 0; i < 6; i++) {
          const a = rnd() * 6.28, pt = along(base, top, rnd.range(0.05, 0.6));
          P.narrow.push({ p: pt, q: basis([Math.cos(a), rnd.range(0.5, 1.1), Math.sin(a)], [0, 1, 0]), s: rnd.range(0.06, 0.09),
            c: tint([0.36, 0.52, 0.18]) });
        }
      }
    };
    /* Hairy alumroot: a low mound of maple-like leaves, green with bronze, and airy stalks of tiny white bells. */
    const alumroot = (x, z, low) => {
      const n = Math.round(24 + 28 * dens);
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, d = 0.02 + 0.18 * Math.sqrt(rnd());
        P.round.push({ p: [x + Math.cos(a) * d, 0.03 + 0.16 * (1 - d / 0.2) * rnd(), z + Math.sin(a) * d],
          q: basis([Math.cos(a), rnd.range(0.6, 1.4), Math.sin(a)], [0, 1, 0]), s: rnd.range(0.05, 0.075),
          c: tint(mix([0.26, 0.42, 0.13], [0.42, 0.27, 0.15], 0.6 * Math.pow(rnd(), 4))) });
      }
      if (low) return;
      for (let k = 0; k < 2 + Math.floor(rnd() * 2); k++) {
        const base = [x + rnd.range(-0.04, 0.04), 0.05, z + rnd.range(-0.04, 0.04)];
        const top = [base[0] + rnd.range(-0.08, 0.08), rnd.range(0.32, 0.45), base[2] + rnd.range(-0.08, 0.08)];
        P.stem.push(stem(base, top, 0.003, [0.46, 0.4, 0.26]));
        for (let i = 0; i < 22; i++) {
          const pt = along(base, top, rnd.range(0.55, 1)), a = rnd() * 6.28, d = rnd.range(0, 0.03);
          P.speck.push({ p: [pt[0] + Math.cos(a) * d, pt[1], pt[2] + Math.sin(a) * d], s: 0.0035, c: tint([0.95, 0.92, 0.86]) });
        }
      }
    };
    /* Ohio spiderwort: arching grass-like leaves, dark bluish green; it flowers early, so only a few blue flowers. */
    const spiderwort = (x, z) => {
      const n = Math.round(10 + 14 * dens);
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28, e = rnd.range(0.85, 1.4);
        P.strap.push({ p: [x + rnd.range(-0.09, 0.09), 0, z + rnd.range(-0.09, 0.09)],
          q: basis([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], [Math.cos(a), 0, Math.sin(a)]),
          s: rnd.range(0.28, 0.45), c: tint([0.26, 0.4, 0.34]) });
      }
      if (rnd() < 0.6) {
        const top = [x + rnd.range(-0.05, 0.05), rnd.range(0.32, 0.42), z + rnd.range(-0.05, 0.05)];
        P.stem.push(stem([x, 0, z], top, 0.005, [0.3, 0.42, 0.34]));
        for (let j = 0; j < 3; j++) {
          const a = j * 2.094 + rnd();
          P.floret.push({ p: top, q: basis([Math.cos(a), 0.35, Math.sin(a)], [0, 1, 0]), s: 0.016, c: tint([0.34, 0.3, 0.86]) });
        }
      }
    };

    /* ---- layout: shrubs first (spaced so their masses touch), then perennials in drifts around and in front ---- */
    const F = o.front, shrubs = [];
    const place = (n, dmin, dmax, rmin, rmax, overlap, make) => {
      for (let t = 0, made = 0; t < n * 40 && made < n; t++) {
        const z = F - rnd.range(dmin, dmax), x = rnd.range(-7, Math.min(3, E(z) - 0.2)), r = rnd.range(rmin, rmax);
        if (!free(x, z, r, 1) || shrubs.some(([sx, sz, sr]) => Math.hypot(x - sx, z - sz) < (r + sr) * overlap)) continue;
        shrubs.push([x, z, r]);
        make(x, z, r);
        made++;
      }
    };
    place(12, 1.5, 2.9, 0.5, 0.72, 0.82, hydrangea);
    place(9, 2.9, 4.4, 0.7, 0.95, 0.78, ninebark);
    const underShrub = (x, z) => shrubs.some(([sx, sz, sr]) => Math.hypot(x - sx, z - sz) < sr * 0.95);
    for (let z = F - 0.08; z > F - 3.2; z -= F - z < 0.5 ? 0.22 : 0.3) {
      const step = F - z < 0.5 ? 0.24 : 0.3;
      for (let x = -7; x < 3; x += step) {
        const px = x + rnd.range(-0.1, 0.1), pz = z + rnd.range(-0.1, 0.1), d = F - pz, drift = noise(px * 0.8 + 3.1, pz * 0.8);
        if (pz > F || px > E(pz) - 0.03 || underShrub(px, pz)) continue;
        if (d < 0.42) {
          if (!free(px, pz, 0.12, 0.12)) continue;
          if (drift < 0.5 || !free(px, pz, 0.15, 1)) alumroot(px, pz, !free(px, pz, 0.12, 1)); else spiderwort(px, pz);
          continue;
        }
        /* Round the subject and in front of its cameras, a low carpet only. */
        if (!free(px, pz, 0.15, 1)) { if (free(px, pz, 0.12, 0.12)) alumroot(px, pz, true); continue; }
        const nearLawn = E(pz) - px < 0.75;
        if (nearLawn || drift > 0.58) rudbeckia(px, pz);
        else if (drift < 0.47) lobelia(px, pz);
        else if (d < 1.2) alumroot(px, pz, false); else rudbeckia(px, pz);
      }
    }

    /* ---- the backdrop: eastern red cedar as a dark wall, tulip poplar trunks and lower crowns, understory between ---- */
    if (o.trees !== false) {
      for (let i = 0; i < 24; i++) {
        const h = rnd.range(4.5, 8.5);
        P.cedar.push({ p: [rnd.range(-12, 7), 0, rnd.range(-8.5, -5.4)], s: [h * rnd.range(0.2, 0.28), h, h * rnd.range(0.2, 0.28)],
          spin: rnd() * 6.28, c: tint([0.2, 0.3, 0.25]) });
      }
      /* A continuous band of lower crowns behind, so no sky shows between the cedars' points. */
      for (let x = -12; x < 7; x += rnd.range(1.2, 1.8)) {
        P.crown.push({ p: [x, rnd.range(1.8, 3.2), rnd.range(-9, -7)], spin: rnd() * 6.28,
          s: [rnd.range(1.5, 2.3), rnd.range(1.4, 2), rnd.range(1.2, 1.8)], c: tint([0.24, 0.35, 0.14]) });
      }
      for (let i = 0; i < 6; i++) {
        const x = rnd.range(-11, 6), z = rnd.range(-12, -7.5);
        P.trunk.push({ p: [x, 0, z], s: [rnd.range(0.45, 0.7), 10, rnd.range(0.45, 0.7)], c: tint([0.4, 0.37, 0.33]) });
        for (let k = 0; k < 4; k++) {
          P.crown.push({ p: [x + rnd.range(-2, 2), rnd.range(4.5, 9), z + rnd.range(-1.5, 1.5)], spin: rnd() * 6.28,
            s: [rnd.range(1.8, 2.8), rnd.range(1.5, 2.3), rnd.range(1.8, 2.8)], c: tint([0.26, 0.37, 0.15]) });
        }
      }
      for (let x = -11; x < 6; x += rnd.range(0.9, 1.5)) {
        P.crown.push({ p: [x, rnd.range(0.2, 0.6), rnd.range(-6, -4.3)], spin: rnd() * 6.28,
          s: [rnd.range(0.9, 1.4), rnd.range(0.7, 1.2), rnd.range(0.8, 1.2)], c: tint([0.16, 0.27, 0.1]) });
      }
    }

    /* ---- one instanced mesh per kind of part ---- */
    const mat = (preset, extra) => O.material(preset, Object.assign({ color: 0xffffff, instanced: true }, extra), ctx);
    const blade = (o2) => O.units.blade(Object.assign({ length: 1 }, o2));
    const sine = (k, a, b) => (u) => k * Math.sin(Math.PI * Math.min(1, u * a + b));
    const leafMat = mat('waxy', { roughness: 0.55, wind: { height: 1, flex: 0.35 } });
    const g = (x) => x.toFixed(2);
    const matteNoise = (f, lo, hi) => mat('matte', { roughness: 0.92,
      hooks: { color: `diffuseColor.rgb *= ${g(lo)} + ${g(hi)} * orgNoise(vOrgP.xz * ${g(f)} + vOrgP.y * ${g(f * 1.3)});` } });
    /* Heads are thin petals: light comes through them, so their shaded side still glows a little. */
    const headMat = mat('matte', { roughness: 0.85, trans: { scale: 0.5, power: 2.5, distort: 0.3, ambient: 0.08 }, hooks: {
      /* Florets: the same noise seen from three sides, so no direction streaks; the underside sits in shade. */
      color: ['vec3 hp = vOrgP * 30.0;',
        'float fl = (orgNoise(hp.xy) + orgNoise(hp.yz + 3.1) + orgNoise(hp.zx + 7.3)) / 3.0;',
        'diffuseColor.rgb *= mix(0.8, 1.04, smoothstep(0.32, 0.62, fl)) * mix(0.8, 1.0, smoothstep(-0.7, 0.5, vOrgP.y));'].join('\n'),
      normal: 'normal = orgBump(normal, (orgNoise(vOrgP.xy * 30.0) + orgNoise(vOrgP.yz * 30.0 + 3.1)) * 0.006, 1.0);',
    } });
    /* Eastern red cedar: dense and pyramidal; a lumpy egg tapered to a point, base on the ground, height 1. */
    const cedarGeo = () => {
      const geo = lumpy(new TH.SphereGeometry(1, 18, 14), 0.16, 6), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = Math.min(1, Math.max(0, (p.getY(i) + 1) / 2)), f = 1 - 0.8 * Math.pow(t, 1.4);
        p.setXYZ(i, p.getX(i) * f, t, p.getZ(i) * f);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const parts = [
      ['leaf', blade({ segs: 4, cols: 2, width: sine(0.5, 0.95, 0.05), bend: (u) => 0.7 * u, cup: (v) => 0.08 * v * v }), leafMat, true],
      ['narrow', blade({ segs: 5, cols: 2, width: sine(0.2, 1.05, 0.03), bend: (u) => 0.6 * u }), leafMat, false],
      ['strap', blade({ segs: 6, cols: 1, width: (u) => 0.06 * (1 - u * 0.85), bend: (u) => 1.2 * u * u }), leafMat, false],
      ['round', blade({ segs: 4, cols: 3, width: sine(0.95, 0.9, 0.08), bend: (u) => -0.3 * u, cup: (v) => 0.12 * v * v }),
        leafMat, false],
      ['stem', new TH.CylinderGeometry(0.5, 0.5, 1, 5, 1, true).translate(0, 0.5, 0), mat('stem', {}), false],
      ['ray', blade({ segs: 3, cols: 2, width: sine(0.3, 0.9, 0.12), bend: (u) => 0.45 * u }), mat('petal', {}), false],
      ['floret', blade({ segs: 3, cols: 2, width: sine(0.9, 0.85, 0.1), bend: (u) => 0.9 * u, cup: (v) => 0.25 * v * v }),
        mat('petal', {}), false],
      ['disc', new TH.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        mat('velvet', { hooks: { color: 'diffuseColor.rgb *= 0.7 + 0.5 * orgNoise(vOrgP.xz * 60.0);' } }), false],
      ['head', lumpy(new TH.SphereGeometry(1, 28, 20), 0.05, 7), headMat, true],
      ['core', new TH.SphereGeometry(1, 14, 10), matteNoise(9, 0.6, 0.6), true],
      ['speck', new TH.IcosahedronGeometry(1, 0), mat('matte', { roughness: 0.7 }), false],
      ['cedar', cedarGeo(), matteNoise(7, 0.5, 0.75), false],
      ['crown', lumpy(new TH.SphereGeometry(1, 20, 14), 0.12, 3.5), matteNoise(5, 0.45, 0.8), false],
      ['trunk', new TH.CylinderGeometry(0.42, 0.5, 1, 8, 1, true).translate(0, 0.5, 0), matteNoise(3, 0.7, 0.4), false],
    ];
    parts.forEach(([k, geo, m, shadow]) => {
      if (!P[k].length) return;
      const mesh = O.instanced(geo, m, P[k]);
      mesh.castShadow = shadow;
      group.add(mesh);
    });
    group.userData.counts = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.length]));
    return group;
  };
})();
