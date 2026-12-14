/* organic/garden.js: a back-porch garden corner as a backdrop (load after module.js and look.js).
 *
 *   backdrop: { type: 'garden', size: 5, grass: 9000, bed: [x, z, radius], porch: true, seed, border: { ... } }
 *
 * The ground, lawn grass that bends in the shared wind, and a porch with its deck, step, railing and lattice. With
 * border.js loaded, the bed is a dense planted border left of a curving mown edge (see border.js; border: false keeps
 * the round mulched bed with generic shrubs). All of it sits out of focus in a close-up, so it is built for colour and
 * movement, not detail.
 */
(function () {
  'use strict';
  const O = window.ORGANIC;
  const T = () => window.THREE;

  O.backdrops.garden = function (ctx, o = {}) {
    const TH = T(), rnd = O.rng(o.seed || 5), S = o.size || 40, G = o.lawn || 3.2, group = new TH.Group();
    const bed = o.bed || [0, 0, 0.55];
    /* The border: planted left of the lawn's edge x = a + b z + c sin(2 z) and behind z = front. */
    const B = o.border === false || !O.border ? null
      : Object.assign({ edge: [0.35, -0.13, 0.06], front: 0.3, clear: [[0, 0, 0.3], [0.2, 0.32, 0.3], [0.02, -0.45, 0.32]] },
        o.border || {});
    if (o.border && !O.border) console.warn('organic: load modules/organic/border.js for the planted border');
    const E = (z) => B.edge[0] + B.edge[1] * z + B.edge[2] * Math.sin(2 * z);
    const inBed = (x, z) => (B ? x < E(z) && z < B.front : Math.hypot(x - bed[0], z - bed[1]) < bed[2] * 1.02);
    const porchAt = o.porchAt || [-2.2, -1.6], porchTurn = o.porchTurn ?? 0.6, deckY = 0.62;
    const inPorch = (x, z, m) => {
      if (o.porch === false) return false;
      const dx = x - porchAt[0], dz = z - porchAt[1], c = Math.cos(porchTurn), s = Math.sin(porchTurn);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      return Math.abs(lx) < 1.7 + m && lz > -2.15 - m && lz < 0.45 + m;
    };
    /* Where a plant of radius r and height h may stand: in the bed, off the porch, and out of the clear circles if tall. */
    const free = (x, z, r, h) => inBed(x, z) && !inPorch(x, z, r)
      && (h <= 0.2 || B.clear.every(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) >= cr + r * 0.5));

    /* Shrubs sit on the lawn: their footprints darken the ground (contact shade), so list them first. */
    const shrubSpots = (o.shrubs || (B ? [] : [[-0.9, -1.3, 0.55], [0.3, -1.8, 0.7], [1.4, -1.2, 0.5], [2.4, -2.4, 0.8],
      [-1.6, -2.6, 0.9]])).slice(0, 6);

    /* Ground: mulch in the bed, lawn around it, soft noise for patches, shade under each shrub. */
    const ground = new TH.Mesh(new TH.PlaneGeometry(S, S, 128, 128).rotateX(-Math.PI / 2), O.material('matte', {
      color: 0xffffff, roughness: 0.95,
      hooks: {
        pars: 'uniform vec3 uBed; uniform vec3 uShrub[6]; uniform vec4 uEdge;',
        color: [
          'vec2 gp = vOrgP.xz; float d = length(gp - uBed.xy) / max(uBed.z, 1e-4);',
          'float n = orgNoise(gp * 3.0) * 0.6 + orgNoise(gp * 17.0) * 0.4; float fine = orgNoise(gp * 140.0);',
          'vec3 mulch = mix(vec3(0.10, 0.055, 0.03), vec3(0.22, 0.12, 0.06), fine) * (0.8 + 0.4 * n);',
          'vec3 lawn = mix(vec3(0.10, 0.17, 0.04), vec3(0.20, 0.26, 0.07), n) * (0.85 + 0.3 * fine);',
          'float shade = 1.0;',
          'for (int i = 0; i < 6; i++) { if (uShrub[i].z > 0.0) {',
          '  float sd = length(gp - uShrub[i].xy) / uShrub[i].z; shade *= mix(0.3, 1.0, smoothstep(0.7, 1.35, sd + (n - 0.5) * 0.2)); } }',
          /* The border's bed (sd > 0) and a crisp spade-cut edge where the mown lawn meets it. */
          'float sd = min(uEdge.x + uEdge.y * gp.y + uEdge.z * sin(2.0 * gp.y) - gp.x, uEdge.w - gp.y);',
          'float inB = max(1.0 - smoothstep(0.92, 1.08, d + (n - 0.5) * 0.15), smoothstep(-0.015, 0.015, sd));',
          'float lip = 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.05, abs(sd))) * step(-50.0, uEdge.w);',
          'diffuseColor.rgb *= mix(lawn, mulch * mix(1.0, 0.7, step(-50.0, uEdge.w)), inB) * shade * lip;',
        ].join('\n'),
        normal: 'normal = orgBump(normal, orgNoise(vOrgP.xz * 160.0) * 0.002, 1.0);',
      },
    }, ctx));
    ground.material.userData.organic.uBed = { value: new TH.Vector3(bed[0], bed[1], B ? 0 : bed[2]) };
    ground.material.userData.organic.uEdge = { value: B ? new TH.Vector4(B.edge[0], B.edge[1], B.edge[2], B.front)
      : new TH.Vector4(-100, 0, 0, -100) };
    ground.material.userData.organic.uShrub = { value: Array.from({ length: 6 }, (_, i) => (shrubSpots[i]
      ? new TH.Vector3(shrubSpots[i][0], shrubSpots[i][1], shrubSpots[i][2]) : new TH.Vector3())) };
    const prevCompile = ground.material.onBeforeCompile;
    ground.material.onBeforeCompile = (sh) => {
      prevCompile(sh);
      sh.uniforms.uBed = ground.material.userData.organic.uBed;
      sh.uniforms.uShrub = ground.material.userData.organic.uShrub;
      sh.uniforms.uEdge = ground.material.userData.organic.uEdge;
    };
    ground.receiveShadow = true;
    group.add(ground);

    /* Lawn: blades outside the bed, bending in the wind with a per-blade seed (with a border: the strip right of its
     * edge and the lawn in front). */
    const bladeGeo = O.units.blade({ length: 1, segs: 5, cols: 1, width: (u) => 0.05 * (1 - u * 0.9), bend: (u) => 0.5 * u * u });
    const items = [], n = o.grass ?? 9000;
    for (let i = 0; i < n * 3 && items.length < n; i++) {
      let x = rnd.range(-G, G), z = rnd.range(-G, G);
      if (B) {
        const side = rnd() < 0.75;
        z = side ? rnd.range(-6, 1.6) : rnd.range(B.front, 1.6);
        x = side ? E(z) + 0.01 + rnd() * 3 : rnd.range(-3, 2);
      } else if (Math.hypot(x, z) > G) continue;
      if (inBed(x, z)) continue;
      const g = rnd.range(0.75, 1.15);
      items.push({ p: [x, 0, z], n: [0, 1, 0], spin: rnd() * 6.28, tilt: rnd.range(-0.25, 0.25), s: [rnd.range(0.05, 0.08), 0.07 * g, 0.07],
        c: [0.55 * g + rnd() * 0.15, 0.75 * g + rnd() * 0.1, 0.35], seed: rnd() });
    }
    const grassMat = O.material('waxy', {
      color: 0x4f7a25, roughness: 0.6, instanced: true, wind: { height: 1, flex: 2.2 },
      hooks: { color: 'diffuseColor.rgb *= mix(0.45, 1.1, vOrgUv.x);' },
    }, ctx);
    const grass = O.instanced(bladeGeo, grassMat, items);
    grass.castShadow = false;
    group.add(grass);

    /* The porch: a deck of separate boards (each its own tone), a rim, a step, posts and a railing with balusters,
     * painted trim against weathered boards, behind the bed. */
    if (o.porch !== false) {
      const grain = 'diffuseColor.rgb *= 0.85 + 0.25 * orgNoise(vec2(vOrgP.x * 3.0, vOrgP.y * 90.0 + vOrgP.z * 90.0));';
      const woods = [0x86735c, 0x7b6a55, 0x917d63, 0x7f705e].map((c) => O.material('matte', { color: c, roughness: 0.78,
        hooks: { color: grain } }, ctx));
      const trim = O.material('matte', { color: 0xd9d4c7, roughness: 0.6,
        hooks: { color: 'diffuseColor.rgb *= 0.92 + 0.1 * orgNoise(vOrgP.xy * 40.0);' } }, ctx);
      const box = (w, h, d, mat, x, y, z, rz) => {
        const m = new TH.Mesh(new TH.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        if (rz) m.rotation.z = rz;
        porch.add(m);
        return m;
      };
      const porch = new TH.Group(), W = 3.2;
      for (let i = 0; i < 14; i++) {
        /* Boards run in lengths with a butt joint, each a little higher or lower and its own tone. */
        const cut = rnd.range(-1.2, 1.2), y = deckY + rnd.range(-0.002, 0.002), z = -i * 0.142;
        box(W / 2 + cut - 0.004, 0.028, 0.135, woods[(i * 3) % 4], -W / 4 + cut / 2, y, z);
        box(W / 2 - cut - 0.004, 0.028, 0.135, woods[(i * 3 + 1) % 4], W / 4 + cut / 2, y, z);
      }
      box(W, 0.2, 0.04, trim, 0, deckY - 0.11, 0.06);
      box(1.1, 0.04, 0.3, woods[2], -0.6, deckY * 0.5, 0.25);
      box(1.1, deckY * 0.5, 0.03, trim, -0.6, deckY * 0.25, 0.39);
      /* Railing: posts, a top and bottom rail, square balusters about 10 cm apart, with a gap for the step. */
      const railY = deckY + 0.9;
      [-1.55, -0.02, 1.1, 1.55].forEach((x) => box(0.09, 1.6, 0.09, trim, x, deckY + 0.8, -0.02));
      [[-1.55, -1.17], [-0.02, 1.55]].forEach(([a, b]) => {
        box(b - a, 0.05, 0.08, trim, (a + b) / 2, railY, -0.02);
        box(b - a, 0.04, 0.05, trim, (a + b) / 2, deckY + 0.08, -0.02);
        for (let x = a + 0.1; x < b - 0.05; x += 0.1) box(0.032, 0.8, 0.032, trim, x, deckY + 0.48, -0.02);
      });
      /* Lattice skirting under the deck, set back in shadow. */
      const lat = O.material('matte', { color: 0x5e5446, roughness: 0.85 }, ctx);
      for (let x = -W / 2; x < W / 2; x += 0.09) {
        box(0.02, 0.8, 0.012, lat, x, deckY * 0.42, 0.04, 0.785);
        box(0.02, 0.8, 0.012, lat, x, deckY * 0.42, 0.045, -0.785);
      }
      const skirtClip = new TH.Mesh(new TH.BoxGeometry(W, deckY - 0.04, 0.01), O.material('matte', { color: 0x14110c }, ctx));
      skirtClip.position.set(0, (deckY - 0.04) / 2, 0.02);
      porch.add(skirtClip);
      porch.traverse((m) => { m.castShadow = m.receiveShadow = true; });
      porch.position.set(porchAt[0], 0, porchAt[1]);
      porch.rotation.y = porchTurn;
      group.add(porch);
    }
    /* Shrubs: each a cluster of 3-4 overlapping lobes, leafed from the ground up in layers, so it reads as a bush
     * standing on the lawn; the core is a mid green, only seen in gaps. */
    const leafGeo = O.units.blade({ length: 1, segs: 6, cols: 3, width: (u) => 0.45 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05)),
      bend: (u) => 0.8 * u, cup: (v) => 0.08 * v * v });
    const shrubItems = [], coreMat = O.material('matte', { color: 0x2a3f17, roughness: 0.95,
      hooks: { color: 'diffuseColor.rgb *= 0.6 + 0.6 * orgNoise(vOrgP.xz * 30.0 + vOrgP.y * 20.0);' } }, ctx);
    shrubSpots.forEach(([x, z, r]) => {
      const lobes = 3 + Math.floor(rnd() * 2);
      for (let l = 0; l < lobes; l++) {
        const la = rnd() * 6.28, lr = l === 0 ? 0 : r * rnd.range(0.35, 0.55), rad = r * (l === 0 ? 0.8 : rnd.range(0.5, 0.7));
        const cx = x + Math.cos(la) * lr, cz = z + Math.sin(la) * lr, sy = rnd.range(0.7, 0.9), cy = rad * sy * 0.82;
        const core = new TH.Mesh(new TH.SphereGeometry(rad * 0.82, 16, 12), coreMat);
        core.scale.set(1, sy, 1);
        core.position.set(cx, cy, cz);
        group.add(core);
        const count = Math.round(1500 * (rad / 0.5) * (rad / 0.5));
        for (let i = 0; i < count; i++) {
          const a = rnd() * 6.28, el = Math.acos(rnd.range(-0.85, 1)), rr = rad * Math.pow(rnd(), 0.35) * 1.02 + rad * 0.12;
          const h = Math.max(0.02, cy + Math.cos(el) * rr * sy), d = Math.sin(el) * rr;
          const out = Math.min(1, rr / rad);
          shrubItems.push({ p: [cx + Math.cos(a) * d, h, cz + Math.sin(a) * d], n: [Math.cos(a), rnd.range(-0.1, 1), Math.sin(a)],
            spin: rnd() * 6.28, s: rnd.range(0.07, 0.12),
            c: [(0.45 + rnd() * 0.25) * (0.7 + 0.4 * out), (0.65 + rnd() * 0.3) * (0.7 + 0.4 * out), 0.35 + rnd() * 0.2], seed: rnd() });
        }
      }
    });
    if (shrubItems.length) {
      const shrubs = O.instanced(leafGeo, O.material('waxy', { color: 0x4a7428, roughness: 0.55, instanced: true,
        wind: { height: 1, flex: 0.4 } }, ctx), shrubItems);
      shrubs.castShadow = true;
      group.add(shrubs);
    }
    if (B) group.add(O.border(ctx, B, rnd, free));
    /* A spot a subject can ask for: 'rail', the top of the porch's long railing x metres along it from the step's
     * post (sunny when the sun is low behind the porch): its middle on top, and the rail's direction. 'nook', the
     * deck boards at the top of the step, x metres along the deck (the step opening runs from -1.17 to the post at
     * -0.02), a little back from the edge: the spot on the boards, and the direction out to the garden. */
    const spot = (name, x = 0.6) => {
      if (o.porch === false) return null;
      const c = Math.cos(porchTurn), s = Math.sin(porchTurn);
      const at = (lx, y, lz) => [porchAt[0] + lx * c + lz * s, y, porchAt[1] - lx * s + lz * c];
      if (name === 'rail') return { p: at(x, deckY + 0.9 + 0.025, -0.02), dir: [c, 0, -s] };
      if (name === 'nook') return { p: at(x, deckY + 0.014, -0.2), dir: [s, 0, c] };
      return null;
    };
    return { group, windWeight: ctx.windWeight, spot };
  };
})();
