/* The guide's one schematic plant (an Arabidopsis-like rosette with a flowering stem), drawn into every
 * <g class="plant"> before DECK.init(), so each section can build on the same plant's parts.
 * Coordinates: base of the stem at (450, 760), shoot tip at (450, 250), in the figure's 900 x 900 box.
 * Options on the <g>, each a stop number (the build that shows it):
 *   data-draw-at   the whole plant draws on       data-flowers-at  the flowers open (none without it)
 *   data-key-at    the sensing leaf turns green   data-phloem-at   the phloem path from that leaf to the tip draws
 *   data-key-delay, data-flowers-delay: seconds after their stop begins (defaults 0.3 and 0).
 * A scaled plant sets style="--k: <scale>" so css/flowering.css keeps its strokes 3px on screen.
 * Parts carry classes for scenes: .leaf, .leaf-key, .stem, .tip, .flowers, .phloem.
 */
(function () {
  'use strict';
  const S = DECK.svgEl;
  const B = [450, 760], T = [450, 250];
  const STEM = 'M450 760 C440 600 462 420 450 262';
  // Rosette leaves: angle (deg, 0 = right), petiole, blade length, half-width. The last is the sensing leaf.
  const LEAVES = [[-172, 40, 200, 48], [-145, 30, 150, 40], [-100, 20, 110, 32], [-35, 30, 150, 40], [-8, 40, 200, 48]];
  const STEM_LEAVES = [[447, 560, -40, 0, 70, 18], [452, 430, -140, 0, 60, 16]];
  const FLOWERS = [[-30, 10], [0, -22], [32, 6]];

  const f = (n) => n.toFixed(1);
  function frame(x, y, a) {
    const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return (u, v) => [x + u * c - v * s, y + u * s + v * c];
  }
  function leaf(x, y, a, p, L, w) {
    const P = frame(x, y, a), q = (u, v) => P(u, v).map(f).join(' ');
    const blade = `M${q(p, 0)} C${q(p + L * 0.25, -w)} ${q(p + L * 0.8, -w * 0.9)} ${q(p + L, 0)}` +
      ` C${q(p + L * 0.8, w * 0.9)} ${q(p + L * 0.25, w)} ${q(p, 0)} Z`;
    return { blade, petiole: p ? `M${q(0, 0)} L${q(p, 0)}` : '', rib: `M${q(p, 0)} L${q(p + L * 0.82, 0)}`, mid: P(p + L * 0.6, 0) };
  }

  function draw(g) {
    const o = g.dataset, parts = [];
    const add = (tag, attrs, parent = g) => { const el = S(tag, attrs, parent); parts.push(el); return el; };
    add('path', { d: STEM, class: 'stem' });
    STEM_LEAVES.forEach(([x, y, a, p, L, w]) => add('path', { d: leaf(x, y, a, p, L, w).blade, class: 'leaf' }));
    let key = null;
    LEAVES.forEach((spec, i) => {
      const l = leaf(B[0], B[1] - 6, ...spec), last = i === LEAVES.length - 1;
      if (l.petiole) add('path', { d: l.petiole, class: 'petiole' });
      add('path', { d: l.blade, class: 'leaf' + (last ? ' leaf-base' : '') });
      add('path', { d: l.rib, class: 'rib' });
      if (last) key = l;
    });
    if (o.keyAt !== undefined) {
      const k = S('path', { d: key.blade, class: 'leaf-key' }, g);
      k.dataset.step = o.keyAt;
      k.dataset.delay = o.keyDelay || '0.3';
      S('path', { d: key.rib, class: 'rib' }, g);
    }
    if (o.phloemAt !== undefined) {
      const ph = S('path', { d: `M${key.mid.map(f).join(' ')} L${B[0]} ${B[1] - 6} ` + STEM.replace(/^M450 760/, 'L450 754'), class: 'phloem' }, g);
      ph.dataset.draw = o.phloemAt;
      ph.dataset.dur = '1';
    }
    add('circle', { cx: T[0], cy: T[1], r: 12, class: 'tip' });
    if (o.flowersAt !== undefined) {
      const fl = S('g', { class: 'flowers' }, g);
      fl.dataset.pop = o.flowersAt;
      if (o.flowersDelay) fl.dataset.delay = o.flowersDelay;
      FLOWERS.forEach(([dx, dy]) => {
        const cx = T[0] + dx, cy = T[1] + dy;
        S('path', { d: `M${T[0]} ${T[1] + 14} L${cx} ${cy}`, class: 'pedicel' }, fl);
        [[0, -11], [11, 0], [0, 11], [-11, 0]].forEach(([px, py]) => S('circle', { cx: cx + px, cy: cy + py, r: 9, class: 'petal' }, fl));
        S('circle', { cx, cy, r: 5, class: 'centre' }, fl);
      });
    }
    if (o.drawAt !== undefined) parts.forEach((el, i) => {
      el.dataset.draw = o.drawAt;
      el.dataset.delay = (i * 0.06).toFixed(2);
      el.dataset.dur = '0.7';
    });
  }

  document.querySelectorAll('g.plant').forEach(draw);
})();
